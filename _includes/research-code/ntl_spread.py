"""Ke mana cahaya malam Indonesia menyebar, 2012-2025: semua angka di research note.
Where Indonesia's night lights spread, 2012-2025: every number in the research note.

Input : /content/work/raw/ntl_indo_monthly.csv  (514 kabupaten/kota x 168 bulan; kolom regency, province, island,
        year, month, ntl_sum, n_pixel, area_km2). Jumlah piksel VIIRS-like bulanan (Cheng et al. 2026) per kabupaten.
Output: annual_filled.csv (rata-rata tahunan setelah bulan berawan diisi) dan angka-angka yang dicetak.
"""
import numpy as np, pandas as pd

d = pd.read_csv("/content/work/raw/ntl_indo_monthly.csv").sort_values(["province", "regency", "year", "month"])
d["uid"] = d.province + "|" + d.regency

# 1. Bulan berawan: di bawah 50% median 13 bulan di sekitarnya, atau nol -> isi dengan interpolasi linear dalam log
#    Cloudy months: below 50% of the centred 13-month median, or zero -> filled by linear interpolation in logs
med = d.groupby("uid").ntl_sum.transform(lambda s: s.rolling(13, center=True, min_periods=1).median())
d["cloud"] = (d.ntl_sum < 0.5 * med) | (d.ntl_sum <= 0)
d["ntl_f"] = np.exp(np.log(d.ntl_sum.where(~d.cloud)).groupby(d.uid).transform(
    lambda s: s.interpolate(limit_direction="both")))
print(f"Kabupaten-bulan berawan / cloudy district-months: {100 * d.cloud.mean():.1f}%")

# 2. Rata-rata tahunan per kabupaten / annual means
A = d.groupby(["uid", "regency", "province", "island", "area_km2", "year"]).ntl_f.mean().unstack("year").reset_index()
YRS = list(range(2012, 2026))
A.to_csv("annual_filled.csv", index=False)
b = A[[2012, 2013]].mean(axis=1); e = A[[2024, 2025]].mean(axis=1)    # 2012-13 -> 2024-25
A["x"] = e / b

tot = A[YRS].sum()
print(f"\nTotal cahaya 2012-13 -> 2024-25: x{e.sum() / b.sum():.2f}")
print("Pertumbuhan total per tahun (%):", (100 * tot.pct_change()).round(1).dropna().to_dict())

# 3. Kelompok pulau / island groups
I = pd.DataFrame({"awal": b, "akhir": e, "island": A.island}).groupby("island").sum()
I["kelipatan"] = I.akhir / I.awal
I["porsi_awal_%"] = 100 * I.awal / I.awal.sum(); I["porsi_akhir_%"] = 100 * I.akhir / I.akhir.sum()
print("\nKelompok pulau:\n", I[["kelipatan", "porsi_awal_%", "porsi_akhir_%"]].round(2).to_string())

# Uji: hanya bulan kemarau (Mei-Sep), data mentah / dry months only, raw data
dry = d[d.month.between(5, 9)].groupby(["uid", "year"]).ntl_sum.mean().unstack()
dry = dry.loc[A.uid]
db, de = dry[[2012, 2013]].mean(axis=1).values, dry[[2024, 2025]].mean(axis=1).values
sh = lambda v: 100 * pd.Series(v).groupby(A.island.values).sum()["Jawa"] / np.nansum(v)
print(f"Porsi Jawa, bulan kemarau mentah: {sh(db):.0f}% -> {sh(de):.0f}%")

# 4. Ketimpangan / inequality
def gini(v):
    v = np.sort(np.asarray(v, float)); n = len(v)
    return (2 * np.arange(1, n + 1) - n - 1) @ v / (n * v.sum())
