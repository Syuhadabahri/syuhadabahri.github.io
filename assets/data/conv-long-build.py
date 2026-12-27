# Long VIIRS+DMSP district series for the convergence app.
# 1992-2024: Cheng et al. VIIRS-like monthly district panel (DMSP reconstructed to VIIRS-like before 2012/13);
# yearly value = mean of the monthly district sums. 2025: same dataset's monthly rasters summed per district
# (ntl_indonesia_districts_monthly.csv), mean of 12 months, scaled by each district's 2022-2024 ratio panel/raster.
import pandas as pd, numpy as np, json, re, sys
p = pd.read_csv('panel.csv.gz'); p['year'] = p.month_year.str[:4].astype(int)
D = json.load(open(sys.argv[1])); names = D['names']
nz = lambda s: re.sub(r'[^a-z]', '', s.lower().replace('administrasi ', '').replace('kepulauan ', 'kep '))
man = {'toba': 'tobasamosir', 'pasangkayu': 'mamujuutara', 'keptanimbar': 'malukutenggarabarat',
       'kepsiautagulandangbiaro': 'siautagulandangbiaro', 'kotapadangsidempuan': 'kotapadangsidimpuan'}
pid = p.groupby('polygon_id').district_bahasa.first()
key = {nz(v): k for k, v in pid.items()}
idx = [key[man.get(nz(n), nz(n))] for n in names]; assert len(set(idx)) == 514
pm = p.groupby(['polygon_id', 'year'])['sum'].mean().unstack().loc[idx]
m = pd.read_csv('mine.csv'); mi = m.groupby(['regency', 'year']).ntl_sum.mean().unstack().reindex(names)
with np.errstate(all='ignore'):
    r = np.nanmean(np.where(mi[[2022, 2023, 2024]].values > 0, pm[[2022, 2023, 2024]].values / mi[[2022, 2023, 2024]].values, np.nan), 1)
r = np.where(np.isfinite(r), r, 1.0)
v25 = mi[2025].values * r
years = list(range(1992, 2026))
L = np.column_stack([pm[list(range(1992, 2025))].values, v25])
sig = lambda x: float(f'{x:.4g}')
out = {'yearsLong': years, 'long': [[sig(x) for x in row] for row in L]}
json.dump(out, open('long.json', 'w'))
print('tot', {y: round(t) for y, t in zip(years, L.sum(0))}); print('zeros start', (L[:, 1] <= 0).sum(), 'ratio range', np.percentile(r, [5, 50, 95]))
