"""Api, asap, dan cahaya malam (2012-2025): semua angka di research note.
Fire, smoke and night light (2012-2025): every number in the research note.

Input:
  /content/work/raw/ntl_indo_monthly.csv      panel cahaya malam bulanan 514 kabupaten (Cheng et al. 2026, MVNL)
  /content/work/fire/firms/*.csv[.gz]         titik api VIIRS S-NPP 375 m dari NASA FIRMS (arsip, punya kolom 'type')
  /content/work/fire/kabupaten.geojson        batas 514 kabupaten/kota (kolom nama kabupaten dan provinsi)
Output: fire_district_monthly.csv dan angka-angka yang dicetak.
"""
import glob, numpy as np, pandas as pd, geopandas as gpd

W = "/content/work"
# ---------------------------------------------------------------- 1. Titik api -> kabupaten-bulan
f = pd.concat([pd.read_csv(p, low_memory=False) for p in sorted(glob.glob(f"{W}/fire/firms/*.csv*"))], ignore_index=True)
f.columns = [c.lower() for c in f.columns]
f = f.drop_duplicates(subset=["latitude", "longitude", "acq_date", "acq_time"])
f = f[f.confidence.astype(str).str.lower().isin(["n", "h"])]          # buang keyakinan rendah / drop low confidence
f["acq_date"] = pd.to_datetime(f.acq_date)
print(f"Titik api (keyakinan nominal/tinggi): {len(f):,}, {f.acq_date.min().date()} s.d. {f.acq_date.max().date()}")
f = f[f.acq_date < "2026-01-01"]                                       # panel cahaya berakhir Des 2025

kab = gpd.read_file(f"{W}/fire/kabupaten.geojson").to_crs(4326)
low = {c.lower(): c for c in kab.columns}
NAME = low.get("regency") or low.get("kabupaten") or low.get("name")
PROV = low.get("province") or low.get("provinsi")
assert NAME, f"Kolom nama kabupaten tidak ditemukan di GeoJSON: {list(kab.columns)}"
KEYS = ["province", "regency"] if PROV else ["regency"]      # nama kabupaten di panel ini unik, jadi nama saja cukup
kab = kab.rename(columns={NAME: "regency", **({PROV: "province"} if PROV else {})})[KEYS + ["geometry"]]
pts = gpd.GeoDataFrame(f[["acq_date", "daynight", "type"]],
                       geometry=gpd.points_from_xy(f.longitude, f.latitude), crs=4326)
pts = gpd.sjoin(pts, kab, how="left", predicate="within")
print(f"Titik yang jatuh di dalam kabupaten: {100 * pts.regency.notna().mean():.1f}%")
pts = pts[pts.regency.notna()]
pts["year"], pts["month"] = pts.acq_date.dt.year, pts.acq_date.dt.month
pts["veg"] = pts["type"] == 0; pts["volc"] = pts["type"] == 1; pts["stat"] = pts["type"] == 2
pts["veg_night"] = pts.veg & (pts.daynight == "N")
F = pts.groupby(KEYS + ["year", "month"])[["veg", "volc", "stat", "veg_night"]].sum().reset_index()
F.to_csv("fire_district_monthly.csv", index=False)
print("Jumlah titik per jenis:", F[["veg", "stat", "volc"]].sum().astype(int).to_dict())

# ---------------------------------------------------------------- 2. Panel cahaya + anomali
d = pd.read_csv(f"{W}/raw/ntl_indo_monthly.csv").sort_values(["province", "regency", "year", "month"])
d["uid"] = d.province + "|" + d.regency
med = d.groupby("uid").ntl_sum.transform(lambda s: s.rolling(13, center=True, min_periods=1).median())
d["cloud"] = (d.ntl_sum < 0.5 * med) | (d.ntl_sum <= 0)              # bulan berawan / cloudy month
d = d.merge(F, on=KEYS + ["year", "month"], how="left").fillna({c: 0 for c in ["veg", "volc", "stat", "veg_night"]})
d["dens"] = d.veg / d.area_km2 * 1000                                  # titik api vegetasi per 1.000 km2 per bulan

def anomaly(x):
    """log cahaya dikurangi rata-rata kabupaten-tahun dan kabupaten-bulan-kalender (diulang sampai konvergen)."""
    r = np.log(x.ntl_sum)
    for _ in range(100):
        r = r - r.groupby([x.uid, x.year]).transform("mean")
        r = r - r.groupby([x.uid, x.month]).transform("mean")
    return r

EDGES = [-1, 0, 1, 3, 10, 30, 100, 300, 1000, np.inf]
LABS = ["0", "0-1", "1-3", "3-10", "10-30", "30-100", "100-300", "300-1000", "1000+"]
pct = lambda v: 100 * (np.exp(v) - 1)

def bins(x):
    x = x.assign(r=anomaly(x), bin=pd.cut(x.dens, EDGES, labels=LABS))
    return x

clear = bins(d[~d.cloud].copy())
allm = bins(d[d.ntl_sum > 0].copy())            # versi pertama: bulan berawan ikut (kecuali nilai nol)
rng = np.random.default_rng(0)
U = clear.uid.unique(); grp = {u: g for u, g in clear.groupby("uid")}
boot = []
for _ in range(200):                                                   # ambil ulang kabupaten, 200 kali
    s = pd.concat([grp[u] for u in rng.choice(U, len(U))])
    boot.append(s.groupby("bin", observed=False).r.mean())
