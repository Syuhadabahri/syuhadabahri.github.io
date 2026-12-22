# ===== edgar_skb.py =====
"""EDGAR N2O, SO2 and black carbon for Batang, Kendal and Semarang City (CC BY series only)."""
import pandas as pd, numpy as np
A = {}
for f, lab in [('n2o', 'N2O'), ('so2', 'SO2'), ('bc', 'BC')]:
    d = pd.read_csv(f'/content/work/edgar/skb/{f}.csv', comment='#'); d['year'] = d.period.str[:4].astype(int)
    A[lab] = d.groupby(['district', 'year']).value.sum().unstack('district')
for lab, df in A.items():
    print('==', lab); print((df / df.loc[2016] * 100).loc[[2010, 2014, 2016, 2018, 2020, 2021, 2022] + [y for y in [2023, 2024, 2025] if y in df.index]].round(0).T.to_string())
    print('kenaikan 2021->2022 (%):', (100 * (df.loc[2022] / df.loc[2021] - 1)).round(1).to_dict())
rows = []
for lab, df in A.items():
    L = np.log(df); base = L.loc[2012:2016].mean()
    for per, (a, b) in {'2017-19': (2017, 2019), '2021-akhir': (2021, df.index.max())}.items():
        ch = L.loc[a:b].mean() - base; r = {'polutan': lab, 'periode': per}
        for c in df.columns: r[c] = 100 * (np.exp(ch[c]) - 1)
        r['Kendal-Semarang'] = 100 * (np.exp(ch['Kendal'] - ch['Semarang City']) - 1); rows.append(r)
print(pd.DataFrame(rows).round(1).to_string())

# ===== edgar_sectors.py =====
"""EDGAR N2O by sector, 514 districts: how much district-level variation is left after the national year trend?"""
import pandas as pd, numpy as np
d = pd.read_csv('/content/work/edgar/n2o_annual.csv.gz')
secs = [c for c in d.columns if c.startswith('N2O__')]
d['N2O_IND'] = d.N2O__IND_COMBUSTION + d.N2O__IND_PROCESSES; d['N2O_TOTAL'] = d[secs].sum(axis=1)
for v in secs + ['N2O_IND', 'N2O_TOTAL']:
    W = d.pivot_table(index='districtID', columns='year', values=v)
    share = W / W.sum(); r = (share[2025] / share[2010]).replace([np.inf, -np.inf], np.nan).dropna()
    L = np.log(W.where(W > 0)); dm = L.sub(L.mean(axis=1), axis=0); resid = dm.sub(dm.mean(axis=0), axis=1)
    print(f"{v:24s} share 2025/2010 p10 {r.quantile(.1):.2f} median {r.median():.2f} p90 {r.quantile(.9):.2f} | "
          f"variation left after year FE {np.nanvar(resid.values) / np.nanvar(dm.values):.3f} | "
          f"Kendal 2016->25 {100 * (W.loc[3324, 2025] / W.loc[3324, 2016] - 1):.0f}% national {100 * (W[2025].sum() / W[2016].sum() - 1):.0f}%")