G = pd.Series({y: gini(A[y]) for y in YRS})
print("\nGini per tahun:", G.round(3).to_dict())
dG = G.diff().dropna()
print(f"Gini turun di {(dG < 0).sum()} dari {len(dG)} pergantian tahun; naik di:", [f"{y-1}->{y}" for y in dG[dG > 0].index])
top = lambda y: A[y].nlargest(round(0.1 * len(A))).sum() / A[y].sum()
print(f"Porsi 10% kabupaten paling terang ({round(0.1 * len(A))} kabupaten): {100 * top(2012):.0f}% -> {100 * top(2025):.0f}%")

# 5. Yang redup tumbuh lebih cepat? kepadatan awal (log cahaya per km2, 2012) vs pertumbuhan (log 2024-25 / 2012-13)
r = np.corrcoef(np.log(A[2012] / A.area_km2), np.log(e / b))[0, 1]
ok = (dry[2012].values > 0) & (de > 0)
r_dry = np.corrcoef(np.log(dry[2012].values[ok] / A.area_km2.values[ok]), np.log(de[ok] / dry[2012].values[ok]))[0, 1]
print(f"\nKorelasi kepadatan awal vs pertumbuhan: {r:.2f} (514 kabupaten); bulan kemarau saja: {r_dry:.2f}")

# 6. Kabupaten dengan pertumbuhan tertinggi (cahaya awal minimal 100, seperti grafik di artikel)
print("\nSepuluh tertinggi (cahaya awal >= 100):")
print(A[b >= 100].nlargest(10, "x")[["regency", "province", "x"]].round(1).to_string(index=False))
print("Halmahera Tengah:", round(float(A.loc[A.regency == "Halmahera Tengah", "x"].iloc[0]), 1), "x (titik awal sangat redup)")

# 7. Tanpa lima kabupaten nikel / without the five nickel districts
NIKEL = ["Morowali", "Morowali Utara", "Konawe", "Halmahera Selatan", "Halmahera Tengah"]
def isl(mask):
    s = pd.DataFrame({"awal": b[mask], "akhir": e[mask], "island": A.island[mask]}).groupby("island").sum()
    return s.akhir / s.awal, 100 * s.awal / s.awal.sum(), 100 * s.akhir / s.akhir.sum()
for lab, m in [("Semua kabupaten", np.ones(len(A), bool)), ("Tanpa kabupaten nikel", ~A.regency.isin(NIKEL).values)]:
    x, p0, p1 = isl(m)
    print(f"{lab}: Maluku x{x['Maluku']:.1f}, porsi Maluku {p0['Maluku']:.1f}% -> {p1['Maluku']:.1f}%, "
          f"Sulawesi x{x['Sulawesi']:.1f}, Gini {gini(A.loc[m, 2012]):.2f} -> {gini(A.loc[m, 2025]):.2f}")
mal = A.island == "Maluku"; add = (e - b)[mal]
hh = add[A.regency[mal].isin(["Halmahera Selatan", "Halmahera Tengah"])].sum() / add.sum()
print(f"Sumbangan Halmahera Selatan + Tengah ke tambahan cahaya Maluku: {100 * hh:.0f}%")

# 8. Papua dan beberapa kabupaten / Papua and selected districts
dens = lambda y: A.groupby("island")[y].sum() / A.groupby("island").area_km2.sum()
print(f"\nKepadatan cahaya Jawa / Papua: {dens(2012)['Jawa'] / dens(2012)['Papua']:.0f}x (2012), "
      f"{dens(2025)['Jawa'] / dens(2025)['Papua']:.0f}x (2025)")
for n in ["Sorong", "Kota Sorong", "Fakfak", "Kendal", "Batang", "Musi Rawas"]:
    print(f"  {n}: x{float(A.loc[A.regency == n, 'x'].iloc[0]):.1f}")
print(f"  Rata-rata nasional: x{e.sum() / b.sum():.1f}")
pg = A[A.regency.isin(["Nduga", "Puncak", "Intan Jaya"])][["regency"] + YRS[:4]].round(0)
print("\nPapua pegunungan, tahun pertama janggal:\n", pg.to_string(index=False))
