# ===== ntl_globe_frames.py =====
# ==============================================================
#  NTL -> frame globe untuk website (jalankan di Google Colab)
#  Membaca SVDNB_npp_*.tif (1992-2024), mengecilkan ke peta dunia
#  4096 x 2048 piksel (~10 km/piksel), menyimpan 1 gambar WebP per
#  tahun + ringkasan angka ke folder Drive "ntl_globe_frames".
# ==============================================================

# --- 1. Paket (Drive sudah dihubungkan di cell persiapan) --------

import glob, os, re, json
import numpy as np
import rasterio
from rasterio.warp import reproject, Resampling
from rasterio.transform import from_bounds
from PIL import Image

# --- 2. Cari folder NTL ----------------------------------------
# Kalau skrip tidak menemukan folder, isi NTL_DIR secara manual.
NTL_DIR = ''
if not NTL_DIR:
    pola = ['/content/drive/MyDrive/**/SVDNB_npp_2024.tif',
            '/content/drive/.shortcut-targets-by-id/**/SVDNB_npp_2024.tif',
            '/content/drive/Shareddrives/**/SVDNB_npp_2024.tif']
    for p in pola:
        hit = glob.glob(p, recursive=True)
        if hit:
            NTL_DIR = os.path.dirname(hit[0]); break
assert NTL_DIR, ('Folder NTL tidak ditemukan. Klik kanan folder "night time light data" di Drive '
                 '-> Organize -> Add shortcut -> My Drive, lalu jalankan ulang.')
print('Folder NTL:', NTL_DIR)

files = {}
for f in glob.glob(os.path.join(NTL_DIR, 'SVDNB_npp_*.tif')):
    m = re.search(r'(\d{4})\.tif$', f)
    if m: files[int(m.group(1))] = f
years = sorted(files)
print(len(years), 'tahun:', years[0], '-', years[-1])

OUT = '/content/work/globe/frames'
os.makedirs(OUT, exist_ok=True)

# --- 3. Kecilkan setiap raster ke grid dunia 4096 x 2048 ---------
W, H = 4096, 2048
dst_tf = from_bounds(-180, -90, 180, 90, W, H)
grids, info = {}, {}
for y in years:
    with rasterio.open(files[y]) as src:
        dst = np.zeros((H, W), dtype='float32')
        reproject(source=rasterio.band(src, 1), destination=dst,
                  src_transform=src.transform, src_crs=src.crs,
                  dst_transform=dst_tf, dst_crs='EPSG:4326',
                  src_nodata=src.nodata, dst_nodata=0,
                  resampling=Resampling.average)
        if y == years[0]:
            print('CRS:', src.crs, '| ukuran asli:', src.width, 'x', src.height, '| batas:', src.bounds)
    dst[~np.isfinite(dst)] = 0
    dst[dst < 0] = 0
    grids[y] = dst
    pos = dst[dst > 0]
    info[y] = {'p99_9': float(np.percentile(pos, 99.9)) if pos.size else 0.0,
               'max': float(dst.max())}
    print(y, 'p99.9 =', round(info[y]['p99_9'], 2), '| max =', round(info[y]['max'], 2))

# --- 4. Skala warna --------------------------------------------
# 1992-2011 = DMSP yang disimulasikan ke skala VIIRS, 2012-2024 = VIIRS.
# Kedua seri diberi batas atas (cap) masing-masing supaya terang-gelapnya
# sebanding di dalam seri. Lompatan antara 2011 dan 2012 = beda sensor.
def series(y):
    return 'simulated' if 'simulated' in os.path.basename(files[y]) else 'viirs'
caps = {}
for s in ('simulated', 'viirs'):
    ys = [y for y in years if series(y) == s]
    if ys:
        caps[s] = float(np.median([info[y]['p99_9'] for y in ys]))
print('Batas atas skala:', caps)

stops = np.array([0.0, 0.08, 0.25, 0.5, 0.75, 1.0])
cols = np.array([[6, 26, 43],      # latar gelap (tanpa cahaya)
                 [22, 60, 85],     # sangat redup
                 [95, 140, 150],   # redup
                 [232, 170, 80],   # sedang (oranye)
                 [255, 215, 130],  # terang
                 [255, 250, 235]]) # sangat terang
def colorize(a, cap):
    t = np.clip(np.log1p(a) / np.log1p(cap), 0, 1)
    rgb = np.stack([np.interp(t, stops, cols[:, i]) for i in range(3)], -1)
    return rgb.astype('uint8')

# --- 5. Simpan frame + ringkasan Indonesia ----------------------
# Kotak Indonesia: 95-141 BT, 11 LS - 6 LU
lat = 90 - (np.arange(H) + 0.5) * 180 / H
lon = -180 + (np.arange(W) + 0.5) * 360 / W
ri = (lat >= -11) & (lat <= 6)
ci = (lon >= 95) & (lon <= 141)
area = np.cos(np.radians(lat))[:, None]          # bobot luas piksel
summary = []
for y in years:
    g = grids[y]
    Image.fromarray(colorize(g, caps[series(y)])).save(f'{OUT}/ntl_{y}.webp', quality=82, method=6)
    sub = g[np.ix_(ri, ci)]
    summary.append({'year': y, 'series': series(y),
                    'indonesia_sum': float((sub * area[ri]).sum()),
                    'lit_share': float((sub > caps[series(y)] * 0.02).mean())})
    print('tersimpan', y)

with open(f'{OUT}/summary.json', 'w') as f:
    json.dump({'years': years, 'caps': caps, 'info': info, 'summary': summary}, f, indent=1)

sizes = [os.path.getsize(f'{OUT}/ntl_{y}.webp') for y in years]
print(f'Selesai: {len(years)} frame, total {sum(sizes)/1e6:.1f} MB di {OUT}')

# ===== ntl_globe_numbers.py =====
"""Angka di research note "Tiga puluh tiga tahun cahaya malam di atas Indonesia" dari summary.json.
Numbers in the night-lights globe note, computed from the summary written by ntl_globe_frames.py."""
import json, sys
S = json.load(open(sys.argv[1] if len(sys.argv) > 1 else "/content/work/globe/frames/summary.json"))
print("Batas atas skala warna:", {k: round(v, 1) for k, v in S["caps"].items()})
s = {r["year"]: r for r in S["summary"]}
v = {y: r["indonesia_sum"] for y, r in s.items()}
print(f"Total cahaya di kotak 95-141 BT, 11 LS-6 LU: {v[1992]:,.0f} (1992) -> {v[2024]:,.0f} (2024), x{v[2024] / v[1992]:.1f}")
print(f"Porsi piksel menyala: {100 * s[1992]['lit_share']:.2f}% -> {100 * s[2024]['lit_share']:.2f}%")
print(f"Pergantian sensor: 2011 = {v[2011]:,.0f}, 2012 = {v[2012]:,.0f}, selisih {100 * (v[2012] / v[2011] - 1):+.1f}%")
print(f"Tahun DMSP yang turun: 2005 {100 * (v[2005] / v[2004] - 1):+.1f}%, 2007 {100 * (v[2007] / v[2006] - 1):+.1f}%")
print(f"Kelipatan DMSP 1992-2011: x{v[2011] / v[1992]:.1f}; VIIRS 2012-2024: x{v[2024] / v[2012]:.1f}")
print(f"2020 vs 2019: {100 * (v[2020] / v[2019] - 1):+.1f}%")
print("Pertumbuhan per tahun (%):", {y: round(100 * (v[y] / v[y - 1] - 1), 1) for y in sorted(v) if y - 1 in v})
