# ===== scm_compare.py =====
"""Compare candidate outcome variables for KEK Kendal with the same synthetic-control design.

Design (identical for every outcome):
  treated unit  : Kab. Kendal
  treatment     : Kendal Industrial Park opens Nov 2016 -> first post year 2017
  donors        : Java kabupaten with complete data; excluded = Kendal's neighbours
                  (Kab. Semarang, Batang, Demak, Temanggung) and other Java KEK hosts
                  (Gresik, Malang, Bogor, Pandeglang)
  estimator     : SCM on log outcome, de-meaned by each unit's pre-period mean
                  (intercept-shifted SCM, Ferman & Pinto 2021), weights >= 0, sum to 1
  inference     : in-space placebo (every donor treated in turn), rank of post/pre RMSPE ratio
"""
import json, numpy as np, pandas as pd
from scipy.optimize import minimize

EXCL = {"Kab. Semarang", "Kab. Batang", "Kab. Demak", "Kab. Temanggung",
        "Kab. Gresik", "Kab. Malang", "Kab. Bogor", "Kab. Pandeglang"}
# Koreksi 22 Des 2026: donor yang PDRB-nya mengikuti migas/kilang, dan Ciamis (PDRB turun 27% di 2012
# karena Pangandaran dimekarkan), dikeluarkan dari donor. Daftar migas sama dengan regresi Kendal, ditambah Blora (blok Cepu).
# Correction 22 Dec 2026: oil/gas/refinery districts and Ciamis (2012 split of Pangandaran) are dropped from the donor pool.
MIGAS = {"Kab. Cilacap", "Kab. Bojonegoro", "Kab. Indramayu", "Kab. Bangkalan", "Kab. Tuban", "Kab. Blora"}
EXCL = EXCL | MIGAS | {"Kab. Ciamis"}
T = "Kab. Kendal"

def scm_weights(y1, Y0):
    J = Y0.shape[1]
    f = lambda w: np.sum((y1 - Y0 @ w) ** 2)
    g = lambda w: -2 * Y0.T @ (y1 - Y0 @ w)
    res = minimize(f, np.full(J, 1 / J), jac=g, method="SLSQP", bounds=[(0, 1)] * J,
                   constraints=[{"type": "eq", "fun": lambda w: w.sum() - 1}], options={"maxiter": 500, "ftol": 1e-12})
    return res.x

def fit(wide, treated, pre, post):
    """wide: index=time, columns=units, values=log outcome. Returns gap series, weights."""
    Z = wide - wide.loc[pre].mean()           # intercept shift
    y1 = Z[treated].values
    Y0 = Z.drop(columns=treated)
    w = scm_weights(y1[np.isin(Z.index, pre)], Y0.loc[pre].values)
    synth = Y0.values @ w
    gap = pd.Series(y1 - synth, index=Z.index)
    return gap, pd.Series(w, index=Y0.columns)

def evaluate(wide, pre, post, label, early=None, late=None, keep=None):
    wide = wide.dropna(axis=1)
    units = [u for u in wide.columns if u not in EXCL and (keep is None or u in keep)]
    wide = np.log(wide[units])
    gap, w = fit(wide, T, pre, post)
    rm = lambda g, idx: float(np.sqrt(np.mean(g.loc[idx] ** 2)))
    ratio_T = rm(gap, post) / rm(gap, pre)
    plac = {}
    for u in units:
        if u == T:
            continue
        g, _ = fit(wide.drop(columns=T), u, pre, post)
        plac[u] = g
    pg = pd.DataFrame(plac)
    ratios = np.array([rm(pg[u], post) / rm(pg[u], pre) for u in pg])
    pre_ok = np.array([rm(pg[u], pre) for u in pg]) <= 5 * rm(gap, pre)   # Abadie et al. 2010 filter
    mean_post = float(gap.loc[post].mean())
    patt = pg.loc[post].mean().values
    p_all = (1 + np.sum(patt >= mean_post)) / (1 + len(patt))            # one-sided: effect > 0
    p_f = (1 + np.sum(np.abs(patt) >= abs(mean_post))) / (1 + len(patt))  # two-sided
    noise = float(pg.loc[post].mean().std())          # spread of placebo average effects
    out = dict(outcome=label, n_donors=len(units) - 1, pre_periods=len(pre), post_periods=len(post),
               pre_rmspe=rm(gap, pre), att_log=mean_post, att_pct=100 * (np.exp(mean_post) - 1),
               placebo_sd=noise, z=mean_post / noise, rmspe_ratio=ratio_T, p_one_sided=p_all, p_two_sided=p_f,
               top_donors="; ".join(f"{k.replace('Kab. ','')} {v:.2f}" for k, v in w.sort_values(ascending=False).head(4).items() if v > 0.01))
    if early is not None:
        out["att_pct_early"] = 100 * (np.exp(gap.loc[early].mean()) - 1)
        out["att_pct_late"] = 100 * (np.exp(gap.loc[late].mean()) - 1)
    return out, gap, pg, w

