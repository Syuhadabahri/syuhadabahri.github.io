"""Annual night-light tiles (XYZ, Web Mercator) for 2013 and 2025 from the monthly NTL_ID_YYYYMM.tif rasters (~460 m).
Annual value per pixel = median of the 12 months (robust to cloudy and smoky months). Same colour scale for both years."""
import numpy as np, rasterio, os, math, sys
from rasterio.warp import reproject, Resampling
from rasterio.transform import from_bounds
from PIL import Image
SRC = "/home/user/work/ntltif"; OUT = sys.argv[1]
# Optional 4th argument: DMSP-era years (comma-separated) read from NTL_ID_ANNUAL_YYYY.tif, the dataset's own yearly
# VIIRS-like files clipped to Indonesia by assets/notebooks/potong_dmsp_indonesia_colab.ipynb. Only those years are written.
EXTRA = [int(v) for v in sys.argv[4].split(",")] if len(sys.argv) > 4 else []
years = [2013, 2025] + EXTRA
ann = {}; TF = {}
for y in years:
    if y in EXTRA:
        with rasterio.open(f"{SRC}/NTL_ID_ANNUAL_{y}.tif") as s:
            a = s.read(1); TF[y] = (s.transform, s.crs)
        ann[y] = np.where(np.isfinite(a) & (a > 0), a, 0).astype("float32"); continue
    st = []
    for m in range(1, 13):
        with rasterio.open(f"{SRC}/NTL_ID_{y}{m:02d}.tif") as s:
            a = s.read(1); tf, crs = s.transform, s.crs
            st.append(np.where(np.isfinite(a) & (a > 0), a, 0).astype("float32"))
    ann[y] = np.median(np.stack(st), axis=0).astype("float32"); del st; TF[y] = (tf, crs)
    print(y, "p99.9", np.percentile(ann[y][ann[y] > 0], 99.9), "lit share", (ann[y] > 1).mean())
CAP = float(np.percentile(ann[2025][ann[2025] > 0], 99.5)); LO = 0.3
print("cap", CAP)
stops = np.array([0.0, 0.15, 0.4, 0.65, 0.85, 1.0])
cols = np.array([[255, 140, 40], [255, 165, 60], [255, 195, 95], [255, 220, 140], [255, 240, 200], [255, 255, 245]], float)
alph = np.array([0, 120, 200, 235, 250, 255], float)
def colorize(v):
    t = np.clip(np.log1p(np.maximum(v - LO, 0)) / np.log1p(CAP - LO), 0, 1)
    rgb = np.stack([np.interp(t, stops, cols[:, i]) for i in range(3)], -1)
    a = np.interp(t, stops, alph); a[v <= LO] = 0
    return np.dstack([rgb, a]).astype("uint8")
W, S, E, N = 94.5, -11.5, 141.5, 6.5
def tile_bounds(z, x, yy):
    n = 2 ** z; lon0 = x / n * 360 - 180; lon1 = (x + 1) / n * 360 - 180
    m = lambda t: 20037508.342789244 * (1 - 2 * t / n)
    return (lon0 * 20037508.342789244 / 180, m(yy + 1), lon1 * 20037508.342789244 / 180, m(yy))
def tile_xy(lon, lat, z):
    n = 2 ** z; x = int((lon + 180) / 360 * n)
    y = int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n); return x, y
ZMIN, ZMAX = int(sys.argv[2]), int(sys.argv[3])
for y in (EXTRA or years):
    tf, crs = TF[y]
    cnt = 0; size = 0
    for z in range(ZMIN, ZMAX + 1):
        x0, y0 = tile_xy(W, N, z); x1, y1 = tile_xy(E, S, z)
        for x in range(x0, x1 + 1):
            for t in range(y0, y1 + 1):
                b = tile_bounds(z, x, t); dst = np.zeros((256, 256), "float32")
                lon0, lon1 = b[0] / 20037508.342789244 * 180, b[2] / 20037508.342789244 * 180
                lat1 = math.degrees(math.atan(math.sinh(b[3] / 6378137))); lat0 = math.degrees(math.atan(math.sinh(b[1] / 6378137)))
                c0 = max(int((lon0 - tf.c) / tf.a) - 2, 0); c1 = min(int((lon1 - tf.c) / tf.a) + 3, ann[y].shape[1])
                r0 = max(int((lat1 - tf.f) / tf.e) - 2, 0); r1 = min(int((lat0 - tf.f) / tf.e) + 3, ann[y].shape[0])
                if c1 <= c0 or r1 <= r0: continue
                sub = ann[y][r0:r1, c0:c1]
                if not (sub > LO).any(): continue
                stf = rasterio.Affine(tf.a, 0, tf.c + c0 * tf.a, 0, tf.e, tf.f + r0 * tf.e)
                reproject(sub, dst, src_transform=stf, src_crs=crs, dst_transform=from_bounds(*b, 256, 256), dst_crs="EPSG:3857",
                          resampling=Resampling.max if z <= 7 else Resampling.average if z == 8 else Resampling.bilinear, dst_nodata=0)
                if not (dst > LO).any(): continue
                p = f"{OUT}/{y}/{z}/{x}"; os.makedirs(p, exist_ok=True)
                fn = f"{p}/{t}.webp"; Image.fromarray(colorize(dst), "RGBA").save(fn, "WEBP", quality=80, method=4)
                cnt += 1; size += os.path.getsize(fn)
        print(y, "z", z, "tiles so far", cnt, f"{size/1e6:.1f} MB", flush=True)
