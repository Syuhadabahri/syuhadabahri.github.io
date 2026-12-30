# %% [markdown]
# # Night-light convergence in Indonesia, 514 districts, 2012–2025
# Python version of the web app at https://syuhadabahri.github.io/web-app/konvergensi/
#
# It reproduces every number in the app: beta and sigma convergence, the Gini of light density,
# global Moran's I and local LISA clusters, the four kinds of district, and the comparison of up to five regions. Change the settings in the next cell and run all cells
# (Runtime → Run all). Only numpy, pandas and matplotlib are needed.
#
# Data: monthly VIIRS-like night-time lights (Cheng et al., doi:10.25442/hku.31321315), summed within
# 514 districts with fixed boundaries. `all` = annual mean of all months, with cloudy months
# (below 50% of the 13-month median, or zero) filled by log-linear interpolation. `dry` = mean of
# May–September months only, raw. `long` = VIIRS + DMSP, 1992–2025: yearly mean of the dataset's own
# monthly district panel (before 2012 the older DMSP images converted to VIIRS-like values), 2025 from the
# monthly rasters scaled to the panel. Treat the early years and the 2011–2012 join with care.
#
# Note on 2012: the VIIRS satellite started observing around April 2012, so early-2012 values are likely
# not original VIIRS observations, and some districts (e.g. highland Papua) show 2012 values far above every
# later year. The default start is therefore 2013. Starting in 2012 gives a weaker but still clearly negative beta.

# %%
# ---------------- Settings (same choices as the web app) ----------------
DATA = "all"             # "all" or "dry" (VIIRS 2012–2025), or "long" (VIIRS + DMSP 1992–2025)
START, END = 2013, 2025  # first and last year (2013 by default: see the note on early 2012 above)
                         # with "long": 1992, 2025 = whole series; 1992, 2011 = DMSP only (the app's period chips)
AVERAGE_TWO = True       # average START with START+1, and END-1 with END
ISLANDS = ["Sumatera", "Jawa", "Bali-Nusa Tenggara", "Kalimantan", "Sulawesi", "Maluku", "Papua"]
DROP_NICKEL = False      # leave out Morowali, Morowali Utara, Konawe, Halmahera Selatan, Halmahera Tengah
K = 5                    # nearest neighbours for Moran's I and LISA
LISA_VAR = "growth"      # "growth" or "level" (final light density)
PERM_GLOBAL, PERM_LOCAL, ALPHA = 999, 9999, 0.05   # same as the app
SEED = 20261216

DATA_URL = "https://syuhadabahri.github.io/assets/data/conv-data.json"

# %%
import json, re, urllib.request
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from matplotlib.collections import PolyCollection

with urllib.request.urlopen(DATA_URL) as f:
    D = json.load(f)

years = D["yearsLong"] if DATA == "long" else D["years"]
meta = pd.DataFrame({"name": D["names"], "prov": D["prov"], "island": D["island"], "area_km2": D["area"]})
light = pd.DataFrame(D[DATA], index=D["names"], columns=years)   # annual light, district x year
print(meta.shape, light.shape, "years", years[0], "to", years[-1])
light.head()

# %% [markdown]
# ## 1. Start and end values, growth per year

# %%
def period_value(row, year, direction):
    if AVERAGE_TWO:
        return (row[year] + row[year + direction]) / 2
    return row[year]

t0 = START + 0.5 if AVERAGE_TWO else START
t1 = END - 0.5 if AVERAGE_TWO else END
span = t1 - t0

keep = meta["island"].isin(ISLANDS)
if DROP_NICKEL:
    keep &= ~meta["name"].isin(D["nickel"])
sel = meta[keep].copy()

sel["start"] = [period_value(light.loc[n], START, +1) for n in sel["name"]]
sel["end"] = [period_value(light.loc[n], END, -1) for n in sel["name"]]
dropped = sel[~((sel["start"] > 0) & (sel["end"] > 0))]
sel = sel[(sel["start"] > 0) & (sel["end"] > 0)].reset_index(drop=True)

sel["x"] = np.log(sel["start"] / sel["area_km2"])          # initial log light density
sel["d1"] = np.log(sel["end"] / sel["area_km2"])           # final log light density
sel["g"] = (sel["d1"] - sel["x"]) / span                   # growth per year (log points)
sel["multiple"] = sel["end"] / sel["start"]
n = len(sel)
print(f"{n} districts used; {len(dropped)} left out (zero light at start or end). Span = {span} years")

# %% [markdown]
# ## 2. Beta convergence
# Least-squares slope of growth on initial log density, with HC1 (heteroskedasticity-robust) standard errors.
# A negative beta means districts that started dim grew faster.

# %%
X = np.column_stack([np.ones(n), sel["x"]])
y = sel["g"].to_numpy()
coef, *_ = np.linalg.lstsq(X, y, rcond=None)
resid = y - X @ coef
XtX_inv = np.linalg.inv(X.T @ X)
meat = X.T @ (X * resid[:, None] ** 2)
V = XtX_inv @ meat @ XtX_inv * n / (n - 2)                 # HC1
alpha, beta = coef
se = np.sqrt(V[1, 1])
r2 = 1 - (resid ** 2).sum() / ((y - y.mean()) ** 2).sum()
lam = -np.log(1 + beta * span) / span if 1 + beta * span > 0 else np.nan
half_life = np.log(2) / lam if lam > 0 else np.nan