def monthly_dry():
    m = pd.read_csv("/content/work/raw/ntl_monthly.csv")
    m["name"] = np.where(m.regency.str.startswith("Kota"), m.regency, "Kab. " + m.regency)
    m = m[m.name.str.startswith("Kab.") & m.month.between(4, 10) & (m.year <= 2024)]   # dry season: few cloud gaps
    m["t"] = m.year * 100 + m.month
    w = m.pivot_table(index="t", columns="name", values="ntl_sum")
    return w.where(w > 0)

if __name__ == "__main__":
    pan = pd.read_csv("panel_java_annual.csv")
    kab = pan[pan.name.str.startswith("Kab.") & (pan.name != "Kab. Administrasi Kepulauan Seribu")]
    yrs = lambda a, b: list(range(a, b + 1))
    # common donor set: complete on every outcome
    ok = kab[kab.year.between(2012, 2024)].groupby("name")[["ntl_sum", "pdrb_real", "pop"]].count()
    ok = set(ok[(ok == 13).all(axis=1)].index)
    ok2 = kab[kab.year.between(2009, 2025)].groupby("name").pdrb_real.count()
    ok &= set(ok2[ok2 == 17].index)
    mw = monthly_dry(); ok &= set(mw.dropna(axis=1, thresh=len(mw) - 3).columns)
    jateng = set(kab[kab.prov == "Jawa Tengah"].name)
    pools = {"Jawa": ok, "Jateng": ok & jateng}
    res, store = [], {}
    for pool, keep in pools.items():
        specs = [
            ("NTL tahunan", "ntl_sum", yrs(2012, 2016), yrs(2017, 2024)),
            ("PDRB riil", "pdrb_real", yrs(2012, 2016), yrs(2017, 2024)),
            ("PDRB riil per kapita", "pdrb_real_pc", yrs(2012, 2016), yrs(2017, 2024)),
            ("Penduduk", "pop", yrs(2012, 2016), yrs(2017, 2024)),
            ("PDRB riil, pra 2009-16", "pdrb_real", yrs(2009, 2016), yrs(2017, 2025)),
        ]
        for label, var, pre, post in specs:
            wide = kab.pivot_table(index="year", columns="name", values=var).loc[pre + post]
            o, g, pg, w = evaluate(wide, pre, post, label, early=[2017, 2018, 2019],
                                   late=[y for y in post if y >= 2021], keep=keep)
            o["pool"] = pool; res.append(o); store[(pool, label)] = (g, pg, w)
        wide = mw.interpolate(limit=2).dropna(axis=1)
        pre = [t for t in wide.index if t < 201700]; post = [t for t in wide.index if t >= 201700]
        o, g, pg, w = evaluate(wide, pre, post, "NTL bulanan (Apr-Okt)",
                               early=[t for t in post if t < 202000], late=[t for t in post if t >= 202100], keep=keep)
        o["pool"] = pool; res.append(o); store[(pool, o["outcome"])] = (g, pg, w)
    R = pd.DataFrame(res)
    R.to_csv("scm_comparison.csv", index=False)
    pd.to_pickle(store, "scm_store.pkl")
    cols = ["pool", "outcome", "n_donors", "pre_periods", "pre_rmspe", "att_pct_early", "att_pct_late", "att_pct",
            "placebo_sd", "z", "p_one_sided", "p_two_sided"]
    print(R[cols].round(3).to_string())
    print(R[["pool", "outcome", "top_donors"]].to_string())

# ===== negweights.py =====
"""SCM with negative weights allowed: ridge-regularized synthetic control (Doudchenko & Imbens 2016 style,
intercept via de-meaning, weights unrestricted in sign, no sum-to-one), lambda by leave-one-year-out CV on pre-period.
Compared with the standard (non-negative, sum-to-one) SCM under identical data, donors and placebo inference."""
import numpy as np, pandas as pd
from scm_compare import scm_weights, EXCL

T = "Kab. Kendal"
LAMS = 10.0 ** np.arange(-4, 2.01, 0.25)

def ridge_w(y1, Y0, lam):
    J = Y0.shape[1]
    return np.linalg.solve(Y0.T @ Y0 + lam * np.eye(J), Y0.T @ y1)

def ridge_w_sum1(y1, Y0, lam):
    """Ridge dengan syarat bobot berjumlah 1 (Lagrange). Ridge with weights constrained to sum to one."""
    J = Y0.shape[1]
    A = Y0.T @ Y0 + lam * np.eye(J); one = np.ones(J)
    w0 = np.linalg.solve(A, Y0.T @ y1); a1 = np.linalg.solve(A, one)
    return w0 + a1 * (1 - one @ w0) / (one @ a1)