boot = pd.DataFrame(boot)
T = pd.DataFrame({
    "kab-bulan": clear.groupby("bin", observed=False).size(),
    "kabupaten": clear.groupby("bin", observed=False).uid.nunique(),
    "tanpa_berawan_%": pct(clear.groupby("bin", observed=False).r.mean()),
    "CI95_bawah": pct(boot.quantile(0.025)), "CI95_atas": pct(boot.quantile(0.975)),
    "dengan_berawan_%": pct(allm.groupby("bin", observed=False).r.mean()),
}).round(1)
print("\nAnomali cahaya menurut kepadatan titik api vegetasi:\n", T.to_string())

ex = clear[(clear.year == 2015) & (clear.month == 9) & clear.regency.isin(["Kapuas", "Pulang Pisau", "Ogan Komering Ilir"])]
print("\nSeptember 2015:", {r: f"{pct(v):+.0f}%" for r, v in zip(ex.regency, ex.r)})

few = clear[(clear.dens >= 3) & (clear.dens < 30) & (clear.veg > 0)].copy()
few["share_night"] = few.veg_night / few.veg
hi = few.share_night > few.share_night.median()
print(f"\n3-30 titik/1.000 km2: porsi titik malam di atas median {pct(few.r[hi].mean()):+.1f}%, di bawah median {pct(few.r[~hi].mean()):+.1f}%")

# ---------------------------------------------------------------- 3. Panas industri vs pertumbuhan cahaya
A = pd.read_csv(f"{W}/spread/annual_filled.csv") if __import__("os").path.exists(f"{W}/spread/annual_filled.csv") else None
if A is None:   # rata-rata tahunan setelah bulan berawan diisi (sama dengan catatan "Ke mana cahaya malam menyebar")
    d["ntl_f"] = np.exp(np.log(d.ntl_sum.where(~d.cloud)).groupby(d.uid).transform(lambda s: s.interpolate(limit_direction="both")))
    A = d.groupby(["province", "regency", "year"]).ntl_f.mean().unstack("year").reset_index(); A.columns = A.columns.map(str)
A["uid"] = A.province + "|" + A.regency
A["x"] = A[["2024", "2025"]].mean(axis=1) / A[["2013", "2014"]].mean(axis=1)
S = d.groupby(["uid", "regency", "year"]).stat.sum().unstack("year")
H = pd.DataFrame({"regency": S.index.get_level_values(1), "uid": S.index.get_level_values(0),
                  "awal": S[[2013, 2014]].mean(axis=1).values, "akhir": S[[2024, 2025]].mean(axis=1).values,
                  "total": S.sum(axis=1).values}).merge(A[["uid", "x"]], on="uid")
H = H[(H.awal > 0) | (H.akhir > 0)]
H = H[(H.awal + H.akhir) >= 2]       # buang kabupaten dengan hanya 1-3 titik di kedua periode
print(f"\nKabupaten dengan panas industri: {len(H)}; korelasi perubahan log(1+titik panas) vs log kelipatan cahaya: "
      f"{np.corrcoef(np.log1p(H.akhir) - np.log1p(H.awal), np.log(H.x))[0, 1]:.2f}")
print(H[H.awal == 0].nlargest(8, "akhir")[["regency", "awal", "akhir", "x"]].round(1).to_string(index=False))
print("Halmahera Tengah:", H[H.regency == "Halmahera Tengah"][["awal", "akhir", "x"]].round(1).to_dict("records"))
print("Titik panas industri terbanyak 2012-2025:", H.nlargest(1, "total")[["regency", "total"]].to_dict("records"))

# ---------------------------------------------------------------- 4. Cuaca dan pertumbuhan tahunan
Y = list(map(str, range(2012, 2026)))
tot = A[Y].sum(); g = 100 * tot.pct_change()
cs = 100 * d.groupby("year").cloud.mean()
vf = d.groupby("year").veg.sum()
YT = pd.DataFrame({"bulan_berawan_%": cs.values, "titik_api_vegetasi": vf.values, "pertumbuhan_cahaya_%": g.values}, index=cs.index).round(1)
print("\n", YT.to_string())
dc, gg = cs.diff().dropna().values, g.dropna().values
print(f"Korelasi perubahan porsi berawan vs pertumbuhan cahaya: {np.corrcoef(dc, gg)[0, 1]:.2f} ({len(gg)} pasang), "
      f"kemiringan {np.polyfit(dc, gg, 1)[0]:.2f}")
print(f"2023: {100 * (A['2023'] / A['2022'] > 1.10).mean():.0f}% kabupaten naik lebih dari 10%")
dry = d[d.month.between(5, 9)].groupby("year").ntl_sum.sum()
print(f"Bulan kemarau saja (Mei-Sep, data mentah), 2023: {100 * (dry[2023] / dry[2022] - 1):+.0f}%")

# ---------------------------------------------------------------- 5. Karo
k = d[d.regency == "Karo"].groupby("year").agg(titik_gunung_api=("volc", "sum"))
k["cahaya"] = A.loc[A.regency == "Karo", Y].T.values.ravel().round(0)
print("\nKaro:\n", k.T.to_string())