print(f"beta = {beta:.4f}  (95% CI {beta - 1.96*se:.4f} to {beta + 1.96*se:.4f}),  R2 = {r2:.2f}")
print(f"speed lambda = {lam*100:.2f}% a year,  half-life = {half_life:.0f} years")

colors = {"Sumatera": "#5fd4d0", "Jawa": "#f4a259", "Bali-Nusa Tenggara": "#e879a6", "Kalimantan": "#8bd16a",
          "Sulawesi": "#b39dfa", "Maluku": "#ffd166", "Papua": "#ff7a6b"}
fig, ax = plt.subplots(figsize=(8, 5.5))
for isl, grp in sel.groupby("island"):
    ax.scatter(grp["x"], grp["g"] * 100, s=14, alpha=.8, color=colors[isl], label=isl)
xx = np.linspace(sel["x"].min(), sel["x"].max(), 50)
ax.plot(xx, (alpha + beta * xx) * 100, color="black", lw=2)
ax.axhline(0, color="grey", ls=":", lw=1)
ax.set_xlabel("Initial light density (log, per km²)")
ax.set_ylabel("Growth per year (%)")
ax.set_title(f"Beta convergence, {START}–{END}: beta = {beta:.4f}")
ax.legend(fontsize=8, frameon=False)
plt.show()

# %% [markdown]
# ## 3. Sigma convergence and Gini, by year

# %%
ids = list(meta[keep]["name"])

def gini(v):
    v = np.sort(np.asarray(v)[np.asarray(v) >= 0])
    k = len(v)
    return ((2 * np.arange(1, k + 1) - k - 1) @ v) / (k * v.sum())

area = meta.set_index("name")["area_km2"]
# sigma uses a fixed set of districts: light above zero in every year, so districts moving in and out of zero do not move it
bal = [i for i in ids if (light.loc[i, years] > 0).all()]
print(f"sigma sample: {len(bal)} of {len(ids)} districts")
by_year = pd.DataFrame({
    "sigma": [np.std(np.log(light.loc[bal, yr] / area[bal]), ddof=1) for yr in years],
    "gini": [gini(light.loc[ids, yr] / area[ids]) for yr in years],  # light per km²
}, index=years)
print(by_year.round(3))

fig, axes = plt.subplots(1, 2, figsize=(11, 3.6))
for ax, col, title in zip(axes, ["gini", "sigma"], ["Gini of light density (per km²)", "Sigma: SD of log light density"]):
    ax.plot(by_year.index, by_year[col], marker="o", color="#f4a259")
    ax.axvspan(START, END, color="#5fd4d0", alpha=.08)
    ax.set_title(title)
plt.show()

# %% [markdown]
# ## 4. Spatial autocorrelation: Moran's I and LISA
# Each district's K nearest neighbours by map centroid (islands have no land neighbours, so contiguity
# does not work well for Indonesia), row-standardised. Inference by random permutation.

# %%
rng = np.random.default_rng(SEED)
cent = np.array(D["cent"])[[D["names"].index(nm) for nm in sel["name"]]]
dist = ((cent[:, None, :] - cent[None, :, :]) ** 2).sum(-1)
np.fill_diagonal(dist, np.inf)
nbrs = np.argsort(dist, axis=1)[:, :K]                       # K nearest neighbours

z0 = (sel["g"] if LISA_VAR == "growth" else sel["d1"]).to_numpy()
z = (z0 - z0.mean()) / z0.std(ddof=1)
lag = z[nbrs].mean(axis=1)
m2 = (z ** 2).mean()
I = (z * lag).mean() / m2

perm_I = np.empty(PERM_GLOBAL)
for p in range(PERM_GLOBAL):
    zp = rng.permutation(z)
    perm_I[p] = (zp * zp[nbrs].mean(axis=1)).mean() / m2
p_global = (np.sum(perm_I >= I) + 1) / (PERM_GLOBAL + 1)
print(f"Moran's I = {I:.3f}, pseudo p = {p_global:.3f}  (K = {K}, variable = {LISA_VAR})")

# Local Moran: conditional permutation (the district's own value stays, neighbours are redrawn)
Ii = z * lag
p_local = np.empty(n)
for j in range(n):
    others = np.delete(np.arange(n), j)
    draws = rng.choice(others, size=(PERM_LOCAL, K))
    Ip = z[j] * z[draws].mean(axis=1)
    extreme = (Ip >= Ii[j]) if Ii[j] >= 0 else (Ip <= Ii[j])
    p_local[j] = (extreme.sum() + 1) / (PERM_LOCAL + 1)

quad = np.where(z > 0, np.where(lag > 0, "HH", "HL"), np.where(lag > 0, "LH", "LL"))
sel["lisa"] = np.where(p_local < ALPHA, quad, "ns")
sel["lisa_p"] = p_local
print(sel["lisa"].value_counts())