def cv_lam(y1, Y0):
    errs = []
    for lam in LAMS:
        e = 0
        for t in range(len(y1)):
            m = np.arange(len(y1)) != t
            yc, Yc = y1[m] - y1[m].mean(), Y0[m] - Y0[m].mean(0)       # re-demean within fold
            w = ridge_w(yc, Yc, lam)
            e += ((y1[t] - y1[m].mean()) - (Y0[t] - Y0[m].mean(0)) @ w) ** 2
        errs.append(e)
    return LAMS[int(np.argmin(errs))]

def fit(wide, treated, pre, method):
    Z = wide - wide.loc[pre].mean()
    y1 = Z[treated].values; Y0 = Z.drop(columns=treated)
    ip = np.isin(Z.index, pre)
    if method == "standar":
        w = scm_weights(y1[ip], Y0.values[ip]); lam = None
    elif method == "bobot rata (DiD)":
        w = np.full(Y0.shape[1], 1 / Y0.shape[1]); lam = None
    else:
        lam = cv_lam(y1[ip], Y0.values[ip])
        w = (ridge_w_sum1 if "berjumlah 1" in method else ridge_w)(y1[ip], Y0.values[ip], lam)
    return pd.Series(y1 - Y0.values @ w, index=Z.index), pd.Series(w, index=Y0.columns), lam

def run(var, pre, post, method, keep):
    pan = pd.read_csv("panel_java_annual.csv")
    wide = pan.pivot_table(index="year", columns="name", values=var).loc[pre + post]
    wide = np.log(wide[[u for u in wide.dropna(axis=1).columns if u in keep and u not in EXCL]])
    gap, w, lam = fit(wide, T, pre, method)
    att = gap.loc[post].mean(); late = gap.loc[[y for y in post if y >= 2021]].mean()
    patt = []
    for u in wide.columns:
        if u == T: continue
        g, _, _ = fit(wide.drop(columns=T), u, pre, method)
        patt.append(g.loc[post].mean())
    patt = np.array(patt)
    pre_rmspe = np.sqrt(np.mean(gap.loc[pre] ** 2))
    return dict(outcome=var, metode=method, lam=lam, pre_rmspe=pre_rmspe,
                att_pct=100 * (np.exp(att) - 1), att_late_pct=100 * (np.exp(late) - 1),
                placebo_sd=patt.std(), z=att / patt.std(), p_one=(1 + (patt >= att).sum()) / (1 + len(patt)),
                n_neg=int((w < -0.01).sum()), sum_w=w.sum(), sum_neg=w[w < 0].sum(),
                top_pos="; ".join(f"{k[5:]} {v:+.2f}" for k, v in w.sort_values(ascending=False).head(3).items()),
                top_neg="; ".join(f"{k[5:]} {v:+.2f}" for k, v in w.sort_values().head(3).items() if v < -0.01)), gap, w

if __name__ == "__main__":
    st = pd.read_pickle("scm_store.pkl")
    keep = set(st[("Jawa", "PDRB riil, pra 2009-16")][1].columns) | {T}   # donor sudah tanpa migas dan Ciamis (lihat EXCL)
    yrs = lambda a, b: list(range(a, b + 1))
    METHODS = ["standar", "bobot negatif (ridge)", "ridge, bobot berjumlah 1", "bobot rata (DiD)"]
    rows = []
    for var, pre, post, label in [("pdrb_real", yrs(2009, 2016), yrs(2017, 2025), "pra 2009-16"),
                                  ("pdrb_real", yrs(2013, 2016), yrs(2017, 2025), "pra 2013-16 (tahun dasar 2010 saja)"),
                                  ("pdrb_real", yrs(2009, 2016), yrs(2017, 2024), "pra 2009-16, tanpa 2025"),
                                  ("ntl_sum", yrs(2012, 2016), yrs(2017, 2024), "pra 2012-16")]:
        for m in METHODS:
            if var == "ntl_sum" and m not in METHODS[:2]: continue
            o, g, w = run(var, pre, post, m, keep); o["periode"] = label; rows.append(o)
            if var == "pdrb_real" and label == "pra 2009-16" and m == "bobot negatif (ridge)":
                w.sort_values().to_csv("negweights_pdrb_donor_weights.csv")
    o, *_ = run("pdrb_real", yrs(2009, 2012), yrs(2013, 2016), "bobot negatif (ridge)", keep)
    o["metode"] = "PLACEBO waktu fake 2013 (ridge)"; o["periode"] = "pra 2009-12"
    rows.append(o)
    R = pd.DataFrame(rows); R.to_csv("negweights_results.csv", index=False)
    pd.set_option("display.width", 250)
    print(R[["outcome", "periode", "metode", "lam", "att_pct", "att_late_pct", "placebo_sd", "p_one", "n_neg", "sum_w", "sum_neg", "top_pos", "top_neg"]].round(3).to_string())