# %%
# Map of LISA clusters, drawn from the simplified district outlines stored in the data file
def path_to_polys(d):
    polys = []
    for part in re.split(r"(?=M)", d):
        pts = re.findall(r"(-?\d+\.?\d*) (-?\d+\.?\d*)", part)
        if len(pts) > 2:
            polys.append([(float(a), -float(b)) for a, b in pts])
    return polys

lisa_col = {"HH": "#f4a259", "LL": "#3d8fd1", "HL": "#f9d3ab", "LH": "#9cc9ea", "ns": "#d9dde2"}
lisa_of = dict(zip(sel["name"], sel["lisa"]))
polys, cols = [], []
for nm, d in zip(D["names"], D["paths"]):
    for poly in path_to_polys(d):
        polys.append(poly)
        cols.append(lisa_col[lisa_of[nm]] if nm in lisa_of else "#f4f4f4")
fig, ax = plt.subplots(figsize=(13, 5.2))
ax.add_collection(PolyCollection(polys, facecolors=cols, edgecolors="white", linewidths=.2))
ax.autoscale(); ax.set_aspect("equal"); ax.axis("off")
for q, c in lisa_col.items():
    ax.scatter([], [], color=c, marker="s", label=f"{q} ({(sel['lisa'] == q).sum()})")
ax.legend(loc="lower left", frameon=False, ncol=5)
ax.set_title(f"LISA clusters of {LISA_VAR}, {START}–{END}, K = {K}, p < {ALPHA}")
plt.show()

# %% [markdown]
# ## 5. Fastest and slowest growth
# Only districts whose starting light is above the bottom quartile, so a near-zero start does not inflate the multiple.

# %%
ranked = sel[sel["start"] > sel["start"].quantile(.25)].sort_values("multiple", ascending=False)
cols_show = ["name", "prov", "island", "multiple"]
print("Fastest:\n", ranked[cols_show].head(8).round(2).to_string(index=False))
print("\nSlowest:\n", ranked[cols_show].tail(8).iloc[::-1].round(2).to_string(index=False))

# %% [markdown]
# ## 6. Four kinds of district (step "Who" in the app)
# Split at the medians of starting light density (x) and growth (g).

# %%
mx, mg = sel["x"].median(), sel["g"].median()
sel["kind"] = np.select(
    [(sel["x"] < mx) & (sel["g"] > mg), (sel["x"] >= mx) & (sel["g"] > mg), (sel["x"] < mx) & (sel["g"] <= mg)],
    ["Catching up", "Pulling ahead", "Left behind"], "Slowing down")
for kind in ["Catching up", "Pulling ahead", "Left behind", "Slowing down"]:
    m = sel[sel["kind"] == kind]
    m = m.sort_values("g", ascending=kind in ("Left behind", "Slowing down"))
    print(f"{kind:14s} {len(m):4d} districts ({100 * len(m) / n:.0f}%)  e.g. " + ", ".join(m["name"].head(5)))

# %% [markdown]
# ## 7. Compare one district with up to five others (districts or provinces)
# Same as the comparison step: total light, START = 100, and growth per year in %.
# A province is the sum of all its districts. Indonesia here is the national total; the app's
# Indonesia column shows the same multiple, with the median district's growth per year beside it.

# %%
FOCUS = "Kendal"
COMPARE = ["Batang", "Semarang", "Jawa Tengah", "Morowali", "Papua Barat Daya"]   # up to 5; district or province names

def series_of(name):
    if name in light.index:
        return light.loc[name], name
    if name in set(meta["prov"]):
        return light[meta["prov"].values == name].sum(), name + " (province)"
    raise ValueError(f"not found: {name}")

def growth(s):
    a, b = period_value(s, START, +1), period_value(s, END, -1)
    return np.exp(np.log(b / a) / span) - 1, b / a

focus_prov = meta.set_index("name").loc[FOCUS, "prov"]
regions = [(light.sum(), "Indonesia")]
if focus_prov not in COMPARE:
    regions.append((light[meta["prov"].values == focus_prov].sum(), focus_prov + " (province)"))
regions += [series_of(FOCUS)] + [series_of(c) for c in COMPARE[:5]]

fig, ax = plt.subplots(figsize=(9, 4.5))
rows = []
for s, label in regions:
    part = s.loc[START:END]
    ax.plot(part.index, 100 * part / part.iloc[0], lw=2.6 if label == FOCUS else 1.6, label=label)
    g, mult = growth(s)
    rows.append({"region": label, "growth_per_year_%": round(100 * g, 1), "multiple": round(mult, 2)})
ax.set_yscale("log"); ax.set_ylabel(f"total light, {START} = 100 (log scale)"); ax.legend(frameon=False, fontsize=8)
plt.show()
print(pd.DataFrame(rows).drop_duplicates("region").sort_values("growth_per_year_%", ascending=False).to_string(index=False))

# %%
# Save the district-level results (growth, LISA cluster) for your own analysis
sel.drop(columns=[]).to_csv(f"convergence_{DATA}_{START}_{END}.csv", index=False)
print("saved", f"convergence_{DATA}_{START}_{END}.csv")
