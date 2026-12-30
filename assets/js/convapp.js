/* Convergence Explorer: night-time light convergence across Indonesia's 514 districts.
   Data: assets/data/conv-data.json (built from the MVNL monthly VIIRS-like district panel
   and NASA FIRMS VIIRS static heat detections). */
(function () {
  const cp = document.getElementById('cv-copy');
  if (cp) cp.onclick = () => {
    const txt = document.getElementById('cv-codetext').textContent;
    const done = () => { const s = cp.innerHTML; cp.textContent = '✓'; setTimeout(() => cp.innerHTML = s, 1500); };
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(done).catch(() => {
      const r = document.createRange(); r.selectNodeContents(document.getElementById('cv-codetext'));
      const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); document.execCommand('copy'); done();
    });
  };
})();
(function () {
  const root = document.getElementById('conv-app');
  if (!root) return;
  const $ = id => document.getElementById(id);
  { const hb = document.getElementById('cv-hero'), hr = document.getElementById('cv-hero-range'); if (hb && hr) hr.addEventListener('input', () => hb.style.setProperty('--cut', hr.value + '%')); }
  const lang = () => document.documentElement.getAttribute('data-lang') === 'id' ? 'id' : 'en';
  const T = (en, id) => lang() === 'id' ? id : en;
  const fmt = (x, d = 2) => (x == null || !isFinite(x)) ? '–' :
    x.toLocaleString(lang() === 'id' ? 'id-ID' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const pct = (x, d = 1) => (x >= 0 ? '+' : '') + fmt(x * 100, d) + '%';
  const ISL = ['Sumatera', 'Jawa', 'Bali-Nusa Tenggara', 'Kalimantan', 'Sulawesi', 'Maluku', 'Papua'];
  const ISL_EN = { 'Sumatera': 'Sumatra', 'Jawa': 'Java', 'Bali-Nusa Tenggara': 'Bali–Nusa Tenggara', 'Kalimantan': 'Kalimantan', 'Sulawesi': 'Sulawesi', 'Maluku': 'Maluku', 'Papua': 'Papua' };
  const ISL_ID = { 'Sumatera': 'Sumatera', 'Jawa': 'Jawa', 'Bali-Nusa Tenggara': 'Bali–Nusa Tenggara', 'Kalimantan': 'Kalimantan', 'Sulawesi': 'Sulawesi', 'Maluku': 'Maluku', 'Papua': 'Papua' };
  const islName = k => (lang() === 'id' ? ISL_ID : ISL_EN)[k];
  const ISL_COL = { 'Sumatera': '#5fd4d0', 'Jawa': '#f4a259', 'Bali-Nusa Tenggara': '#e879a6', 'Kalimantan': '#8bd16a', 'Sulawesi': '#b39dfa', 'Maluku': '#ffd166', 'Papua': '#ff7a6b' };
  const LISA_COL = { HH: '#f4a259', LL: '#3d8fd1', HL: '#f9d3ab', LH: '#9cc9ea', ns: '#18364d', none: '#0f2233' };

  let D, sel = new Set(ISL), provF = null, dist = -1, ctx = null, scope = null, LU = null, LB = null, lisaKey = '', BB = [];
  // comparators: up to 5 districts ({t:'d', i}) or provinces ({t:'p', p}, counted as one unit), each with its own colour
  let cmps = [];
  const CMP_MAX = 5, CMP_COLS = ['#e879f9', '#facc15', '#34d399', '#60a5fa', '#fb7185'];
  const cmpCol = k => CMP_COLS[k % CMP_COLS.length];
  const cmpDistCol = i => { const k = cmps.findIndex(c => c.t === 'd' && c.i === i); return k < 0 ? null : cmpCol(k); };
  const cmpName = c => c.t === 'd' ? D.names[c.i] : T(`${c.p} (province)`, `${c.p} (provinsi)`);
  let tYear = null, playT = null, zoomK = '', lastPT = 'mouse', armed = -1, ROLL = null, TM = null;
  const CMP_COL = CMP_COLS[0], SEL_COL = '#ffffff', MARK_COL = '#ffd166';

  // ---------- helpers ----------
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function gini(v) { const x = v.filter(a => a >= 0).sort((a, b) => a - b), n = x.length; let s = 0, c = 0; for (let i = 0; i < n; i++) { s += (2 * (i + 1) - n - 1) * x[i]; c += x[i]; } return c > 0 ? s / (n * c) : NaN; }
  function mean(a) { return a.reduce((s, x) => s + x, 0) / a.length; }
  function sd(a) { if (a.length < 2) return NaN; const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); }
  function median(a) { const s = a.slice().sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
  function knn(idx, k) {
    return idx.map(i => {
      const [x, y] = D.cent[i];
      return idx.filter(j => j !== i).map(j => [j, (D.cent[j][0] - x) ** 2 + (D.cent[j][1] - y) ** 2])
        .sort((a, b) => a[1] - b[1]).slice(0, k).map(a => a[0]);
    });
  }
  const all = list => list.length < 2 ? (list[0] || '') : list.slice(0, -1).join(', ') + T(' and ', ' dan ') + list[list.length - 1];
  const names = list => {
    if (!list.length) return '';
    if (list.length > 4) return list.slice(0, 4).join(', ') + T(`, and ${list.length - 4} more`, `, dan ${list.length - 4} lainnya`);
    return list.length < 2 ? list[0] : list.slice(0, -1).join(', ') + T(' and ', ' dan ') + list[list.length - 1];
  };
  const ratioTxt = r => r >= 1 ? '×' + fmt(r, r >= 10 ? 0 : 1) : '1/' + fmt(1 / r, 1 / r >= 10 ? 0 : 1);

  // ---------- settings ----------
  function settings() {
    const two = $('cv-avg').checked, y0 = +$('cv-start').value, y1 = +$('cv-end').value;
    return { data: $('cv-data').value, y0, y1, two, k: +$('cv-k').value, noNick: $('cv-nickel').checked, lv: $('cv-lisa').value, pmode: $('cv-p').value,
      span: (two ? y1 - 0.5 : y1) - (two ? y0 + 0.5 : y0) };
  }

  // ---------- statistics for a set of districts ----------
  const noInd = () => D && D.Y && D.years === D.Y.long; // VIIRS + DMSP: the industry step is hidden (heat data start 2012)
  const HEAT0 = 2012; // first year of FIRMS VIIRS heat detections; earlier start years compare heat from here
  function stats(idx, st) {
    const S = D[st.data], ys = D.years, yi = y => ys.indexOf(y);
    const per = (row, y, dir) => st.two ? (row[yi(y)] + row[yi(y + dir)]) / 2 : row[yi(y)];
    const dropped = [], rows = [];
    idx.forEach(i => {
      const a = per(S[i], st.y0, +1), b = per(S[i], st.y1, -1);
      if (!(a > 0 && b > 0)) { dropped.push(i); return; }
      const d0 = Math.log(a / D.area[i]), d1 = Math.log(b / D.area[i]);
      const h0 = per(D.heat[i], Math.max(st.y0, HEAT0), +1), h1 = per(D.heat[i], st.y1, -1);
      rows.push({ i, a, b, x: d0, d1, g: (d1 - d0) / st.span, h0, h1, dh: Math.log1p(h1) - Math.log1p(h0) });
    });
    const n = rows.length, o = { idx, rows, n, dropped, st };
    o.totA = rows.reduce((s, r) => s + r.a, 0); o.totB = rows.reduce((s, r) => s + r.b, 0);
    if (n >= 3) {
      const mx = mean(rows.map(r => r.x)), my = mean(rows.map(r => r.g));
      let sxx = 0, sxy = 0; rows.forEach(r => { sxx += (r.x - mx) ** 2; sxy += (r.x - mx) * (r.g - my); });
      o.beta = sxy / sxx; o.alpha = my - o.beta * mx;
      let meat = 0, sst = 0, sse = 0;
      rows.forEach(r => { const e = r.g - o.alpha - o.beta * r.x; meat += (r.x - mx) ** 2 * e * e; sse += e * e; sst += (r.g - my) ** 2; });
      o.se = Math.sqrt(meat / (sxx * sxx) * n / (n - 2)); o.r2 = 1 - sse / sst;
      o.lam = (1 + o.beta * st.span) > 0 ? -Math.log(1 + o.beta * st.span) / st.span : NaN;
      o.half = o.lam > 0 ? Math.log(2) / o.lam : NaN;
      o.lo = o.beta - 1.96 * o.se; o.hi = o.beta + 1.96 * o.se;
    }
    // sigma on a fixed set of districts (light above zero in every year), so districts dropping in and out of zero do not move it
    const bal = idx.filter(i => S[i].every(v => v > 0)); o.sigN = bal.length; o.sigAll = idx.length;
    o.sig = ys.map((y, t) => sd(bal.map(i => Math.log(S[i][t] / D.area[i]))));
    o.gin = ys.map((y, t) => gini(idx.map(i => S[i][t] / D.area[i]))); // Gini of light per km², so district size does not count as inequality
    o.series = ys.map((y, t) => idx.reduce((s, i) => s + S[i][t], 0));
    const bases = rows.map(r => r.a).sort((a, b) => a - b), q25 = bases[Math.floor(n * 0.25)];
    o.ranked = rows.filter(r => n < 12 || r.a > q25).map(r => ({ ...r, mult: r.b / r.a })).sort((a, b) => b.mult - a.mult);
    o.byGrowth = rows.slice().sort((a, b) => b.g - a.g);
    return o;
  }

  // ---------- spatial autocorrelation (KNN, row-standardised) ----------
  function lisaRun(rows, mode, st) {
    const n = rows.length, k = Math.min(st.k, n - 1), bi = mode === 'biheat';
    const std = a => { const m = mean(a), d = sd(a) || 1; return a.map(v => (v - m) / d); };
    const z0 = rows.map(r => mode === 'level' ? r.d1 : r.g);
    const y = std(z0), x = bi ? std(rows.map(r => r.dh)) : y;
    const W = knn(rows.map(r => r.i), k);
    const pos = new Map(rows.map((r, j) => [r.i, j]));
    const Wp = W.map(nb => nb.map(i => pos.get(i)));
    const lag = Wp.map(nb => nb.reduce((s, o) => s + y[o], 0) / k);
    const sxy = Math.sqrt(x.reduce((s, v) => s + v * v, 0) / n * y.reduce((s, v) => s + v * v, 0) / n);
    const I = x.reduce((s, v, j) => s + v * lag[j], 0) / n / sxy;
    const R = rng(20261216 + (bi ? 7 : 0)), P = 999;
    let ge = 0; const perm = y.slice();
    for (let p = 0; p < P; p++) {
      for (let j = n - 1; j > 0; j--) { const r = Math.floor(R() * (j + 1)); [perm[j], perm[r]] = [perm[r], perm[j]]; }
      let s = 0; for (let j = 0; j < n; j++) { let l = 0; for (const o of Wp[j]) l += perm[o]; s += x[j] * l / k; }
      if (s / n / sxy >= I) ge++;
    }
    const pI = (ge + 1) / (P + 1);
    // local: conditional permutation, 9,999 draws; bivariate tests only districts with industrial heat
    const LP = 9999, list = rows.map((r, j) => {
      if (bi && !(r.h0 + r.h1 > 0)) return { i: r.i, p: NaN, zx: x[j], lg: lag[j], none: true };
      const Ii = x[j] * lag[j];
      let c = 0;
      for (let p = 0; p < LP; p++) {
        let l = 0;
        for (let q = 0; q < k; q++) { let o = Math.floor(R() * (n - 1)); if (o >= j) o++; l += y[o]; }
        const Ip = x[j] * l / k;
        if (Ii >= 0 ? Ip >= Ii : Ip <= Ii) c++;
      }
      return { i: r.i, p: (c + 1) / (LP + 1), zx: x[j], lg: lag[j] };
    });
    let cut = st.pmode === 'fdr' ? 0 : +st.pmode;
    const tested = list.filter(o => !o.none), m = tested.length;
    if (st.pmode === 'fdr') { const ps = tested.map(o => o.p).sort((a, b) => a - b); ps.forEach((p, r) => { if (p <= (r + 1) / m * 0.05) cut = p; }); }
    list.forEach(o => { o.q = o.none ? 'none' : !(st.pmode === 'fdr' ? o.p <= cut && cut > 0 : o.p < cut) ? 'ns' : (o.zx > 0 ? (o.lg > 0 ? 'HH' : 'HL') : (o.lg > 0 ? 'LH' : 'LL')); });
    return { mode, bi, I, pI, cut, m, k, pmode: st.pmode, by: new Map(list.map(o => [o.i, o])), nb: new Map(rows.map((r, j) => [r.i, W[j]])), list };
  }

  // ---------- computation ----------
  function compute() {
    const st = settings();
    const ctxIdx = D.names.map((n, i) => i).filter(i => sel.has(D.island[i]) && !(st.noNick && D.nickel.includes(D.names[i])));
    ctx = stats(ctxIdx, st);
    const key = JSON.stringify([st, [...sel].sort()]);
    if (key !== lisaKey) {
      LU = lisaRun(ctx.rows, st.lv === 'level' ? 'level' : 'growth', st);
      LB = lisaRun(ctx.rows, 'biheat', st);
      lisaKey = key;
    }
    scopeUpdate();
  }
  function scopeUpdate() {
    const st = ctx.st;
    scope = provF ? stats(D.names.map((n, i) => i).filter(i => D.prov[i] === provF && !(st.noNick && D.nickel.includes(D.names[i]))), st) : ctx;
  }

  // ---------- rendering: KPIs ----------
  function scopeName() { return provF ? provF : (sel.size === ISL.length ? 'Indonesia' : [...sel].map(islName).join(', ')); }
  function convWord(o) {
    if (!isFinite(o.beta)) return T('too few districts for a regression', 'kabupaten terlalu sedikit untuk regresi');
    return o.hi < 0 ? T('Converging: the 95% interval is below zero.', 'Konvergen: interval 95% di bawah nol.') :
      o.lo > 0 ? T('Diverging: the 95% interval is above zero.', 'Divergen: interval 95% di atas nol.') :
        T('Unclear: the 95% interval includes zero.', 'Belum jelas: interval 95% mencakup nol.');
  }
  const KPI_INFO = {"n": {"en": "How many districts and cities are counted. A district with no light in the start or end year has no growth rate, so it is left out.", "id": "Jumlah kabupaten/kota yang dihitung. Kabupaten tanpa cahaya di tahun awal atau akhir tidak punya laju pertumbuhan, jadi tidak dihitung."}, "beta": {"en": "Do dim districts grow faster? Beta links a district's starting brightness to how fast it grew. Negative: the dim ones grew faster, so they are catching up. Positive: the bright ones are pulling away. If the whole 95% range sits below zero, the catching up is clear, not chance.", "id": "Apakah yang redup tumbuh lebih cepat? Beta menghubungkan terang awal sebuah kabupaten dengan laju pertumbuhannya. Negatif: yang redup tumbuh lebih cepat, jadi mereka mengejar. Positif: yang terang makin menjauh. Kalau seluruh rentang 95% ada di bawah nol, proses mengejar itu jelas, bukan kebetulan."}, "half": {"en": "If the catching up continues at today's pace, how many years until half of the gap between dim and bright districts is closed. Smaller means faster.", "id": "Kalau proses mengejar berlanjut dengan laju sekarang, berapa tahun sampai separuh jarak antara kabupaten redup dan terang tertutup. Makin kecil, makin cepat."}, "sigma": {"en": "How different districts are in brightness in one year (spread of light per km², on a log scale). Falling from start to end means districts are becoming more alike.", "id": "Seberapa berbeda tingkat terang antarkabupaten dalam satu tahun (sebaran cahaya per km², dalam skala log). Kalau turun dari awal ke akhir, kabupaten makin mirip."}, "gini": {"en": "Inequality from 0 to 1, using light per km² so that big districts do not look unequal just for being big. 0: every district is equally bright. 1: all light sits in one district. Falling means light is spreading out.", "id": "Ukuran ketimpangan dari 0 sampai 1, memakai cahaya per km² supaya kabupaten yang luas tidak tampak timpang hanya karena luas. 0: semua kabupaten sama terangnya. 1: semua cahaya ada di satu kabupaten. Kalau turun, cahaya makin merata."}, "moran": {"en": "Do fast-growing districts sit next to other fast growers? Near 0: no pattern. Positive: growth comes in clusters. A small p (below 0.05) means the pattern is unlikely to be chance.", "id": "Apakah kabupaten yang tumbuh cepat bertetangga dengan yang juga cepat? Mendekati 0: tidak ada pola. Positif: pertumbuhan bergerombol. p kecil (di bawah 0,05) berarti pola itu kecil kemungkinannya kebetulan."}, "dgrow": {"en": "How many times brighter this district became from the start year to the end year, and its average growth a year, next to Indonesia as a whole.", "id": "Berapa kali lipat cahaya kabupaten ini dari tahun awal ke tahun akhir, dan rata-rata pertumbuhannya per tahun, dibanding Indonesia secara keseluruhan."}, "drank": {"en": "Its place among all counted districts by growth speed (1 = fastest), and within its province.", "id": "Urutannya di antara semua kabupaten yang dihitung menurut laju pertumbuhan (1 = tercepat), dan di dalam provinsinya."}, "dstart": {"en": "How bright it was in the start year compared with the others. Percentile 80 means brighter than 80% of districts.", "id": "Seberapa terang kabupaten ini di tahun awal dibanding yang lain. Persentil 80 berarti lebih terang dari 80% kabupaten."}, "dline": {"en": "The convergence line predicts growth from starting brightness. Plus: it grew faster than expected for a district that started this bright. Minus: slower.", "id": "Garis konvergensi memperkirakan laju pertumbuhan dari terang awal. Plus: tumbuh lebih cepat dari perkiraan untuk kabupaten yang mulai seterang ini. Minus: lebih lambat."}, "dclus": {"en": "Whether this district and its nearest districts all grew fast (hot spot), all grew slowly (cold spot), or differ. None: the pattern could be chance.", "id": "Apakah kabupaten ini dan kabupaten terdekatnya sama-sama tumbuh cepat (hot spot), sama-sama lambat (cold spot), atau berbeda. Tidak ada: polanya bisa saja kebetulan."}, "dheat": {"en": "Steady hot spots seen by NASA's fire satellites (smelters, gas flares, power plants), per year at the start and end. Shows whether heavy industry grew too.", "id": "Titik panas tetap yang tertangkap satelit api NASA (smelter, flare gas, pembangkit), per tahun di awal dan akhir. Menunjukkan apakah industri berat ikut tumbuh."}};
  const kpiCard = c => `<div class="cv-kpi"><button type="button" class="cv-i" aria-expanded="false" aria-label="${T('What does this mean?', 'Apa artinya?')}" title="${T('What does this mean?', 'Apa artinya?')}">i</button><span class="cv-kpi-l">${c[0]}</span><b>${c[1]}</b><span class="cv-kpi-s">${c[2]}</span>${c[3] ? `<p class="cv-kpi-info" hidden>${KPI_INFO[c[3]][lang()]}</p>` : ''}</div>`;
  function kpis() {
    const r = scope, ys = D.years, a = ys.indexOf(r.st.y0), b = ys.indexOf(r.st.y1);
    const cards = [
      [T('Districts', 'Kabupaten/kota'), fmt(r.n, 0), r.dropped.length ? T(`${r.dropped.length} left out (zero light at start or end)`, `${r.dropped.length} tidak dihitung (cahaya nol di awal atau akhir)`) : T('all with light at start and end', 'semua bercahaya di awal dan akhir'), 'n'],
      [T('Beta (growth on initial level)', 'Beta (pertumbuhan atas tingkat awal)'), fmt(r.beta, 4), isFinite(r.beta) ? `95% CI ${fmt(r.lo, 4)} … ${fmt(r.hi, 4)} · R² ${fmt(r.r2, 2)}<br>${convWord(r)}` : convWord(r), 'beta'],
      [T('Half-life of the gap', 'Waktu paruh kesenjangan'), isFinite(r.half) ? fmt(r.half, 0) + T(' years', ' tahun') : '–', isFinite(r.half) ? T(`speed λ = ${fmt(r.lam * 100, 2)}% a year`, `kecepatan λ = ${fmt(r.lam * 100, 2)}% per tahun`) : T('no convergence implied', 'tidak menyiratkan konvergensi'), 'half'],
      [T('Sigma (SD of log density)', 'Sigma (SD log kepadatan)'), `${fmt(r.sig[a])} → ${fmt(r.sig[b])}`, `${r.st.y0} → ${r.st.y1}`, 'sigma'],
      [T('Gini of light density', 'Gini kepadatan cahaya'), `${fmt(r.gin[a])} → ${fmt(r.gin[b])}`, `${r.st.y0} → ${r.st.y1}`, 'gini'],
      [T("Moran's I (growth)", "Moran's I (pertumbuhan)"), fmt(LU.I, 3), `${provF ? T('for all selected islands', 'untuk semua pulau terpilih') : T('spatial clustering', 'pengelompokan spasial')} · ${LU.k} ${T('neighbours', 'tetangga')} · p ${LU.pI < 0.001 ? '< ' + fmt(0.001, 3) : '= ' + fmt(LU.pI, 3)}`, 'moran']
    ];
    if (dist >= 0) {
      const c = ctx, q = c.rows.find(z => z.i === dist);
      if (q) {
        const mult = q.b / q.a, rank = c.byGrowth.findIndex(z => z.i === dist) + 1;
        const pr = c.rows.filter(z => D.prov[z.i] === D.prov[dist]).sort((x, y) => y.g - x.g), prk = pr.findIndex(z => z.i === dist) + 1;
        const mN = c.totB / c.totA, pctl = Math.round(100 * c.rows.filter(z => z.x < q.x).length / c.n), m0 = median(c.rows.map(z => z.x));
        const gh = c.alpha + c.beta * q.x, dl = (q.g - gh) * 100, ou = LU.by.get(dist), ob = LB.by.get(dist);
        const ct = [
          [T('Light growth', 'Pertumbuhan cahaya'), `×${fmt(mult, mult < 1 ? 2 : 1)}`, T(`${pct(Math.exp(q.g) - 1)} a year · Indonesia ×${fmt(mN, 2)}`, `${pct(Math.exp(q.g) - 1)} per tahun · Indonesia ×${fmt(mN, 2)}`), 'dgrow'],
          [T('Growth rank', 'Peringkat pertumbuhan'), `${rank} / ${c.n}`, T(`${prk} of ${pr.length} in ${D.prov[dist]}`, `${prk} dari ${pr.length} di ${D.prov[dist]}`), 'drank'],
          [T('Starting brightness', 'Terang awal'), T(`percentile ${pctl}`, `persentil ${pctl}`), T(`${ratioTxt(Math.exp(q.x - m0))} of the median district`, `${ratioTxt(Math.exp(q.x - m0))} dari kabupaten median`), 'dstart'],
          [T('Versus the convergence line', 'Dibanding garis konvergensi'), `${dl >= 0 ? '+' : '−'}${fmt(Math.abs(dl), 1)} ${T('pts', 'poin')}`, T(`line expects ${fmt(gh * 100, 1)}%/yr · Indonesia beta ${fmt(c.beta, 4)}`, `garis memperkirakan ${fmt(gh * 100, 1)}%/thn · beta Indonesia ${fmt(c.beta, 4)}`), 'dline'],
          [T('Growth cluster', 'Klaster pertumbuhan'), ou ? ({ HH: 'Hot spot', LL: 'Cold spot', HL: T('Fast, slow nbrs', 'Cepat, tetangga lambat'), LH: T('Slow, fast nbrs', 'Lambat, tetangga cepat'), ns: T('None', 'Tidak ada') })[ou.q] : '–', ou ? (ou.q === 'ns' ? T(`not significant · p = ${fmt(ou.p, 4)}`, `tidak signifikan · p = ${fmt(ou.p, 4)}`) : `${lisaLabels(LU)[ou.q]} · p = ${fmt(ou.p, 4)}`) : '', 'dclus'],
          [T('Industrial heat', 'Panas industri'), q.h0 + q.h1 > 0 ? `${fmt(q.h0, 0)} → ${fmt(q.h1, 0)}` : T('none', 'tidak ada'), q.h0 + q.h1 > 0 ? (ob && !ob.none ? lisaLabels(LB)[ob.q] : T('detections a year', 'deteksi per tahun')) : T('no smelters or flares detected', 'tidak terdeteksi smelter atau flare'), 'dheat']
        ];
        $('cv-scope').textContent = `${D.names[dist]}, ${D.prov[dist]} · ${r.st.two ? `${r.st.y0}–${r.st.y0 + 1} → ${r.st.y1 - 1}–${r.st.y1}` : `${r.st.y0} → ${r.st.y1}`}`;
        $('cv-kpis').innerHTML = ct.filter(c => !(noInd() && c[3] === 'dheat')).map(c => kpiCard(c)).join('');
        return;
      }
    }
    $('cv-scope').textContent = `${scopeName()} · ${r.st.two ? `${r.st.y0}–${r.st.y0 + 1} → ${r.st.y1 - 1}–${r.st.y1}` : `${r.st.y0} → ${r.st.y1}`}`;
    $('cv-kpis').innerHTML = cards.map(c => kpiCard(c)).join('');
  }

  // ---------- charts ----------
  function lineChart(el, series, label, idxMode, opt = {}) {
    const W = 460, H = 180, l = 46, r = 12, t = 12, bt = 26, ys = D.years;
    if (idxMode) series = series.map(se => ({ ...se, raw: se.vals, vals: se.vals.map(x => x > 0 ? Math.log10(x) : NaN) }));
    const v = series.flatMap(s => s.vals).filter(isFinite);
    if (!v.length) { el.innerHTML = ''; return; }
    const mn = Math.min(...v), mx = Math.max(...v), pad = (mx - mn) * 0.15 || 0.05;
    const y0 = mn - pad, y1 = mx + pad;
    const X = i => l + (W - l - r) * i / (ys.length - 1), Y = x => t + (H - t - bt) * (y1 - x) / (y1 - y0);
    const a = ys.indexOf(ctx.st.y0), b = ys.indexOf(ctx.st.y1);
    let s = opt.mark ? `<line x1="${X(ys.indexOf(opt.mark))}" x2="${X(ys.indexOf(opt.mark))}" y1="${t}" y2="${H - bt}" stroke="${MARK_COL}" stroke-width="1.4" stroke-dasharray="4 3"/><text x="${X(ys.indexOf(opt.mark)) + 4}" y="${t + 10}" class="cv-ax" fill="${MARK_COL}">${opt.markLabel || opt.mark}</text>` : `<rect x="${X(a)}" y="${t}" width="${X(b) - X(a)}" height="${H - t - bt}" fill="rgba(95,212,208,.07)"/>`;
    if (noInd() && ys.includes(2012) && !opt.mark) { const xs = (X(ys.indexOf(2011)) + X(ys.indexOf(2012))) / 2; s += `<line x1="${xs}" x2="${xs}" y1="${t}" y2="${H - bt}" stroke="#7d93a2" stroke-width="1" stroke-dasharray="2 3"/><text x="${xs - 3}" y="${t + 9}" text-anchor="end" class="cv-ax cv-ax-s">DMSP</text><text x="${xs + 3}" y="${t + 9}" class="cv-ax cv-ax-s">VIIRS</text>`; }
    if (idxMode) {
      const nice = []; for (let e = -2; e <= 6; e++) [1, 2, 5].forEach(m => nice.push(m * 10 ** e));
      let tk = nice.filter(t => Math.log10(t) >= y0 && Math.log10(t) <= y1);
      while (tk.length > 5) tk = tk.filter((t, j) => j % 2 === 0);
      tk.forEach(t => { const val = Math.log10(t); s += `<line x1="${l}" x2="${W - r}" y1="${Y(val)}" y2="${Y(val)}" class="cv-grid"/><text x="${l - 6}" y="${Y(val) + 4}" text-anchor="end" class="cv-ax">${fmt(t, t < 1 ? 1 : 0)}</text>`; });
    } else for (let k = 0; k <= 3; k++) { const val = y0 + (y1 - y0) * k / 3; s += `<line x1="${l}" x2="${W - r}" y1="${Y(val)}" y2="${Y(val)}" class="cv-grid"/><text x="${l - 6}" y="${Y(val) + 4}" text-anchor="end" class="cv-ax">${fmt(val, 2)}</text>`; }
    const ystep = ys.length > 16 ? 4 : 2; ys.forEach((y, i) => { if (y % ystep === 0) s += `<text x="${X(i)}" y="${H - 8}" text-anchor="middle" class="cv-ax">${y}</text>`; });
    series.forEach(se => {
      const pts = se.vals.map((x, i) => isFinite(x) ? `${X(i).toFixed(1)},${Y(x).toFixed(1)}` : null).filter(Boolean).join(' ');
      s += `<polyline fill="none" stroke="${se.color}" stroke-width="${se.w || 2.2}" ${se.dash ? 'stroke-dasharray="5 4"' : ''} opacity="${se.op || 1}" points="${pts}"/>`;
      if (!se.dash) se.vals.forEach((x, i) => { if (isFinite(x)) s += `<circle cx="${X(i)}" cy="${Y(x)}" r="2.8" fill="${se.color}"><title>${se.label} · ${ys[i]}: ${idxMode ? fmt(se.raw[i], 0) : fmt(x, 3)}</title></circle>`; });
    });
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${s}</svg>` +
      (series.length > 1 ? `<div class="cv-legend">${series.map(se => `<span><i style="background:${se.color}"></i>${se.label}</span>`).join('')}</div>` : '');
  }

  let SP = [], hov = -1, scV = null, scFull = null, scDomKey = '', SCG = null;
  // pan and zoom for the scatter, in data units so the axes stay correct
  function scPanZoom() {
    const el = $('cv-scatter'); let start = null, moved = false;
    const view = () => scV || scFull;
    const geo = () => { const svg = el.querySelector('svg'), rc = svg.getBoundingClientRect(), k = rc.width / SCG.W; return { rc, k, pw: (SCG.W - SCG.l - SCG.r) * k, ph: (SCG.H - SCG.t - SCG.bt) * k }; };
    const zoom = (f, cx, cy) => { const [x0, x1, g0, g1] = view(); let fx = .5, fy = .5;
      if (cx != null) { const g = geo(); fx = Math.min(Math.max((cx - g.rc.left - SCG.l * g.k) / g.pw, 0), 1); fy = Math.min(Math.max((cy - g.rc.top - SCG.t * g.k) / g.ph, 0), 1); }
      const xm = x0 + (x1 - x0) * fx, gm = g1 - (g1 - g0) * fy, w = (x1 - x0) / f, h = (g1 - g0) / f;
      if (f < 1 && w >= scFull[1] - scFull[0]) { scV = null; } else scV = [xm - w * fx, xm + w * (1 - fx), gm - h * (1 - fy), gm + h * fy];
      scatter(); };
    el.addEventListener('click', e => { const b = e.target.closest('[data-pz]'); if (!b) { el._wheel = true; el.classList.add('pz-on'); if (moved) { e.stopImmediatePropagation(); moved = false; } return; }
      e.stopImmediatePropagation(); b.dataset.pz === 'in' ? zoom(1.6) : b.dataset.pz === 'out' ? zoom(1 / 1.6) : (scV = null, scatter()); }, true);
    el.addEventListener('wheel', e => { if (!el._wheel) return; e.preventDefault(); zoom(e.deltaY < 0 ? 1.25 : 0.8, e.clientX, e.clientY); }, { passive: false });
    el.addEventListener('pointerdown', e => { if (e.target.closest('[data-pz]')) return; start = { x: e.clientX, y: e.clientY, v: view().slice(), id: e.pointerId }; moved = false; });
    el.addEventListener('pointermove', e => { if (!start || e.pointerId !== start.id) return; const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!moved && Math.hypot(dx, dy) < 6) return; if (!scV && !moved) { start = null; return; } // nothing to pan at full view
      moved = true; const g = geo(), [x0, x1, g0, g1] = start.v, ddx = -dx / g.pw * (x1 - x0), ddg = dy / g.ph * (g1 - g0);
      scV = [x0 + ddx, x1 + ddx, g0 + ddg, g1 + ddg]; scatter(); e.preventDefault(); });
    const end = () => { start = null; }; el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
  function scHover(e) {
    const box = $('cv-scatter'), svg = box.querySelector('svg'), tip = $('cv-stip');
    if (!svg || !SP.length) return;
    const m = svg.getScreenCTM(); if (!m) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const lim = 14 / m.a; let best = null, bd = lim * lim;
    SP.forEach(p => { const d = (p.x - pt.x) ** 2 + (p.y - pt.y) ** 2; if (d < bd) { bd = d; best = p; } });
    let ring = svg.querySelector('.cv-hring');
    if (!best) { hov = -1; tip.hidden = true; box.style.cursor = ''; if (ring) ring.remove(); return; }
    hov = best.q.i; box.style.cursor = 'pointer';
    if (!ring) { ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); ring.setAttribute('class', 'cv-hring'); svg.appendChild(ring); }
    ring.setAttribute('cx', best.x); ring.setAttribute('cy', best.y); ring.setAttribute('r', 7);
    const q = best.q, mult = q.b / q.a, c = scope;
    let dev = '';
    if (isFinite(c.beta)) { const d = (q.g - (c.alpha + c.beta * q.x)) * 100; dev = `<span>${fmt(Math.abs(d), 1)} ${T('pts', 'poin')} ${d >= 0 ? T('above the line', 'di atas garis') : T('below the line', 'di bawah garis')}</span>`; }
    tip.innerHTML = `<b>${D.names[q.i]}</b><span class="cv-stip-p">${D.prov[q.i]}</span><span>${T('Growth', 'Pertumbuhan')} ${pct(Math.exp(q.g) - 1)}/${T('yr', 'thn')} · ×${fmt(mult, mult < 1 ? 2 : 1)}</span>${dev}<em>${hint()}</em>`;
    showTip(tip, e);
  }
  function showTip(tip, e) {
    tip.hidden = false;
    const w = tip.offsetWidth, h = tip.offsetHeight, vw = window.innerWidth;
    tip.style.left = (e.clientX + 14 + w > vw - 6 ? Math.max(6, e.clientX - w - 14) : e.clientX + 14) + 'px';
    tip.style.top = (e.clientY - h - 12 < 6 ? e.clientY + 16 : e.clientY - h - 12) + 'px';
  }
  let mHov = null;
  function mapHover(e) {
    const el = e.target.closest('path[data-i]'), tip = $('cv-stip');
    if (mHov && mHov !== el) mHov.classList.remove('cv-hov');
    if (!el) { mHov = null; tip.hidden = true; return; }
    mHov = el; el.classList.add('cv-hov');
    const i = +el.dataset.i, bi = e.currentTarget.id === 'cv-map2', L = bi ? LB : LU, o = L.by.get(i), q = ctx.rows.find(z => z.i === i);
    let cls = o ? (o.none ? T('no industrial heat (not tested)', 'tanpa panas industri (tidak diuji)') : `${lisaLabels(L)[o.q]} · p = ${fmt(o.p, 4)}`) : T('not in this selection', 'tidak termasuk pilihan ini');
    let line = q ? `${T('Growth', 'Pertumbuhan')} ${pct(Math.exp(q.g) - 1)}/${T('yr', 'thn')} · ×${fmt(q.b / q.a, q.b < q.a ? 2 : 1)}` : '';
    if (bi && q && q.h0 + q.h1 > 0) line += `<br>${T('Industrial heat', 'Panas industri')} ${fmt(q.h0, 0)} → ${fmt(q.h1, 0)}`;
    tip.innerHTML = `<b>${D.names[i]}</b><span class="cv-stip-p">${D.prov[i]}</span><span>${cls}</span>${line ? `<span>${line}</span>` : ''}<em>${hint()}</em>`;
    showTip(tip, e);
  }
  const hint = () => lastPT === 'touch' ? T('tap again to analyse this district', 'ketuk lagi untuk menganalisis kabupaten ini') : T('click to analyse this district', 'klik untuk menganalisis kabupaten ini');
  function mapLeave(e) { if (e && e.pointerType === 'touch') return; if (mHov) mHov.classList.remove('cv-hov'); mHov = null; $('cv-stip').hidden = true; }
  function scLeave(e) { if (e && e.pointerType === 'touch') return; hov = -1; $('cv-stip').hidden = true; const g = $('cv-scatter').querySelector('.cv-hring'); if (g) g.remove(); }
  function scatter() {
    const W = 520, H = 400, l = 52, r = 14, t = 14, bt = 40, st = ctx.st;
    const tm = tYear != null && tYear < st.y1, gAt = (q, y) => { const v = D[st.data][q.i][D.years.indexOf(y)]; return v > 0 ? (Math.log(v / D.area[q.i]) - q.x) / (y - (st.two ? st.y0 + 0.5 : st.y0)) : NaN; };
    const rows = tm ? scope.rows.map(q => ({ ...q, g: gAt(q, tYear) })).filter(q => isFinite(q.g)) : scope.rows;
    if (!rows.length) { $('cv-scatter').innerHTML = ''; return; }
    let fit = { alpha: scope.alpha, beta: scope.beta };
    if (tm && rows.length >= 3) { const mx = mean(rows.map(q => q.x)), my = mean(rows.map(q => q.g)); let a = 0, b = 0; rows.forEach(q => { a += (q.x - mx) ** 2; b += (q.x - mx) * (q.g - my); }); fit = { beta: b / a, alpha: my - b / a * mx }; }
    // full range: every district (and, on the time slider, every year), so no outlier is cut off; scV is the zoomed view
    const xs = scope.rows.map(q => q.x);
    let gs = rows.map(q => q.g);
    if (tYear != null) { gs = []; for (let y = timeMin(); y <= st.y1; y++) scope.rows.forEach(q => { const g = y === st.y1 ? q.g : gAt(q, y); if (isFinite(g)) gs.push(g); }); }
    let x0 = Math.min(...xs), x1 = Math.max(...xs), g0 = gs.reduce((m, v) => Math.min(m, v), Infinity), g1 = gs.reduce((m, v) => Math.max(m, v), -Infinity);
    let px = (x1 - x0) * 0.04 || .5, pg = (g1 - g0) * 0.05 || .02;
    const full = [x0 - px, x1 + px, g0 - pg, g1 + pg], key = JSON.stringify(full.map(v => v.toFixed(3)));
    if (scDomKey !== key && !tm) { scDomKey = key; scV = null; }
    scFull = full;
    if (scV) { [x0, x1, g0, g1] = scV; px = 0; pg = 0; } else { [x0, x1, g0, g1] = full; px = 0; pg = 0; }
    const X = v => l + (W - l - r) * (v - x0 + px) / (x1 - x0 + 2 * px), Y = v => t + (H - t - bt) * (g1 + pg - v) / (g1 - g0 + 2 * pg);
    let s = '';
    for (let k = 0; k <= 4; k++) { const gv = g0 - pg + (g1 - g0 + 2 * pg) * k / 4; s += `<line x1="${l}" x2="${W - r}" y1="${Y(gv)}" y2="${Y(gv)}" class="cv-grid"/><text x="${l - 6}" y="${Y(gv) + 4}" text-anchor="end" class="cv-ax">${fmt((Math.exp(gv) - 1) * 100, 0)}%</text>`; }
    for (let k = 0; k <= 4; k++) { const xv = x0 - px + (x1 - x0 + 2 * px) * k / 4; s += `<text x="${X(xv)}" y="${H - 22}" text-anchor="middle" class="cv-ax">${fmt(xv, 1)}</text>`; }
    if (g0 - pg < 0 && g1 + pg > 0) s += `<line x1="${l}" x2="${W - r}" y1="${Y(0)}" y2="${Y(0)}" stroke="#7d93a2" stroke-dasharray="3 4"/>`;
    s += `<text x="${(l + W - r) / 2}" y="${H - 4}" text-anchor="middle" class="cv-ax">${T('Initial light density (log, per km²)', 'Kepadatan cahaya awal (log, per km²)')}</text>`;
    s += `<text x="${l}" y="${H - 4}" class="cv-ax cv-ax-plain">← ${T('almost dark', 'hampir gelap')}</text><text x="${W - r}" y="${H - 4}" text-anchor="end" class="cv-ax cv-ax-plain">${T('very bright', 'sangat terang')} →</text>`;
    s += `<text transform="translate(12 ${(t + H - bt) / 2}) rotate(-90)" text-anchor="middle" class="cv-ax">${T('Growth per year', 'Pertumbuhan per tahun')}</text>`;
    s += `<defs><clipPath id="cv-clip"><rect x="${l}" y="${t}" width="${W - l - r}" height="${H - t - bt}"/></clipPath></defs><g clip-path="url(#cv-clip)">`;
    if (provF && !tm && isFinite(ctx.beta)) s += `<line x1="${X(x0 - px)}" x2="${X(x1 + px)}" y1="${Y(ctx.alpha + ctx.beta * (x0 - px))}" y2="${Y(ctx.alpha + ctx.beta * (x1 + px))}" stroke="#7d93a2" stroke-width="1.6" stroke-dasharray="6 5"/>`;
    SP = [];
    rows.forEach(q => {
      const cc = cmpDistCol(q.i), on = q.i === dist, isK = on || !!cc, cl = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
      const cx = isK ? cl(X(q.x), l + 8, W - r - 8) : X(q.x), cy = isK ? cl(Y(q.g), t + 8, H - bt - 8) : Y(q.g);
      SP.push({ x: cx, y: cy, q });
      const isC = !!cc;
      s += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${on || isC ? 7 : (provF ? 5 : 3.4)}" fill="${ISL_COL[D.island[q.i]]}" fill-opacity="${dist < 0 || on || isC ? .85 : .35}" stroke="${on ? '#fff' : isC ? cc : 'none'}" stroke-width="2" data-i="${q.i}"></circle>`;
    });
    if (isFinite(fit.beta)) s += `<line x1="${X(x0 - px)}" x2="${X(x1 + px)}" y1="${Y(fit.alpha + fit.beta * (x0 - px))}" y2="${Y(fit.alpha + fit.beta * (x1 + px))}" stroke="#fff" stroke-width="2"/>`;
    s += '</g>';
    if (tm) s += `<text x="${W - r - 6}" y="${t + 26}" text-anchor="end" class="cv-yearbig">${st.y0} → ${tYear}</text>`;
    $('cv-scatter').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img">${s}</svg>` +
      `<div class="cv-pz"><button type="button" data-pz="in" aria-label="Zoom in">+</button><button type="button" data-pz="out" aria-label="Zoom out">−</button><button type="button" data-pz="reset" title="${T('Show all districts', 'Tampilkan semua kabupaten')}">⟲</button></div>`;
    SCG = { W, H, l, r, t, bt };
    timeUI(fit, rows.length);
    $('cv-legend').innerHTML = (provF ? `<span><i style="background:#fff"></i>${provF}</span><span><i style="background:#7d93a2"></i>${T('national line', 'garis nasional')}</span>` :
      ISL.filter(k => sel.has(k)).map(k => `<span><i style="background:${ISL_COL[k]}"></i>${islName(k)}</span>`).join('')) +
      cmps.map((c, k) => c.t === 'd' ? `<span><i style="background:transparent;border:2px solid ${cmpCol(k)};border-radius:50%"></i>${D.names[c.i]}</span>` : '').join('');
  }


  // ---------- time slider ----------
  function timeMin() { return ctx.st.y0 + 2; }
  function timeUI(fit, n) {
    const sl = $('cv-year'); if (!sl) return;
    const st = ctx.st, y = tYear == null ? st.y1 : tYear;
    sl.min = timeMin(); sl.max = st.y1; sl.value = y;
    $('cv-yearlab').textContent = `${st.y0} → ${y}`;
    $('cv-time-cap').textContent = T(`Growth from ${st.y0} to ${y}, per year. White line: beta ${fmt(fit.beta, 4)} (${n} districts).${y < st.y1 ? ` At the end of the period beta is ${fmt(scope.beta, 4)}.` : ''} Early years move more because the period is short.`,
      `Pertumbuhan dari ${st.y0} sampai ${y}, per tahun. Garis putih: beta ${fmt(fit.beta, 4)} (${n} kabupaten).${y < st.y1 ? ` Di akhir periode beta ${fmt(scope.beta, 4)}.` : ''} Tahun-tahun awal bergerak lebih liar karena periodenya pendek.`);
    $('cv-play').innerHTML = playT ? T('❚❚ Pause', '❚❚ Jeda') : T('▶ Play', '▶ Putar');
  }
  function stopPlay() { if (playT) { clearInterval(playT); playT = null; } }
  function play() {
    if (playT) { stopPlay(); scatter(); return; }
    const st = ctx.st; if (tYear == null || tYear >= st.y1) tYear = timeMin();
    playT = setInterval(() => { if (tYear >= ctx.st.y1) { stopPlay(); tYear = null; scatter(); return; } tYear++; scatter(); }, 900);
    scatter();
  }

  // ---------- rolling beta ----------
  function rollRun() {
    const st = ctx.st, L = 5, out = [];
    for (let a = st.y0; a + L <= D.years[D.years.length - 1]; a++) {
      const r = stats(scope.idx, { ...st, y0: a, y1: a + L, span: st.two ? L - 1 : L });
      if (isFinite(r.beta)) out.push({ a, b: a + L, beta: r.beta, lo: r.lo, hi: r.hi });
    }
    return out;
  }
  function rollDraw() {
    const el = $('cv-roll'); if (!el) return;
    const R = ROLL; if (!R || R.length < 2) { el.innerHTML = ''; $('cv-roll-cap').textContent = T('Too few years or districts for moving windows.', 'Tahun atau kabupaten terlalu sedikit untuk jendela bergulir.'); return; }
    const W = 520, H = 210, l = 56, r = 24, t = 14, bt = 34;
    const v = R.flatMap(o => [o.lo, o.hi, 0]), mn = Math.min(...v), mx = Math.max(...v), pd = (mx - mn) * .1;
    const X = k => l + (W - l - r) * (R.length === 1 ? .5 : k / (R.length - 1)), Y = x => t + (H - t - bt) * (mx + pd - x) / (mx - mn + 2 * pd);
    let s = '';
    for (let k = 0; k <= 3; k++) { const val = mn - pd + (mx - mn + 2 * pd) * k / 3; s += `<line x1="${l}" x2="${W - r}" y1="${Y(val)}" y2="${Y(val)}" class="cv-grid"/><text x="${l - 6}" y="${Y(val) + 4}" text-anchor="end" class="cv-ax">${fmt(val, 3)}</text>`; }
    s += `<line x1="${l}" x2="${W - r}" y1="${Y(0)}" y2="${Y(0)}" stroke="#7d93a2" stroke-dasharray="3 4"/>`;
    s += `<polygon points="${R.map((o, k) => `${X(k)},${Y(o.hi)}`).join(' ')} ${R.map((o, k) => `${X(k)},${Y(o.lo)}`).reverse().join(' ')}" fill="rgba(244,162,89,.18)"/>`;
    s += `<polyline fill="none" stroke="#f4a259" stroke-width="2.2" points="${R.map((o, k) => `${X(k)},${Y(o.beta)}`).join(' ')}"/>`;
    R.forEach((o, k) => { s += `<circle cx="${X(k)}" cy="${Y(o.beta)}" r="3.2" fill="#f4a259"><title>${o.a}–${o.b}: beta ${fmt(o.beta, 4)} (95% ${fmt(o.lo, 4)} … ${fmt(o.hi, 4)})</title></circle>`; if (k % Math.max(1, Math.ceil(R.length / 8)) === 0) s += `<text x="${X(k)}" y="${H - 12}" text-anchor="middle" class="cv-ax">’${String(o.a).slice(2)}–${String(o.b).slice(2)}</text>`; });
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="rolling beta">${s}</svg><div class="cv-legend"><span><i style="background:#f4a259"></i>beta</span><span><i style="background:rgba(244,162,89,.35)"></i>${T('95% interval', 'interval 95%')}</span></div>`;
    $('cv-roll-cap').textContent = rollText();
  }
  function rollText() {
    const R = ROLL; if (!R || R.length < 2) return '';
    const lo = R.reduce((a, b) => b.beta < a.beta ? b : a), hi = R.reduce((a, b) => b.beta > a.beta ? b : a), k = R.filter(o => o.hi < 0).length;
    const f = R[0], z = R[R.length - 1];
    return T(`Catching up was fastest in ${lo.a}–${lo.b} (beta ${fmt(lo.beta, 4)}) and slowest in ${hi.a}–${hi.b} (${fmt(hi.beta, 4)}). ${k} of ${R.length} five-year windows have a 95% interval below zero. First window ${f.a}–${f.b}: ${fmt(f.beta, 4)}; last window ${z.a}–${z.b}: ${fmt(z.beta, 4)}.`,
      `Pengejaran paling cepat pada ${lo.a}–${lo.b} (beta ${fmt(lo.beta, 4)}) dan paling lambat pada ${hi.a}–${hi.b} (${fmt(hi.beta, 4)}). ${k} dari ${R.length} jendela lima tahun punya interval 95% di bawah nol. Jendela pertama ${f.a}–${f.b}: ${fmt(f.beta, 4)}; jendela terakhir ${z.a}–${z.b}: ${fmt(z.beta, 4)}.`);
  }

  // ---------- quartile transitions ----------
  function transRun() {
    const c = ctx, q = (arr, v) => v <= arr[0] ? 0 : v <= arr[1] ? 1 : v <= arr[2] ? 2 : 3;
    const cut = a => { const s2 = a.slice().sort((x, y) => x - y), n = s2.length; return [s2[Math.floor(n * .25)], s2[Math.floor(n * .5)], s2[Math.floor(n * .75)]]; };
    const c0 = cut(c.rows.map(r => r.x)), c1 = cut(c.rows.map(r => r.d1));
    const M = [0, 1, 2, 3].map(() => [0, 0, 0, 0]), who = new Map();
    scope.rows.forEach(r => { const a = q(c0, r.x), b = q(c1, r.d1); M[a][b]++; who.set(r.i, [a, b]); });
    return { M, who, n: scope.rows.length };
  }
  const QN = k => [T('Q1 dimmest', 'Q1 paling redup'), 'Q2', 'Q3', T('Q4 brightest', 'Q4 paling terang')][k];
  function transDraw() {
    const el = $('cv-trans'); if (!el || !TM) return;
    const { M, who } = TM, me = dist >= 0 ? who.get(dist) : null;
    el.innerHTML = `<tr><th>${T(`${ctx.st.y0} ↓ · ${ctx.st.y1} →`, `${ctx.st.y0} ↓ · ${ctx.st.y1} →`)}</th>${[0, 1, 2, 3].map(k => `<th>${QN(k)}</th>`).join('')}<th>n</th></tr>` +
      M.map((row, a) => { const n = row.reduce((x, y) => x + y, 0); return `<tr><th>${QN(a)}</th>${row.map((v, b) => { const p = n ? v / n : 0; return `<td class="${a === b ? 'cv-diag' : ''}${me && me[0] === a && me[1] === b ? ' cv-me' : ''}" style="background:rgba(95,212,208,${(p * .55).toFixed(2)})">${n ? fmt(p * 100, 0) + '%' : '–'}</td>`; }).join('')}<td class="cv-dim">${n}</td></tr>`; }).join('');
    $('cv-trans-cap').textContent = transText();
  }
  function transText() {
    if (!TM || !TM.n) return '';
    const { M, who } = TM, rs = M.map(r => r.reduce((x, y) => x + y, 0)), stay = k => rs[k] ? M[k][k] / rs[k] : NaN;
    const up1 = rs[0] ? (rs[0] - M[0][0]) / rs[0] : NaN, moved = 1 - M.reduce((s2, r, k) => s2 + r[k], 0) / TM.n;
    let t = T(`${fmt(stay(0) * 100, 0)}% of the districts in the dimmest quarter in ${ctx.st.y0} were still there in ${ctx.st.y1}; ${fmt(up1 * 100, 0)}% climbed at least one quarter. In the brightest quarter ${fmt(stay(3) * 100, 0)}% stayed. Overall ${fmt(moved * 100, 0)}% of districts changed quarter.`,
      `${fmt(stay(0) * 100, 0)}% kabupaten di seperempat paling redup pada ${ctx.st.y0} masih di sana pada ${ctx.st.y1}; ${fmt(up1 * 100, 0)}% naik paling tidak satu kelompok. Di seperempat paling terang, ${fmt(stay(3) * 100, 0)}% bertahan. Secara keseluruhan ${fmt(moved * 100, 0)}% kabupaten berpindah kelompok.`);
    if (dist >= 0 && who.has(dist)) { const [a, b] = who.get(dist); t += ' ' + (a === b ? T(`${D.names[dist]} stayed in ${QN(a)}.`, `${D.names[dist]} tetap di ${QN(a)}.`) : T(`${D.names[dist]} moved from ${QN(a)} to ${QN(b)}.`, `${D.names[dist]} pindah dari ${QN(a)} ke ${QN(b)}.`)); }
    return t;
  }

  // ---------- map zoom ----------
  function bbFit(test) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    D.names.forEach((n, i) => { if (test(i)) { a = Math.min(a, BB[i][0]); b = Math.min(b, BB[i][1]); c = Math.max(c, BB[i][2]); d = Math.max(d, BB[i][3]); } });
    if (a > c) return `0 0 ${D.W} ${D.H}`;
    let w = c - a, h = d - b; const pad = Math.max(w, h) * 0.12 + 6;
    a -= pad; b -= pad; w += 2 * pad; h += 2 * pad;
    const ar = D.W / D.H; if (w / h < ar) { const nw = h * ar; a -= (nw - w) / 2; w = nw; } else { const nh = w / ar; b -= (nh - h) / 2; h = nh; }
    return `${a.toFixed(1)} ${b.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
  }
  function zoomTarget() {
    if (zoomK === 'all') return null;
    if (zoomK && zoomK !== 'prov') return { isl: zoomK };
    const pv = provF || (dist >= 0 && (zoomK === 'prov' || innerWidth < 700) ? D.prov[dist] : null);
    return pv ? { prov: pv } : null;
  }
  function zoomUI() {
    const z = zoomTarget(), pv = provF || (dist >= 0 ? D.prov[dist] : null);
    const chips = [['all', 'Indonesia', !z]].concat(pv ? [['prov', pv, !!(z && z.prov)]] : []).concat(ISL.filter(k => sel.has(k)).map(k => [k, islName(k), !!(z && z.isl === k)]));
    root.querySelectorAll('.cv-zoom').forEach(el => el.innerHTML = `<span class="cv-dim">${T('Zoom:', 'Perbesar:')}</span>` + chips.map(([k, lab, on]) => `<button type="button" class="cv-chip${on ? ' on' : ''}" data-zoom="${k}">${lab}</button>`).join(''));
  }

  // ---------- maps ----------
  function parseBB() {
    BB = D.paths.map(p => {
      const n = p.match(/-?\d+(\.\d+)?/g).map(Number); let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
      for (let j = 0; j + 1 < n.length; j += 2) { a = Math.min(a, n[j]); c = Math.max(c, n[j]); b = Math.min(b, n[j + 1]); d = Math.max(d, n[j + 1]); }
      return [a, b, c, d];
    });
  }
  function viewBox() {
    const z = zoomTarget();
    return !z ? `0 0 ${D.W} ${D.H}` : z.isl ? bbFit(i => D.island[i] === z.isl) : bbFit(i => D.prov[i] === z.prov);
  }

  function lisaLabels(L) {
    return L.bi ? { HH: T('More heat, neighbours brightening', 'Panas naik, tetangga makin terang'), LL: T('Less heat, neighbours dimming', 'Panas turun, tetangga meredup'), HL: T('More heat, neighbours not brightening', 'Panas naik, tetangga tidak ikut terang'), LH: T('Less heat, neighbours brightening', 'Panas turun, tetangga makin terang'), ns: T('Not significant', 'Tidak signifikan'), none: T('No industrial heat (not tested)', 'Tanpa panas industri (tidak diuji)') }
      : L.mode === 'level' ? { HH: T('Bright among bright', 'Terang di antara yang terang'), LL: T('Dim among dim', 'Redup di antara yang redup'), HL: T('Bright among dim', 'Terang di antara yang redup'), LH: T('Dim among bright', 'Redup di antara yang terang'), ns: T('Not significant', 'Tidak signifikan') }
        : { HH: T('Fast among fast (hot spot)', 'Cepat di antara yang cepat (hot spot)'), LL: T('Slow among slow (cold spot)', 'Lambat di antara yang lambat (cold spot)'), HL: T('Fast among slow', 'Cepat di antara yang lambat'), LH: T('Slow among fast', 'Lambat di antara yang cepat'), ns: T('Not significant', 'Tidak signifikan') };
  }
  function cutTxt(L) { return L.pmode === 'fdr' ? (L.cut > 0 ? `FDR 5%: p ≤ ${fmt(L.cut, 4)}` : T('FDR 5%: nothing passes', 'FDR 5%: tidak ada yang lolos')) : `p < ${fmt(L.cut, 2)}`; }
  function drawMap(el, legEl, L) {
    const land = dist >= 0 ? (D.adj[dist] || []) : [], bySea = dist >= 0 && !land.length;
    const nb = new Set(land.length ? land : bySea ? (D.sea[dist] || []).map(a => a[0]) : []);
    let back = '', front = '';
    D.paths.forEach((p, i) => {
      const o = L.by.get(i), on = i === dist, isNb = nb.has(i), out = provF && D.prov[i] !== provF;
      const fill = o ? LISA_COL[o.q] : '#0d1f2f';
      const dim = out;
      const path = `<path d="${p}" fill="${fill}" fill-opacity="${dim ? .38 : 1}" stroke="${on ? '#fff' : isNb ? '#5fd4d0' : '#07131f'}" stroke-width="${on ? 1.8 : isNb ? 1.1 : .3}"${isNb && bySea ? ' stroke-dasharray="3 2"' : ''} vector-effect="non-scaling-stroke" data-i="${i}"></path>`;
      if (on || isNb) front += path; else back += path;
    });
    let over = '';
    const base = viewBox(), bw = +base.split(' ')[2], rr = Math.max(bw / 1000 * 9, 2.2);
    // highlight: dark halo + bright outline, plus a ring at the centre so small districts are easy to find
    // highlight: thin dark halo + clean bright outline; a ring marks the spot when the district is small on screen
    const hl = (i, col) => { const [cx, cy] = D.cent[i]; return `<path d="${D.paths[i]}" fill="none" stroke="#04101b" stroke-width="4.2" stroke-linejoin="round" vector-effect="non-scaling-stroke" pointer-events="none"/>` +
      `<path d="${D.paths[i]}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke" pointer-events="none"/>` +
      `<circle class="cv-ring" data-i="${i}" cx="${cx}" cy="${cy}" r="${rr}" fill="none" stroke="${col}" stroke-width="1.6" vector-effect="non-scaling-stroke" pointer-events="none"/>`; };
    if (provF) D.paths.forEach((p, i) => { if (D.prov[i] === provF) over += `<path d="${p}" fill="none" stroke="${SEL_COL}" stroke-width="1.4" vector-effect="non-scaling-stroke" pointer-events="none"/>`; });
    if (dist >= 0) cmps.forEach((c, k) => { if (c.t === 'p') D.paths.forEach((p, i) => { if (D.prov[i] === c.p && i !== dist) over += `<path d="${p}" fill="none" stroke="${cmpCol(k)}" stroke-width="1.4" vector-effect="non-scaling-stroke" pointer-events="none"/>`; }); });
    cmps.forEach((c, k) => { if (c.t === 'd') over += hl(c.i, cmpCol(k)); });
    if (dist >= 0) over += hl(dist, SEL_COL); if (el._base !== base) { el._base = base; el._vb = null; }
    el.innerHTML = `<svg viewBox="${el._vb ? el._vb.join(' ') : base}" role="img">${back}${front}${over}</svg>` +
      `<div class="cv-pz"><button type="button" data-pz="in" aria-label="Zoom in">+</button><button type="button" data-pz="out" aria-label="Zoom out">−</button><button type="button" data-pz="reset" title="${T('Reset view', 'Kembalikan tampilan')}">⟲</button></div>`;
    ringSize(el);
    const cnt = { HH: 0, LL: 0, HL: 0, LH: 0, ns: 0 }; if (L.bi) cnt.none = 0; L.list.forEach(o => cnt[o.q]++);
    const lab = lisaLabels(L);
    legEl.innerHTML = Object.keys(cnt).map(q => `<span><i style="background:${LISA_COL[q]}"></i>${lab[q]} (${cnt[q]})</span>`).join('') + `<span>· ${cutTxt(L)}</span>` +
      (dist >= 0 ? (bySea ? `<span><i style="background:transparent;border:1.5px dashed #5fd4d0"></i>${T(`${D.names[dist]} has no land border: nearest districts across the sea`, `${D.names[dist]} tidak berbatasan darat: kabupaten terdekat lewat laut`)}</span>`
        : `<span><i style="background:transparent;border:1.5px solid #5fd4d0"></i>${T(`bordering ${D.names[dist]}`, `berbatasan langsung dengan ${D.names[dist]}`)} (${land.length})</span>`) : '') +
      (dist >= 0 ? `<span><i style="background:transparent;border:2px solid ${SEL_COL}"></i>${D.names[dist]}</span>` : provF ? `<span><i style="background:transparent;border:2px solid ${SEL_COL}"></i>${provF}</span>` : '') +
      (dist >= 0 ? cmps.map((c, k) => `<span><i style="background:transparent;border:2px solid ${cmpCol(k)}"></i>${c.t === 'd' ? D.names[c.i] : c.p}</span>`).join('') : '');
  }

  // ring around a selected district: constant size on screen, hidden once the district itself is big enough to see
  function ringSize(el) {
    const svg = el.querySelector('svg'); if (!svg) return;
    const vb = (el._vb || el._base.split(' ').map(Number)), w = vb[2];
    svg.querySelectorAll('.cv-ring').forEach(c => { const i = +c.dataset.i, bb = PBB[i] || (PBB[i] = pathBox(D.paths[i]));
      c.setAttribute('r', w / 1000 * 9); c.style.display = Math.max(bb[2] - bb[0], bb[3] - bb[1]) > w * 0.035 ? 'none' : ''; });
  }
  const PBB = [];
  function pathBox(d) { const n = d.match(/-?\d+(\.\d+)?/g).map(Number); let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (let k = 0; k + 1 < n.length; k += 2) { a = Math.min(a, n[k]); c = Math.max(c, n[k]); b = Math.min(b, n[k + 1]); e = Math.max(e, n[k + 1]); } return [a, b, c, e]; }

  // ---------- pan and zoom for the step maps (drag, wheel after a first click, pinch, + / − buttons) ----------
  function panZoom(el) {
    const svg = () => el.querySelector('svg');
    const cur = () => el._vb || el._base.split(' ').map(Number);
    const set = vb => { const b = el._base.split(' ').map(Number), minW = b[2] / 40;
      let [x, y, w, h] = vb; if (w > b[2]) { const k = b[2] / w; w *= k; h *= k; } if (w < minW) { const k = minW / w; w *= k; h *= k; }
      x = Math.min(Math.max(x, b[0] - w * 0.5), b[0] + b[2] - w * 0.5); y = Math.min(Math.max(y, b[1] - h * 0.5), b[1] + b[3] - h * 0.5);
      el._vb = [x, y, w, h]; svg().setAttribute('viewBox', el._vb.join(' ')); ringSize(el); };
    const toSvg = (cx, cy) => { const r = svg().getBoundingClientRect(), [x, y, w, h] = cur(), s = Math.max(w / r.width, h / r.height);
      return [x + (cx - r.left - (r.width - w / s) / 2) * s, y + (cy - r.top - (r.height - h / s) / 2) * s, s]; };
    const zoomAt = (f, cx, cy) => { const [x, y, w, h] = cur(); const [px, py] = cx == null ? [x + w / 2, y + h / 2] : toSvg(cx, cy); set([px - (px - x) / f, py - (py - y) / f, w / f, h / f]); };
    el.addEventListener('click', e => { const b = e.target.closest('[data-pz]'); if (!b) { el._wheel = true; el.classList.add('pz-on'); return; } e.stopPropagation();
      b.dataset.pz === 'in' ? zoomAt(1.6) : b.dataset.pz === 'out' ? zoomAt(1 / 1.6) : (el._vb = null, svg().setAttribute('viewBox', el._base), ringSize(el)); }, true);
    el.addEventListener('wheel', e => { if (!el._wheel) return; e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.25 : 0.8, e.clientX, e.clientY); }, { passive: false });
    const pts = new Map(); let start = null, moved = false;
    el.addEventListener('pointerdown', e => { if (e.target.closest('[data-pz]')) return; pts.set(e.pointerId, [e.clientX, e.clientY]); moved = false;
      start = { vb: cur(), p: [...pts.values()].map(v => v.slice()) }; });
    el.addEventListener('pointermove', e => { if (!pts.has(e.pointerId) || !start) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
      const p = [...pts.values()], [x, y, w, h] = start.vb, r = svg().getBoundingClientRect(), s = Math.max(w / r.width, h / r.height);
      if (p.length === 1 && start.p.length === 1) { const dx = p[0][0] - start.p[0][0], dy = p[0][1] - start.p[0][1];
        if (!moved && Math.hypot(dx, dy) < 6) return; if (!moved) { moved = true; try { el.setPointerCapture(e.pointerId); } catch (x) { } } set([x - dx * s, y - dy * s, w, h]); }
      else if (p.length === 2 && start.p.length === 2) { moved = true; const d0 = Math.hypot(start.p[0][0] - start.p[1][0], start.p[0][1] - start.p[1][1]), d1 = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]);
        el._vb = start.vb.slice(); zoomAt(d1 / d0, (p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2); }
      if (moved) e.preventDefault(); });
    const end = e => { pts.delete(e.pointerId); if (pts.size) start = { vb: cur(), p: [...pts.values()].map(v => v.slice()) }; else start = null; };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  }

  // ---------- districts that share a border with the selected one ----------
  function nbTable() {
    const box = $('cv-nbtab'); if (!box) return;
    if (dist < 0) { box.innerHTML = ''; return; }
    const land = D.adj[dist] || [], sea = land.length ? [] : (D.sea[dist] || []);
    const ids = land.length ? land : sea.map(a => a[0]), km = new Map(sea);
    const g = new Map(ctx.rows.map(r => [r.i, r.g])), g0 = g.get(dist), nm = D.names[dist];
    const rows = ids.map(i => ({ i, g: g.get(i) })).sort((a, b) => (b.g ?? -9) - (a.g ?? -9));
    const yr = x => x === undefined ? '–' : pct(Math.exp(x) - 1, 1);
    const known = rows.filter(r => r.g !== undefined), faster = g0 === undefined ? 0 : known.filter(r => r.g < g0).length;
    const head = land.length
      ? T(`${nm} shares a border with ${land.length} district${land.length > 1 ? 's' : ''}.`, `${nm} berbatasan langsung dengan ${land.length} kabupaten/kota.`)
      : T(`${nm} has no land border with another district. Shown instead: the three nearest districts across the sea.`, `${nm} tidak berbatasan darat dengan kabupaten lain. Yang ditampilkan: tiga kabupaten terdekat lewat laut.`);
    const sum = g0 === undefined || !known.length ? '' : ' ' + T(`It grew faster than ${faster} of ${known.length} (${yr(g0)} a year).`, `Ia tumbuh lebih cepat dari ${faster} dari ${known.length} di antaranya (${yr(g0)} per tahun).`);
    box.innerHTML = `<p class="cv-note">${head}${sum}</p><table class="cv-table cv-nbt"><thead><tr><th>${T('District', 'Kabupaten/kota')}</th><th>${T('Province', 'Provinsi')}</th>${sea.length ? `<th>${T('Distance', 'Jarak')}</th>` : ''}<th>${T('Light growth a year', 'Pertumbuhan cahaya per tahun')}</th><th>${T('vs', 'vs')} ${nm}</th></tr></thead><tbody>` +
      `<tr class="cv-nbself"><td><b>${nm}</b></td><td>${D.prov[dist]}</td>${sea.length ? '<td></td>' : ''}<td>${yr(g0)}</td><td></td></tr>` +
      rows.map(r => `<tr data-i="${r.i}"><td>${D.names[r.i]}</td><td>${D.prov[r.i]}</td>${sea.length ? `<td>±${km.get(r.i)} km</td>` : ''}<td>${yr(r.g)}</td><td>${r.g === undefined || g0 === undefined ? '–' : (r.g > g0 ? '+' : '') + fmt((Math.exp(r.g) - Math.exp(g0)) * 100, 1) + T(' pts', ' poin')}</td></tr>`).join('') +
      `</tbody></table>` + (rows.some(r => r.g === undefined) ? `<p class="cv-note">${T('– : not in the current island selection, or no light in the start or end year.', '– : tidak termasuk pilihan pulau saat ini, atau tidak ada cahaya di tahun awal atau akhir.')}</p>` : '');
  }

  function table() {
    const rows = scope.rows, n = rows.length; if (!n) return;
    const top = scope.ranked.slice(0, 8), bot = scope.ranked.slice(-8).reverse();
    const pctlOf = new Map(rows.slice().sort((p, q) => p.x - q.x).map((q, k) => [q.i, Math.round(100 * k / Math.max(n - 1, 1))]));
    const gMax = Math.max(...scope.ranked.map(q => Math.abs(q.g)), 1e-9);
    const bar = q => `<span class="cv-wbar"><i style="width:${(100 * Math.min(Math.abs(q.g) / gMax, 1)).toFixed(0)}%;background:${q.g >= 0 ? ISL_COL[D.island[q.i]] : '#7d93a2'}"></i></span>`;
    const cls = q => q.i === dist ? ' class="on"' : cmpDistCol(q.i) ? ` class="cmp" style="--cc:${cmpDistCol(q.i)}"` : '';
    const row = q => `<tr data-i="${q.i}"${cls(q)}><td>${D.names[q.i]}<small>${provF ? islName(D.island[q.i]) : D.prov[q.i]}</small></td><td class="cv-dim">${T('pctl', 'pstl')} ${pctlOf.get(q.i)}</td><td>${bar(q)}${pct(Math.exp(q.g) - 1, 1)}</td><td>×${fmt(q.mult, q.mult < 1 ? 2 : 1)}</td></tr>`;
    const head = `<tr><th>${T('District', 'Kabupaten/kota')}</th><th title="${T('starting brightness, percentile', 'terang awal, persentil')}">${T('Start', 'Awal')}</th><th>${T('A year', 'Per tahun')}</th><th>${T('Total', 'Total')}</th></tr>`;
    $('cv-top').innerHTML = head + top.map(row).join('');
    $('cv-bot').innerHTML = head + bot.map(row).join('');
    // four kinds of district: start dim/bright x growth fast/slow, split at the medians
    const mx = median(rows.map(q => q.x)), mg = median(rows.map(q => q.g));
    const groups = [
      ['cu', q => q.x < mx && q.g > mg, T('Catching up', 'Mengejar'), T('started dim, grew fast', 'awalnya redup, tumbuh cepat'), '#8bd16a', (p, q) => q.g - p.g],
      ['ld', q => q.x >= mx && q.g > mg, T('Pulling ahead', 'Makin melaju'), T('started bright, grew fast', 'awalnya terang, tumbuh cepat'), '#f4a259', (p, q) => q.g - p.g],
      ['lb', q => q.x < mx && q.g <= mg, T('Left behind', 'Tertinggal'), T('started dim, grew slowly', 'awalnya redup, tumbuh lambat'), '#ff7a6b', (p, q) => p.g - q.g],
      ['sl', q => q.x >= mx && q.g <= mg, T('Slowing down', 'Melambat'), T('started bright, grew slowly', 'awalnya terang, tumbuh lambat'), '#9cc9ea', (p, q) => p.g - q.g]];
    const where = dist >= 0 ? groups.find(g => { const q = rows.find(z => z.i === dist); return q && g[1](q); }) : null;
    $('cv-quad').innerHTML = groups.map(([k, f, name, sub, col, srt]) => { const m = rows.filter(f).sort(srt), sh = Math.round(100 * m.length / n);
      return `<div class="cv-qd${where && where[0] === k ? ' on' : ''}" style="--qc:${col}"><b>${name}</b><span class="cv-q-sub">${sub}</span><span class="cv-q-n">${m.length} <small>${T('districts', 'kabupaten')} · ${sh}%</small></span>` +
        `<span class="cv-q-ex">${m.slice(0, 5).map(q => `<button type="button" class="cv-q-i${q.i === dist ? ' is-on' : cmpDistCol(q.i) ? ' is-cmp' : ''}" style="--cc:${cmpDistCol(q.i) || 'transparent'}" data-i="${q.i}">${D.names[q.i]}</button>`).join('')}</span>` +
        (where && where[0] === k ? `<span class="cv-q-me">${T(`${D.names[dist]} is here`, `${D.names[dist]} ada di sini`)}</span>` : '') + `</div>`; }).join('');
    // strip: every district sorted by growth; selected and comparator marked
    const srt = rows.slice().sort((p, q) => q.g - p.g), W = 900, H = 120, mid = 62, gA = (() => { const v = srt.map(q => Math.abs(q.g)).sort((p, q) => p - q); return Math.max(v[Math.floor(v.length * .95)] || 0, 1e-9); })(), bw = W / srt.length;
    let s = `<line x1="0" x2="${W}" y1="${mid}" y2="${mid}" stroke="#7d93a2" stroke-width=".6"/>`;
    srt.forEach((q, k) => { const h = Math.max(1, 52 * Math.min(Math.abs(q.g) / gA, 1.12)), on = q.i === dist, icc = cmpDistCol(q.i), ic = !!icc;
      s += `<rect data-i="${q.i}" x="${(k * bw).toFixed(2)}" y="${(q.g >= 0 ? mid - h : mid).toFixed(1)}" width="${Math.max(bw - .3, .6).toFixed(2)}" height="${h.toFixed(1)}" fill="${on ? '#fff' : ic ? icc : ISL_COL[D.island[q.i]]}" opacity="${on || ic ? 1 : dist >= 0 ? .45 : .8}"><title>${D.names[q.i]} · ${pct(Math.exp(q.g) - 1, 1)}/${T('yr', 'thn')} · #${k + 1}</title></rect>`; });
    const mark = (i, col) => { const k = srt.findIndex(q => q.i === i); if (k < 0) return ''; const x = (k + .5) * bw, right = x > W * .75;
      return `<line x1="${x}" x2="${x}" y1="2" y2="${H - 2}" stroke="${col}" stroke-width="1.4" stroke-dasharray="3 2"/><text x="${right ? x - 5 : x + 5}" y="12" text-anchor="${right ? 'end' : 'start'}" class="cv-ax" fill="${col}">${D.names[i]} #${k + 1}</text>`; };
    if (dist >= 0) s += mark(dist, '#fff'); cmps.forEach((c, k) => { if (c.t === 'd') s += mark(c.i, cmpCol(k)); });
    s += `<text x="2" y="${H - 2}" class="cv-ax">${T('fastest', 'tercepat')}</text><text x="${W - 2}" y="${H - 2}" text-anchor="end" class="cv-ax">${T('slowest', 'terlambat')}</text>`;
    $('cv-strip').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="ranking">${s}</svg>`;
    // position of the selected district when it is not in the two lists
    const pos = $('cv-whopos');
    if (dist >= 0) { const k = srt.findIndex(q => q.i === dist), q = srt[k];
      pos.innerHTML = q ? T(`${D.names[dist]} is number ${k + 1} of ${n} by yearly growth (${pct(Math.exp(q.g) - 1, 1)} a year), in the group “${where ? where[2] : '–'}”.`, `${D.names[dist]} berada di urutan ${k + 1} dari ${n} menurut pertumbuhan per tahun (${pct(Math.exp(q.g) - 1, 1)} per tahun), di kelompok “${where ? where[2] : '–'}”.`) : T(`${D.names[dist]} is not in this calculation.`, `${D.names[dist]} tidak ikut dihitung.`);
    } else pos.innerHTML = T('The lists rank by the total multiple; districts that started almost dark are left out of them so a near-zero start does not inflate the multiple. The strip and the four groups include every district.', 'Daftar diurutkan menurut kelipatan total; kabupaten yang awalnya hampir gelap tidak masuk daftar supaya titik awal yang hampir nol tidak membesar-besarkan kelipatannya. Diagram batang dan empat kelompok mencakup semua kabupaten.');
  }


  const pts = x => `${x >= 0 ? '+' : '−'}${fmt(Math.abs(x) * 100, 1)} ${T('pts', 'poin')}`;
  const gp = x => isFinite(x) ? pct(Math.exp(x) - 1) : '–';

  // ---------- compare ----------
  function dm(i) {
    const c = ctx, q = c.rows.find(z => z.i === i); if (!q) return null;
    const rank = c.byGrowth.findIndex(z => z.i === i) + 1, pctl = Math.round(100 * c.rows.filter(z => z.x < q.x).length / c.n);
    const gh = c.alpha + c.beta * q.x, ou = LU.by.get(i);
    return { q, mult: q.b / q.a, rank, pctl, dl: q.g - gh, ou };
  }
  function cmpRender() {
    const wrap = $('cv-cmpwrap'), box = $('cv-cmpbox'); if (!wrap) return;
    wrap.hidden = dist < 0;
    if (dist < 0) cmps = [];
    $('cv-cclear').hidden = !cmps.length;
    const full = cmps.length >= CMP_MAX; $('cv-cq').disabled = full; $('cv-cgo').disabled = full;
    $('cv-cq').placeholder = full ? T(`Up to ${CMP_MAX} comparisons`, `Maksimal ${CMP_MAX} pembanding`) : (cmps.length ? T('Add another district or province…', 'Tambah kabupaten atau provinsi lain…') : 'Batang, Morowali, Jawa Tengah…');
    if (dist < 0 || !cmps.length) { box.innerHTML = ''; return; }
    const c = ctx, A = dm(dist);
    if (!A) { box.innerHTML = `<p class="cv-note">${T('The selected district is not in the current selection.', 'Kabupaten pilihan tidak termasuk pilihan saat ini.')}</p>`; return; }
    const cl = o => o.ou ? ({ HH: 'Hot spot', LL: 'Cold spot', HL: T('Fast, slow nbrs', 'Cepat, tetangga lambat'), LH: T('Slow, fast nbrs', 'Lambat, tetangga cepat'), ns: T('none', 'tidak ada') })[o.ou.q] : '–';
    const mg = median(c.rows.map(z => z.g));
    // one column per comparator; a province is one unit (its districts' light added), so district-only rows show –
    // provinces: rank and starting brightness among all provinces, clusters and heat added up over their districts
    const PV = provList().map(p => { const P = provAgg(p), ids = D.names.map((n, i) => i).filter(i => D.prov[i] === p), ar = ids.reduce((s, i) => s + D.area[i], 0); return { p, g: P.g, x: Math.log(P.a / ar), ids }; }).filter(o => isFinite(o.g) && isFinite(o.x));
    const pvRank = p => PV.slice().sort((x, y) => y.g - x.g).findIndex(o => o.p === p) + 1, pvPct = p => { const o = PV.find(z => z.p === p); return o ? Math.round(100 * PV.filter(z => z.x < o.x).length / Math.max(PV.length - 1, 1)) : NaN; };
    const pvClu = p => { const ids = (PV.find(o => o.p === p) || { ids: [] }).ids, n = q => ids.filter(i => { const o = LU.by.get(i); return o && o.q === q; }).length, hh = n('HH'), ll = n('LL');
      return hh + ll ? [hh ? `${hh} hot spot` : '', ll ? `${ll} cold spot` : ''].filter(Boolean).join(', ') : T('none', 'tidak ada'); };
    const pvHeat = p => { const ids = (PV.find(o => o.p === p) || { ids: [] }).ids, rs = c.rows.filter(r => ids.includes(r.i)), h0 = rs.reduce((s, r) => s + r.h0, 0), h1 = rs.reduce((s, r) => s + r.h1, 0); return h0 + h1 > 0 ? `${fmt(h0, 0)} → ${fmt(h1, 0)}` : '–'; };
    const cols = cmps.map((cc, k) => { if (cc.t === 'p') { const P = provAgg(cc.p), nd = D.prov.filter(x => x === cc.p).length;
        return { k, cc, name: cc.p, sub: T('province total', 'total provinsi'), g: P.g, mult: P.mult, prov: T(`province · ${nd} districts`, `provinsi · ${nd} kab/kota`),
          P: { rank: T(`${pvRank(cc.p)} / ${PV.length} provinces`, `${pvRank(cc.p)} / ${PV.length} provinsi`), pctl: T(`percentile ${pvPct(cc.p)} of provinces`, `persentil ${pvPct(cc.p)} antar provinsi`), line: '–', clu: pvClu(cc.p), heat: pvHeat(cc.p) } }; }
      const B = dm(cc.i); return B ? { k, cc, name: D.names[cc.i], sub: '', g: B.q.g, mult: B.mult, B, prov: D.prov[cc.i] } : { k, cc, name: D.names[cc.i], sub: T('not in selection', 'di luar pilihan'), g: NaN, mult: NaN, prov: D.prov[cc.i] }; });
    const dOnly = (f, pk) => cols.map(o => o.B ? f(o.B) : o.P && pk ? o.P[pk] : '–');
    const heat = q => q.h0 + q.h1 > 0 ? `${fmt(q.h0, 0)} → ${fmt(q.h1, 0)}` : '–';
    const rows = [
      [T('Province', 'Provinsi'), D.prov[dist], cols.map(o => o.prov), '–'],
      [T('Light growth', 'Pertumbuhan cahaya'), `×${fmt(A.mult, A.mult < 1 ? 2 : 1)}`, cols.map(o => isFinite(o.mult) ? `×${fmt(o.mult, o.mult < 1 ? 2 : 1)}` : '–'), `×${fmt(c.totB / c.totA, 2)} ${T('(total)', '(total)')}`],
      [T('Per year', 'Per tahun'), gp(A.q.g), cols.map(o => gp(o.g)), `${gp(mg)} ${T('(median)', '(median)')}`],
      [T('Growth rank', 'Peringkat pertumbuhan'), `${A.rank} / ${c.n}`, dOnly(B => `${B.rank} / ${c.n}`, 'rank'), '–'],
      [T('Starting brightness', 'Terang awal'), T(`percentile ${A.pctl}`, `persentil ${A.pctl}`), dOnly(B => T(`percentile ${B.pctl}`, `persentil ${B.pctl}`), 'pctl'), T('percentile 50', 'persentil 50')],
      [T('Versus the convergence line', 'Dibanding garis konvergensi'), pts(A.dl), dOnly(B => pts(B.dl), 'line'), '0'],
      [T('Growth cluster', 'Klaster pertumbuhan'), cl(A), dOnly(cl, 'clu'), '–'],
      ...(noInd() ? [] : [[T('Industrial heat', 'Panas industri'), heat(A.q), dOnly(B => heat(B.q), 'heat'), '–']])
    ];
    const head = `<tr><th></th><th><i class="cv-cmpdot" style="border-color:#fff"></i>${D.names[dist]}</th>${cols.map(o => `<th><i class="cv-cmpdot" style="border-color:${cmpCol(o.k)}"></i>${o.name} <button type="button" class="cv-cx" data-cx="${o.k}" title="${T('Remove', 'Hapus')}" aria-label="${T('Remove', 'Hapus')} ${o.name}">×</button>${o.sub ? `<small class="cv-cmp-sub">${o.sub}</small>` : ''}</th>`).join('')}<th>Indonesia</th></tr>`;
    const all = [{ name: D.names[dist], g: A.q.g }, ...cols.filter(o => isFinite(o.g))].sort((x, y) => y.g - x.g);
    const order = all.map((o, r) => `${r + 1}. ${o.name} (${pct(Math.exp(o.g) - 1, 1)})`).join(' · ');
    // small screens: one card per region instead of a wide table
    const card = (name, col, sub, vals, x) => `<div class="cv-ccard" style="--cc:${col}"><b><i class="cv-cmpdot" style="border-color:${col}"></i>${name}${x != null ? ` <button type="button" class="cv-cx" data-cx="${x}" aria-label="${T('Remove', 'Hapus')} ${name}">×</button>` : ''}</b>${sub ? `<small class="cv-cmp-sub">${sub}</small>` : ''}<dl>${rows.map((r, j) => `<dt>${r[0]}</dt><dd>${vals[j]}</dd>`).join('')}</dl></div>`;
    const cards = `<div class="cv-ccards">${card(D.names[dist], '#fff', '', rows.map(r => r[1]))}${cols.map((o, m) => card(o.name, cmpCol(o.k), o.sub, rows.map(r => r[2][m]), o.k)).join('')}${card('Indonesia', '#7d93a2', '', rows.map(r => r[3]))}</div>`;
    box.innerHTML = `<div class="cv-scrollx cv-cmp-wide"><table class="cv-table cv-cmp-table">${head}${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td>${r[2].map(v => `<td>${v}</td>`).join('')}<td class="cv-dim">${r[3]}</td></tr>`).join('')}</table></div>` + cards +
      `<p class="cv-note">${T(`Yearly growth, fastest first: ${order}.`, `Pertumbuhan per tahun, dari yang tercepat: ${order}.`)} ${cmps.some(z => z.t === 'p') ? T('A province is counted as one unit: all its districts\u2019 light added together; its rank and starting brightness are among the provinces, its clusters and heat are counted over its districts, and the convergence line applies to districts only. ', 'Provinsi dihitung sebagai satu kesatuan: cahaya semua kabupatennya dijumlahkan; peringkat dan terang awalnya dibanding provinsi lain, klaster dan panas industrinya dihitung dari kabupaten di dalamnya, dan garis konvergensi hanya berlaku untuk kabupaten. ') : ''}${T(`Each comparison has its own colour on the maps and charts; the chosen district is white. Up to ${CMP_MAX} comparisons.`, `Setiap pembanding punya warna sendiri di peta dan grafik; kabupaten pilihan berwarna putih. Maksimal ${CMP_MAX} pembanding.`)}</p>`;
    const el = document.createElement('div'); el.className = 'cv-chart cv-cmpchart';
    const h = document.createElement('h4'); h.textContent = T(`Total light, ${c.st.y0} = 100 (log scale)`, `Total cahaya, ${c.st.y0} = 100 (skala log)`);
    box.appendChild(h); box.appendChild(el); lineChart(el, cmpSeries(), 'index', true);
  }
  function setCmp(list) {
    cmps = list.slice(0, CMP_MAX);
    try { const u = new URL(location.href); if (cmps.length) u.searchParams.set('c', cmps.map(c => c.t === 'd' ? D.names[c.i] : c.p).join('|')); else u.searchParams.delete('c'); history.replaceState(null, '', u); } catch (e) { }
    render();
  }

  // ---------- export ----------
  function toolMsg(t) { const m = $('cv-toolmsg'); m.textContent = t; clearTimeout(m._t); m._t = setTimeout(() => m.textContent = '', 3500); }
  function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
  const slug = x => x.normalize('NFD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
  function fileBase() { const st = ctx.st; return `konvergensi_${slug(dist >= 0 ? D.names[dist] : scopeName())}_${st.y0}-${st.y1}`; }
  function csv() {
    const st = ctx.st, rows = scope.rows.slice().sort((a, b) => b.g - a.g), rk = new Map(ctx.byGrowth.map((z, k) => [z.i, k + 1]));
    const head = ['district', 'province', 'island', `light_${st.y0}`, `light_${st.y1}`, 'multiple', 'growth_pct_per_year', 'growth_rank_of_' + ctx.n, 'initial_log_density', 'lisa_growth', 'lisa_p', 'lisa_industry', 'heat_start', 'heat_end'];
    const e = v => { v = v == null ? '' : String(v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    const lines = [head.join(',')].concat(rows.map(q => { const o = LU.by.get(q.i), b = LB.by.get(q.i); return [D.names[q.i], D.prov[q.i], D.island[q.i], q.a.toFixed(2), q.b.toFixed(2), (q.b / q.a).toFixed(3), ((Math.exp(q.g) - 1) * 100).toFixed(2), rk.get(q.i), q.x.toFixed(3), o ? o.q : '', o ? o.p.toFixed(4) : '', b ? (b.none ? 'not_tested' : b.q) : '', q.h0, q.h1].map(e).join(','); }));
    download(new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' }), fileBase() + '.csv');
    toolMsg(T(`CSV downloaded: ${rows.length} districts.`, `CSV terunduh: ${rows.length} kabupaten.`));
  }
  function svgPng(svg, legEl, title, name) {
    return new Promise(res => {
      const vb = svg.viewBox.baseVal, Wp = 1600, sc = Wp / vb.width, Hp = Math.round(vb.height * sc);
      const cl = svg.cloneNode(true); cl.querySelectorAll('.cv-hring').forEach(x => x.remove());
      const a = svg.querySelectorAll('*'), b = cl.querySelectorAll('*');
      const props = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-opacity', 'opacity', 'font-size', 'font-family', 'font-weight', 'font-style'];
      a.forEach((el, k) => { if (!b[k]) return; const cs = getComputedStyle(el); props.forEach(pp => b[k].style.setProperty(pp, cs.getPropertyValue(pp))); b[k].classList && b[k].classList.remove('cv-hov'); });
      cl.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); cl.setAttribute('width', Wp); cl.setAttribute('height', Hp);
      const img = new Image();
      img.onload = () => {
        const items = legEl ? [...legEl.querySelectorAll('span')].map(sp => { const i = sp.querySelector('i'), cs = i && getComputedStyle(i); return { col: cs ? (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' ? cs.backgroundColor : cs.borderTopColor) : null, txt: sp.textContent.trim() }; }).filter(x => x.txt) : [];
        const cv = document.createElement('canvas'), g = cv.getContext('2d'), pad = 48, head = 110;
        g.font = '24px Inter, system-ui, sans-serif';
        let lx = pad, rowsN = items.length ? 1 : 0; items.forEach(it => { const w = (it.col ? 30 : 0) + g.measureText(it.txt).width + 34; if (lx + w > Wp + pad) { rowsN++; lx = pad; } lx += w; });
        cv.width = Wp + 2 * pad; cv.height = head + Hp + rowsN * 40 + 90;
        g.fillStyle = '#07131f'; g.fillRect(0, 0, cv.width, cv.height);
        g.fillStyle = '#e8eef2'; g.font = '600 38px Inter, system-ui, sans-serif'; g.fillText(title, pad, 58);
        g.fillStyle = '#8fa3b1'; g.font = '24px Inter, system-ui, sans-serif'; g.fillText($('cv-scope').textContent, pad, 94);
        g.drawImage(img, pad, head, Wp, Hp);
        let x = pad, y = head + Hp + 34; g.font = '24px Inter, system-ui, sans-serif';
        items.forEach(it => { const w = (it.col ? 30 : 0) + g.measureText(it.txt).width + 34; if (x + w > Wp + pad) { x = pad; y += 40; } if (it.col) { g.fillStyle = it.col; g.fillRect(x, y - 18, 20, 20); x += 30; } g.fillStyle = '#c9d4dc'; g.fillText(it.txt, x, y); x += g.measureText(it.txt).width + 34; });
        g.fillStyle = '#6f8494'; g.font = '20px Inter, system-ui, sans-serif';
        g.fillText('Syuhada Bahri · syuhadabahri.github.io/web-app/konvergensi · ' + T('Data: Cheng et al. VIIRS-like night lights; NASA FIRMS', 'Data: cahaya malam VIIRS-like Cheng et al.; NASA FIRMS'), pad, cv.height - 30);
        cv.toBlob(bl => { download(bl, name); res(); }, 'image/png');
      };
      img.onerror = () => { toolMsg(T('Could not make the image.', 'Gambar gagal dibuat.')); res(); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(cl));
    });
  }
  async function png() {
    const p = root.querySelector('.cv-panel:not([hidden])'), name = p && p.dataset.panel, fb = fileBase();
    const leg = el => el && el.querySelector('.cv-legend');
    const jobs = {
      map: [[$('cv-map'), $('cv-maplegend'), T('Where light grew: growth clusters', 'Di mana cahaya tumbuh: klaster pertumbuhan')]],
      beta: [[$('cv-scatter'), $('cv-legend'), T('Do dim districts grow faster? (beta convergence)', 'Apakah yang redup tumbuh lebih cepat? (konvergensi beta)')], [$('cv-roll'), leg($('cv-roll')), T('Beta in five-year windows', 'Beta per jendela lima tahun')]],
      gap: [[$('cv-gini'), leg($('cv-gini')), T('Gini of light density', 'Gini kepadatan cahaya')], [$('cv-sigma'), leg($('cv-sigma')), T('Sigma: spread of log light density', 'Sigma: sebaran log kepadatan cahaya')]],
      ind: [[$('cv-map2'), $('cv-maplegend2'), T('Industrial heat and neighbours\u2019 light', 'Panas industri dan cahaya tetangga')]],
      story: [[$('cv-story-chart'), leg($('cv-story-chart')), T('Total light over time', 'Total cahaya dari waktu ke waktu')]]
    }[name];
    if (!jobs) { toolMsg(T('This step is a table: use “Download CSV”.', 'Tahap ini berupa tabel: pakai “Unduh CSV”.')); return; }
    let k = 0;
    for (const [el, lg, ti] of jobs) { const svg = el && el.querySelector('svg'); if (!svg) continue; k++; await svgPng(svg, lg, ti, `${fb}_${name}${jobs.length > 1 ? '-' + k : ''}.png`); }
    toolMsg(k ? T(`${k} image${k > 1 ? 's' : ''} downloaded.`, `${k} gambar terunduh.`) : T('Nothing to export yet.', 'Belum ada gambar.'));
  }

  // ---------- story ----------
  const P = (claim, text) => `<p><b>${claim}</b> ${text}</p>`;
  const perTxt = st => st.two ? `${st.y0}–${st.y0 + 1} → ${st.y1 - 1}–${st.y1}` : `${st.y0} → ${st.y1}`;
  function classText(L, q, who) {
    const m = L.bi ? {
      HH: T(`industrial heat in ${who} rose and its neighbours brightened faster than usual`, `panas industri di ${who} naik dan tetangganya ikut terang lebih cepat dari biasanya`),
      HL: T(`industrial heat in ${who} rose, but its neighbours did not brighten faster than usual`, `panas industri di ${who} naik, tapi tetangganya tidak ikut terang lebih cepat dari biasanya`),
      LH: T(`industrial heat in ${who} fell while its neighbours brightened`, `panas industri di ${who} turun sementara tetangganya makin terang`),
      LL: T(`industrial heat in ${who} fell and its neighbours grew slowly`, `panas industri di ${who} turun dan tetangganya tumbuh lambat`),
      ns: T(`the link between ${who}'s industrial heat and its neighbours' light is not distinguishable from chance`, `hubungan panas industri ${who} dengan cahaya tetangganya tidak bisa dibedakan dari kebetulan`)
    } : {
      HH: T(`${who} and its neighbours all grew fast: a hot spot`, `${who} dan tetangganya sama-sama tumbuh cepat: sebuah hot spot`),
      LL: T(`${who} and its neighbours all grew slowly: a cold spot`, `${who} dan tetangganya sama-sama tumbuh lambat: sebuah cold spot`),
      HL: T(`${who} grew fast while its neighbours grew slowly`, `${who} tumbuh cepat sementara tetangganya lambat`),
      LH: T(`${who} grew slowly although its neighbours grew fast`, `${who} tumbuh lambat padahal tetangganya cepat`),
      ns: T(`${who}'s growth compared with its neighbours is not distinguishable from chance`, `pertumbuhan ${who} dibanding tetangganya tidak bisa dibedakan dari kebetulan`)
    };
    return m[q];
  }
  function cmpSeries() {
    const a = D.years.indexOf(ctx.st.y0), idx = arr => arr.map(v => arr[a] > 0 ? 100 * v / arr[a] : NaN);
    const s = [{ vals: idx(ctx.series), color: '#7d93a2', label: 'Indonesia', w: 2 }];
    if (!cmps.some(c => c.t === 'p' && c.p === D.prov[dist])) s.push({ vals: idx(provSeries(D.prov[dist])), color: '#5fd4d0', label: T(`${D.prov[dist]} (province)`, `${D.prov[dist]} (provinsi)`) });
    s.push({ vals: idx(D[ctx.st.data][dist]), color: SEL_COL, w: 2.6, label: D.names[dist] });
    cmps.forEach((c, k) => s.push({ vals: idx(c.t === 'd' ? D[ctx.st.data][c.i] : provSeries(c.p)), color: cmpCol(k), label: cmpName(c) }));
    return s;
  }
  function provSeries(p) { const S = D[ctx.st.data], ids = D.names.map((n, i) => i).filter(i => D.prov[i] === p); return D.years.map((y, t) => ids.reduce((s, i) => s + S[i][t], 0)); }
  function provAgg(p) {
    const st = ctx.st, ser = provSeries(p), yi = y => D.years.indexOf(y), per = (y, d) => st.two ? (ser[yi(y)] + ser[yi(y + d)]) / 2 : ser[yi(y)];
    const a = per(st.y0, +1), b = per(st.y1, -1); return { ser, a, b, mult: b / a, g: Math.log(b / a) / st.span };
  }
  function chartSeries() {
    const ys = D.years, a = ys.indexOf(ctx.st.y0);
    const idx = arr => arr.map(v => arr[a] > 0 ? 100 * v / arr[a] : NaN);
    const s = [{ vals: idx(ctx.series), color: '#7d93a2', label: scopeName() === provF ? 'Indonesia' : (sel.size === ISL.length ? 'Indonesia' : T('Selected islands', 'Pulau terpilih')), w: 2 }];
    if (provF) s.push({ vals: idx(scope.series), color: '#5fd4d0', label: provF });
    if (dist >= 0) s.push({ vals: idx(D[ctx.st.data][dist]), color: SEL_COL, w: 2.6, label: D.names[dist] });
    if (dist >= 0) cmps.forEach((c, k) => s.push({ vals: idx(c.t === 'd' ? D[ctx.st.data][c.i] : provSeries(c.p)), color: cmpCol(k), label: cmpName(c) }));
    return s;
  }
  function storyNational() {
    const c = ctx, st = c.st, ys = D.years, a = ys.indexOf(st.y0), b = ys.indexOf(st.y1), o = {};
    const pts = -c.beta * Math.log(10) * 100;
    o.beta = c.hi < 0 ? P(T('Dim districts are catching up, slowly.', 'Kabupaten yang redup mengejar, tapi pelan.'),
      T(`Across ${c.n} districts, a district that started 10 times dimmer grew about ${fmt(pts, 1)} percentage points a year faster (beta ${fmt(c.beta, 4)}, 95% interval ${fmt(c.lo, 4)} to ${fmt(c.hi, 4)}). At that pace half of the gap closes in about ${fmt(c.half, 0)} years.`,
        `Di ${c.n} kabupaten, kabupaten yang di awal 10 kali lebih redup tumbuh sekitar ${fmt(pts, 1)} poin persen per tahun lebih cepat (beta ${fmt(c.beta, 4)}, interval 95% ${fmt(c.lo, 4)} sampai ${fmt(c.hi, 4)}). Dengan laju itu, separuh kesenjangan tertutup dalam sekitar ${fmt(c.half, 0)} tahun.`))
      : c.lo > 0 ? P(T('Bright districts are pulling away.', 'Kabupaten yang terang makin menjauh.'), T(`Beta is ${fmt(c.beta, 4)} (95% interval ${fmt(c.lo, 4)} to ${fmt(c.hi, 4)}): districts that started brighter grew faster.`, `Beta ${fmt(c.beta, 4)} (interval 95% ${fmt(c.lo, 4)} sampai ${fmt(c.hi, 4)}): kabupaten yang awalnya lebih terang tumbuh lebih cepat.`))
        : P(T('No clear catching up.', 'Belum terlihat pengejaran yang jelas.'), T(`Beta is ${fmt(c.beta, 4)}, but its 95% interval (${fmt(c.lo, 4)} to ${fmt(c.hi, 4)}) includes zero.`, `Beta ${fmt(c.beta, 4)}, tapi interval 95%-nya (${fmt(c.lo, 4)} sampai ${fmt(c.hi, 4)}) mencakup nol.`));
    const gNar = c.gin[b] < c.gin[a];
    o.gap = P(gNar ? T('The spread is narrowing.', 'Sebarannya menyempit.') : T('The spread is not narrowing.', 'Sebarannya tidak menyempit.'),
      T(`The Gini of light density (per km²) went from ${fmt(c.gin[a])} to ${fmt(c.gin[b])} and the standard deviation of log density from ${fmt(c.sig[a])} to ${fmt(c.sig[b])} (${st.y0} → ${st.y1}).`,
        `Gini kepadatan cahaya (per km²) bergerak dari ${fmt(c.gin[a])} ke ${fmt(c.gin[b])} dan simpangan baku log kepadatan dari ${fmt(c.sig[a])} ke ${fmt(c.sig[b])} (${st.y0} → ${st.y1}).`));
    const hh = LU.list.filter(q => q.q === 'HH'), ll = LU.list.filter(q => q.q === 'LL'), cntP = {};
    hh.forEach(q => cntP[D.prov[q.i]] = (cntP[D.prov[q.i]] || 0) + 1);
    const topP = Object.entries(cntP).sort((x, y) => y[1] - x[1]).slice(0, 3).map(e => `${e[0]} (${e[1]})`);
    o.map = P(LU.pI < 0.05 ? T('Growth clusters in space.', 'Pertumbuhan mengelompok di ruang.') : T('Growth shows no clear spatial clustering.', 'Pertumbuhan tidak jelas mengelompok.'),
      T(`Moran's I is ${fmt(LU.I, 2)} (p ${LU.pI < 0.001 ? '< 0.001' : '= ' + fmt(LU.pI, 3)}). ${hh.length} districts are hot spots and ${ll.length} are cold spots at ${cutTxt(LU)}${topP.length ? '; hot spots are most common in ' + names(topP) : ''}.`,
        `Moran's I ${fmt(LU.I, 2)} (p ${LU.pI < 0.001 ? '< 0,001' : '= ' + fmt(LU.pI, 3)}). ${hh.length} kabupaten menjadi hot spot dan ${ll.length} menjadi cold spot pada ${cutTxt(LU)}${topP.length ? '; hot spot paling banyak di ' + names(topP) : ''}.`));
    const bHH = LB.list.filter(q => q.q === 'HH').map(q => D.names[q.i]), bHL = LB.list.filter(q => q.q === 'HL').map(q => D.names[q.i]);
    o.ind = P(T('Industry lights up its surroundings in some places, not others.', 'Industri menerangi sekitarnya di sebagian tempat, tidak di tempat lain.'),
      T(`Of ${LB.m} districts with industrial heat, ${bHH.length ? names(bHH) + ' added heat while their neighbours brightened' : 'none added heat with brightening neighbours'}; ${bHL.length ? names(bHL) + ' added heat without their neighbours following' : 'none added heat without their neighbours following'} (${cutTxt(LB)}).`,
        `Dari ${LB.m} kabupaten dengan panas industri, ${bHH.length ? names(bHH) + ' panasnya naik dan tetangganya ikut terang' : 'tidak ada yang panasnya naik dengan tetangga ikut terang'}; ${bHL.length ? names(bHL) + ' panasnya naik tanpa diikuti tetangganya' : 'tidak ada yang panasnya naik tanpa diikuti tetangganya'} (${cutTxt(LB)}).`));
    const f = c.ranked.slice(0, 3).map(q => `${D.names[q.i]} ×${fmt(q.mult, 1)}`), sl = c.ranked.slice(-3).reverse().map(q => `${D.names[q.i]} ×${fmt(q.mult, q.mult < 1 ? 2 : 1)}`);
    const qmx = median(c.rows.map(q => q.x)), qmg = median(c.rows.map(q => q.g)), nCU = c.rows.filter(q => q.x < qmx && q.g > qmg).length, nLB = c.rows.filter(q => q.x < qmx && q.g <= qmg).length;
    const quadP = P(T('Among the dim half:', 'Dari separuh yang redup:'), T(`${nCU} districts are catching up (growing faster than the middle district) and ${nLB} are being left behind.`, `${nCU} kabupaten sedang mengejar (tumbuh lebih cepat dari kabupaten tengah) dan ${nLB} tertinggal.`));
    o.who = P(T('Fastest and slowest.', 'Tercepat dan terlambat.'), T(`Total light grew ×${fmt(c.totB / c.totA, 2)}. Fastest: ${names(f)}. Slowest: ${names(sl)}.`, `Total cahaya naik ×${fmt(c.totB / c.totA, 2)}. Tercepat: ${names(f)}. Terlambat: ${names(sl)}.`)) + quadP;
    o.synth = T(`${scopeName()}'s ${c.n} districts ${c.hi < 0 ? `are converging slowly (half of the gap closes in about ${fmt(c.half, 0)} years)` : c.lo > 0 ? 'are diverging' : 'show no clear convergence'}, inequality in light ${gNar ? 'is falling' : 'is not falling'} (Gini ${fmt(c.gin[a])} → ${fmt(c.gin[b])}), ${noInd() ? 'and ' : ''}growth ${LU.pI < 0.05 ? 'clusters in space' : 'does not clearly cluster'}${noInd() ? '' : `, and industry lifts its neighbours in ${bHH.length} of ${LB.m} industrial districts`}.`,
      `${c.n} kabupaten di ${scopeName()} ${c.hi < 0 ? `mengalami konvergensi yang pelan (separuh kesenjangan tertutup dalam sekitar ${fmt(c.half, 0)} tahun)` : c.lo > 0 ? 'mengalami divergensi' : 'belum menunjukkan konvergensi yang jelas'}, ketimpangan cahaya ${gNar ? 'menurun' : 'tidak menurun'} (Gini ${fmt(c.gin[a])} → ${fmt(c.gin[b])}), ${noInd() ? 'dan ' : ''}pertumbuhan ${LU.pI < 0.05 ? 'mengelompok di ruang' : 'tidak jelas mengelompok'}${noInd() ? '' : `, dan industri ikut menerangi tetangganya di ${bHH.length} dari ${LB.m} kabupaten industri`}.`);
    o.title = `${scopeName()} · ${perTxt(st)}`;
    return o;
  }
  function storyProvince() {
    const p = scope, c = ctx, st = c.st, ys = D.years, a = ys.indexOf(st.y0), b = ys.indexOf(st.y1), o = {};
    const mP = p.totB / p.totA, mN = c.totB / c.totA;
    const sh0 = c.totA > 0 ? p.rows.reduce((s, r) => s + (c.rows.find(q => q.i === r.i) ? r.a : 0), 0) / c.totA : NaN;
    const sh1 = c.totB > 0 ? p.rows.reduce((s, r) => s + (c.rows.find(q => q.i === r.i) ? r.b : 0), 0) / c.totB : NaN;
    const over = P(mP > mN ? T(`${provF} brightened faster than the country.`, `${provF} menjadi terang lebih cepat dari rata-rata nasional.`) : T(`${provF} brightened more slowly than the country.`, `${provF} menjadi terang lebih lambat dari rata-rata nasional.`),
      T(`Its total light grew ×${fmt(mP, 2)} against ×${fmt(mN, 2)} for ${sel.size === ISL.length ? 'Indonesia' : 'the selected islands'}, so its share of the light went from ${fmt(sh0 * 100, 1)}% to ${fmt(sh1 * 100, 1)}%.`,
        `Total cahayanya naik ×${fmt(mP, 2)}, dibanding ×${fmt(mN, 2)} untuk ${sel.size === ISL.length ? 'Indonesia' : 'pulau terpilih'}, sehingga porsinya dari seluruh cahaya bergeser dari ${fmt(sh0 * 100, 1)}% ke ${fmt(sh1 * 100, 1)}%.`));
    let convS;
    if (p.n >= 8 && isFinite(p.beta)) {
      const pts = -p.beta * Math.log(10) * 100;
      convS = p.hi < 0 ? 'c' : p.lo > 0 ? 'd' : 'u';
      o.beta = P(p.hi < 0 ? T(`Inside ${provF}, dim districts are catching up.`, `Di dalam ${provF}, kabupaten yang redup mengejar.`) : p.lo > 0 ? T(`Inside ${provF}, bright districts are pulling away.`, `Di dalam ${provF}, kabupaten yang terang makin menjauh.`) : T(`Inside ${provF}, catching up is not clear.`, `Di dalam ${provF}, pengejaran belum jelas.`),
        T(`Across its ${p.n} districts beta is ${fmt(p.beta, 4)} (95% interval ${fmt(p.lo, 4)} to ${fmt(p.hi, 4)}), against ${fmt(c.beta, 4)} nationally${p.hi < 0 ? `: a district 10 times dimmer grew about ${fmt(pts, 1)} points a year faster, and half of the gap closes in about ${fmt(p.half, 0)} years` : ''}. ${p.n < 20 ? `With only ${p.n} districts this estimate is less stable than the national one.` : ''}`,
          `Di ${p.n} kabupatennya beta ${fmt(p.beta, 4)} (interval 95% ${fmt(p.lo, 4)} sampai ${fmt(p.hi, 4)}), dibanding ${fmt(c.beta, 4)} secara nasional${p.hi < 0 ? `: kabupaten yang 10 kali lebih redup tumbuh sekitar ${fmt(pts, 1)} poin per tahun lebih cepat, dan separuh kesenjangan tertutup dalam sekitar ${fmt(p.half, 0)} tahun` : ''}. ${p.n < 20 ? `Dengan hanya ${p.n} kabupaten, angka ini kurang stabil dibanding angka nasional.` : ''}`));
    } else {
      convS = 'few';
      o.beta = P(T('Too few districts for a convergence regression.', 'Kabupaten terlalu sedikit untuk regresi konvergensi.'), T(`${provF} has ${p.n} districts with light at both ends, so beta would be unstable. Use tab 3 (the spread) instead.`, `${provF} punya ${p.n} kabupaten yang bercahaya di kedua ujung, jadi beta tidak stabil. Pakai tab 3 (sebaran) sebagai gantinya.`));
    }
    const gNar = p.gin[b] < p.gin[a];
    o.gap = P(gNar ? T('Districts inside the province are becoming more alike.', 'Kabupaten di dalam provinsi makin mirip.') : T('Districts inside the province are not becoming more alike.', 'Kabupaten di dalam provinsi tidak makin mirip.'),
      T(`Gini ${fmt(p.gin[a])} → ${fmt(p.gin[b])} (national ${fmt(c.gin[a])} → ${fmt(c.gin[b])}); sigma ${fmt(p.sig[a])} → ${fmt(p.sig[b])} (national ${fmt(c.sig[a])} → ${fmt(c.sig[b])}).`, `Gini ${fmt(p.gin[a])} → ${fmt(p.gin[b])} (nasional ${fmt(c.gin[a])} → ${fmt(c.gin[b])}); sigma ${fmt(p.sig[a])} → ${fmt(p.sig[b])} (nasional ${fmt(c.sig[a])} → ${fmt(c.sig[b])}).`));
    const inP = LU.list.filter(q => D.prov[q.i] === provF), grp = q => inP.filter(z => z.q === q).map(z => D.names[z.i]);
    const nClu = inP.filter(z => z.q !== 'ns').length;
    const parts = [['HH', T('hot spots', 'hot spot')], ['HL', T('fast among slow neighbours', 'cepat di antara tetangga yang lambat')], ['LH', T('slow among fast neighbours', 'lambat di antara tetangga yang cepat')], ['LL', T('cold spots', 'cold spot')]]
      .map(([q, l]) => grp(q).length ? `${l}: ${names(grp(q))}` : null).filter(Boolean);
    o.map = P(nClu ? T(`${nClu} of its districts form significant clusters.`, `${nClu} kabupatennya membentuk klaster signifikan.`) : T('None of its districts forms a significant cluster.', 'Tidak ada kabupatennya yang membentuk klaster signifikan.'),
      parts.length ? parts.join('; ') + ` (${cutTxt(LU)}).` : T(`Growth here does not differ from its neighbours more than chance would produce (${cutTxt(LU)}).`, `Pertumbuhan di sini tidak berbeda dari tetangganya lebih dari yang bisa dihasilkan kebetulan (${cutTxt(LU)}).`));
    const heat = p.rows.filter(r => r.h0 + r.h1 > 0).sort((x, y) => (y.h1 - y.h0) - (x.h1 - x.h0));
    const indHH = heat.filter(r => { const q = LB.by.get(r.i); return q && q.q === 'HH'; }).length;
    if (heat.length) {
      const desc = heat.slice(0, 4).map(r => { const q = LB.by.get(r.i); return `${D.names[r.i]} (${fmt(r.h0, 0)} → ${fmt(r.h1, 0)}${q && q.q !== 'ns' && q.q !== 'none' ? ', ' + lisaLabels(LB)[q.q].toLowerCase() : ''})`; });
      o.ind = P(T(`${heat.length} of its districts have industrial heat.`, `${heat.length} kabupatennya punya panas industri.`), T(`Detections a year, start → end: ${names(desc)}.`, `Deteksi per tahun, awal → akhir: ${names(desc)}.`));
    } else o.ind = P(T('No industrial heat.', 'Tanpa panas industri.'), T('Satellites detected no smelters, flares or other steady industrial heat here in either period, so light growth here is not driven by large plants.', 'Satelit tidak mendeteksi smelter, flare, atau sumber panas industri tetap di sini pada kedua periode, jadi pertumbuhan cahaya di sini tidak digerakkan pabrik besar.'));
    const f = p.ranked.slice(0, 3).map(q => `${D.names[q.i]} ×${fmt(q.mult, 1)}`), sl = p.ranked.slice(-3).reverse().map(q => `${D.names[q.i]} ×${fmt(q.mult, q.mult < 1 ? 2 : 1)}`);
    o.who = over + P(T('Fastest and slowest in the province.', 'Tercepat dan terlambat di provinsi ini.'), T(`Fastest: ${names(f)}. Slowest: ${names(sl)}.`, `Tercepat: ${names(f)}. Terlambat: ${names(sl)}.`));
    const cw = { c: T('dim districts are catching up', 'kabupaten yang redup mengejar'), d: T('bright districts are pulling away', 'kabupaten yang terang makin menjauh'), u: T('catching up is not clear', 'pengejaran belum jelas'), few: T('there are too few districts to test catching up', 'kabupatennya terlalu sedikit untuk menguji pengejaran') }[convS];
    o.synth = T(`${provF} brightened ×${fmt(mP, 2)} against ×${fmt(mN, 2)} nationally. Inside the province ${cw}, and its districts are ${gNar ? 'becoming more alike' : 'not becoming more alike'}. ${nClu} of its ${p.n} districts sit in significant clusters${noInd() ? '' : `, and ${heat.length ? `${heat.length} have industrial heat (${indHH} with brightening neighbours)` : 'none has industrial heat'}`}.`,
      `${provF} menjadi terang ×${fmt(mP, 2)}, dibanding ×${fmt(mN, 2)} secara nasional. Di dalam provinsi, ${cw}, dan kabupatennya ${gNar ? 'makin mirip' : 'tidak makin mirip'}. ${nClu} dari ${p.n} kabupatennya berada dalam klaster signifikan${noInd() ? '' : `, dan ${heat.length ? `${heat.length} punya panas industri (${indHH} dengan tetangga yang ikut terang)` : 'tidak ada yang punya panas industri'}`}.`);
    o.title = `${provF} · ${perTxt(st)}`;
    return o;
  }
  function storyDistrict() {
    const c = ctx, st = c.st, i = dist, nm = D.names[i], o = {};
    const r = c.rows.find(q => q.i === i);
    o.title = `${nm}, ${D.prov[i]}`;
    if (!r) {
      const why = c.dropped.includes(i) ? T('it had no measurable light at the start or end of the period', 'cahayanya nol di awal atau akhir periode') : T('it is not in the current selection (check the islands or the nickel option)', 'kabupaten ini tidak termasuk pilihan saat ini (periksa pulau atau opsi nikel)');
      const m = `<p>${T(`${nm} is not part of the calculation because ${why}.`, `${nm} tidak ikut dihitung karena ${why}.`)}</p>`;
      o.map = o.beta = o.gap = o.ind = o.who = m; o.synth = T(`${nm} could not be analysed.`, `${nm} tidak bisa dianalisis.`);
      return o;
    }
    const mult = r.b / r.a, byG = c.byGrowth, rank = byG.findIndex(q => q.i === i) + 1;
    const pr = c.rows.filter(q => D.prov[q.i] === D.prov[i]).sort((x, y) => y.g - x.g), prk = pr.findIndex(q => q.i === i) + 1;
    o.who = P(T(`Light ${mult >= 1 ? 'grew' : 'fell'} ×${fmt(mult, mult < 1 ? 2 : 1)}`, `Cahayanya ${mult >= 1 ? 'naik' : 'turun'} ×${fmt(mult, mult < 1 ? 2 : 1)}`),
      T(`(${pct(Math.exp(r.g) - 1)} a year, ${perTxt(st)}). That ranks ${rank} of ${c.n} districts and ${prk} of ${pr.length} in ${D.prov[i]}.`,
        `(${pct(Math.exp(r.g) - 1)} per tahun, ${perTxt(st)}). Itu peringkat ${rank} dari ${c.n} kabupaten dan ${prk} dari ${pr.length} di ${D.prov[i]}.`));
    const m0 = median(c.rows.map(q => q.x)), m1 = median(c.rows.map(q => q.d1));
    const g0 = r.x - m0, g1 = r.d1 - m1, below = g0 < 0;
    const pctl = Math.round(100 * c.rows.filter(q => q.x < r.x).length / c.n);
    const closing = Math.abs(g1) < Math.abs(g0), crossUp = g0 < 0 && g1 > 0, crossDown = g0 > 0 && g1 < 0;
    let tail = '';
    if (below && g1 < 0 && closing) { const rate = (Math.abs(g0) - Math.abs(g1)) / st.span; tail = T(` If that pace held, it would reach the median in about ${fmt(Math.abs(g1) / rate, 0)} years.`, ` Kalau lajunya bertahan, kabupaten ini mencapai median dalam sekitar ${fmt(Math.abs(g1) / rate, 0)} tahun.`); }
    const posS = crossUp ? T('overtook the typical district', 'menyalip kabupaten tipikal') : crossDown ? T('fell below the typical district', 'tergelincir di bawah kabupaten tipikal') : closing ? (below ? T('is closing the gap with the typical district', 'sedang menutup jarak dengan kabupaten tipikal') : T('is losing some of its lead over the typical district', 'kehilangan sebagian keunggulannya atas kabupaten tipikal')) : (below ? T('is falling further behind the typical district', 'makin tertinggal dari kabupaten tipikal') : T('is pulling further ahead of the typical district', 'makin jauh di depan kabupaten tipikal'));
    o.gap = P(T(`It ${posS}.`, `Ia ${posS}.`),
      T(`Its light per km² was ${ratioTxt(Math.exp(g0))} of the median district at the start (percentile ${pctl}) and ${ratioTxt(Math.exp(g1))} at the end.${tail}`,
        `Cahaya per km²-nya ${ratioTxt(Math.exp(g0))} dari kabupaten median di awal (persentil ${pctl}) dan ${ratioTxt(Math.exp(g1))} di akhir.${tail}`));
    let dlt = 0;
    if (isFinite(c.beta)) {
      const gh = c.alpha + c.beta * r.x; dlt = (r.g - gh) * 100;
      o.beta = P(Math.abs(dlt) < 1 ? T('It grew about as fast as its starting level predicts.', 'Pertumbuhannya kira-kira sesuai perkiraan dari tingkat awalnya.') : dlt > 0 ? T('It grew faster than its starting level predicts.', 'Ia tumbuh lebih cepat dari perkiraan tingkat awalnya.') : T('It grew more slowly than its starting level predicts.', 'Ia tumbuh lebih lambat dari perkiraan tingkat awalnya.'),
        T(`The national convergence line expects ${fmt(gh * 100, 1)}% a year (log) for a district that started where ${nm} did; it grew ${fmt(r.g * 100, 1)}%, ${fmt(Math.abs(dlt), 1)} points ${dlt >= 0 ? 'above' : 'below'} the line. Its dot is highlighted in the chart.`,
          `Garis konvergensi nasional memperkirakan ${fmt(gh * 100, 1)}% per tahun (log) untuk kabupaten yang mulai di titik yang sama dengan ${nm}; ${nm} tumbuh ${fmt(r.g * 100, 1)}%, ${fmt(Math.abs(dlt), 1)} poin ${dlt >= 0 ? 'di atas' : 'di bawah'} garis. Titiknya disorot di grafik.`));
    }
    const ou = LU.by.get(i), nb = (LU.nb.get(i) || []).map(j => { const q = c.rows.find(z => z.i === j); return `${D.names[j]} (${q ? pct(Math.exp(q.g) - 1, 0) : '–'})`; });
    if (ou) o.map = P(ou.q === 'ns' ? T('No significant cluster.', 'Bukan bagian klaster signifikan.') : lisaLabels(LU)[ou.q] + '.', T(`${classText(LU, ou.q, nm)} (p = ${fmt(ou.p, 4)}; threshold ${cutTxt(LU)}). The cluster compares it with its ${LU.k} nearest districts by distance, which need not all share a border: ${all(nb)}, with their yearly growth.`, `${classText(LU, ou.q, nm)} (p = ${fmt(ou.p, 4)}; ambang ${cutTxt(LU)}). Klaster ini membandingkannya dengan ${LU.k} kabupaten terdekat menurut jarak, yang tidak selalu berbatasan langsung: ${all(nb)}, beserta pertumbuhan tahunannya.`).replace(/^./, ch => ch.toUpperCase()));
    const ob = LB.by.get(i), hasHeat = r.h0 + r.h1 > 0;
    if (hasHeat) o.ind = P(T('Industrial heat.', 'Panas industri.'), T(`${r.h0 < 0.5 ? `At the start (${c.st.y0}) satellites saw no industrial heat source here (0 detections); by the end (${c.st.y1}) they recorded about ${fmt(r.h1, 0)} detections a year, so large plants such as smelters appeared during this period.` : `Industrial heat detections went from about ${fmt(r.h0, 0)} a year at the start (${c.st.y0}) to ${fmt(r.h1, 0)} at the end (${c.st.y1}): ${r.h1 > r.h0 ? 'more' : 'less'} industrial activity.`} ${ob && !ob.none ? 'On this map, ' + classText(LB, ob.q, nm) + ` (p = ${fmt(ob.p, 4)}).` : ''}`,
      `${r.h0 < 0.5 ? `Di awal periode (${c.st.y0}) satelit belum melihat sumber panas industri di sini (0 deteksi). Di akhir periode (${c.st.y1}) tercatat sekitar ${fmt(r.h1, 0)} deteksi per tahun, artinya pabrik besar seperti smelter baru muncul selama periode ini.` : `Deteksi panas industri berubah dari sekitar ${fmt(r.h0, 0)} per tahun di awal (${c.st.y0}) menjadi ${fmt(r.h1, 0)} di akhir (${c.st.y1}): aktivitas industrinya ${r.h1 > r.h0 ? 'bertambah' : 'berkurang'}.`} ${ob && !ob.none ? 'Di peta ini, ' + classText(LB, ob.q, nm) + ` (p = ${fmt(ob.p, 4)}).` : ''}`));
    else o.ind = P(T('No industrial heat.', 'Tanpa panas industri.'), T('No smelters, flares or other steady industrial heat were detected here, so its light growth is not driven by a single large plant.', 'Tidak ada smelter, flare, atau sumber panas industri tetap yang terdeteksi, jadi pertumbuhan cahayanya tidak digerakkan oleh satu pabrik besar.'));
    const notes = [];
    if (D.nickel.includes(nm)) notes.push(T('it hosts a nickel-processing estate, whose furnaces are very bright', 'di sini ada kawasan pengolahan nikel yang tungkunya sangat terang'));
    const q25 = c.rows.map(q => q.a).sort((x, y) => x - y)[Math.floor(c.n * .25)];
    if (r.a <= q25) notes.push(T('its starting light was in the dimmest quarter, so the multiple can look large', 'cahaya awalnya termasuk seperempat paling redup, jadi kelipatannya bisa tampak besar'));
    o.extra = notes.length ? P(T('Read with care:', 'Perlu hati-hati:'), names(notes) + '.') : '';
    const clu = ou && ou.q !== 'ns' ? lisaLabels(LU)[ou.q].toLowerCase() : T('not part of a significant cluster', 'bukan bagian klaster signifikan');
    o.synth = T(`${nm}'s light ${mult >= 1 ? 'grew' : 'fell'} ×${fmt(mult, mult < 1 ? 2 : 1)} (rank ${rank} of ${c.n}), ${Math.abs(dlt) < 1 ? 'about as fast as' : dlt > 0 ? 'faster than' : 'slower than'} its starting level predicts. It ${posS}${noInd() ? ' and' : ','} it is ${clu}${noInd() ? '' : `, and ${hasHeat ? `its industrial heat went from ${fmt(r.h0, 0)} to ${fmt(r.h1, 0)} detections a year` : 'it has no industrial heat'}`}.`,
      `Cahaya ${nm} ${mult >= 1 ? 'naik' : 'turun'} ×${fmt(mult, mult < 1 ? 2 : 1)} (peringkat ${rank} dari ${c.n}), ${Math.abs(dlt) < 1 ? 'kira-kira sesuai' : dlt > 0 ? 'lebih cepat dari' : 'lebih lambat dari'} perkiraan tingkat awalnya. Ia ${posS}${noInd() ? ' dan' : ','} ${clu}${noInd() ? '' : `, dan ${hasHeat ? `panas industrinya bergerak dari ${fmt(r.h0, 0)} ke ${fmt(r.h1, 0)} deteksi per tahun` : 'tidak punya panas industri'}`}.`);
    return o;
  }

  // ---------- conclusion: one plain-language summary (not a copy of the step findings) ----------
  function summary() {
    const c = ctx, st = c.st, ys = D.years, a = ys.indexOf(st.y0), b = ys.indexOf(st.y1), per = `${st.y0}–${st.y1}`;
    const P2 = (en, id) => `<p>${T(en, id)}</p>`, N = x => fmt(x, x < 1 ? 2 : 1), out = [];
    const isLong = noInd(), whole = sel.size === ISL.length ? 'Indonesia' : T('the selected islands', 'pulau terpilih');
    const yrs = Math.round(st.span);
    const conv = c.hi < 0 ? 'c' : c.lo > 0 ? 'd' : 'u';
    const quart = rows => { const s = rows.slice().sort((x, y) => x.x - y.x), k = Math.max(1, Math.floor(s.length / 4)); return [median(s.slice(0, k).map(r => r.g)), median(s.slice(-k).map(r => r.g))]; };
    const hh = LU.list.filter(q => q.q === 'HH'), ll = LU.list.filter(q => q.q === 'LL');
    const topProv = list => { const m = {}; list.forEach(q => m[D.prov[q.i]] = (m[D.prov[q.i]] || 0) + 1); return Object.entries(m).sort((x, y) => y[1] - x[1]).slice(0, 2).map(e => e[0]); };
    const srcLine = isLong ? P2(`This uses the long series: until 2011 the light comes from the older DMSP satellites, converted to look like VIIRS, so the early years are less precise than the recent ones.`, `Ini memakai seri panjang: sampai 2011 cahayanya dari satelit DMSP yang lebih tua dan diubah agar mirip VIIRS, jadi tahun-tahun awal kurang presisi dibanding tahun terakhir.`) : '';
    if (dist < 0 && !provF) {
      const [qLo, qHi] = quart(c.rows), gNar = c.gin[b] < c.gin[a];
      out.push(P2(`Between ${st.y0} and ${st.y1}, the night lights of ${whole} grew ×${N(c.totB / c.totA)}. The dimmest quarter of districts grew about ${pct(Math.exp(qLo) - 1, 1)} a year, the brightest quarter about ${pct(Math.exp(qHi) - 1, 1)} a year.`,
        `Antara ${st.y0} dan ${st.y1}, cahaya malam ${whole} bertambah ×${N(c.totB / c.totA)}. Seperempat kabupaten paling redup tumbuh sekitar ${pct(Math.exp(qLo) - 1, 1)} per tahun, seperempat paling terang sekitar ${pct(Math.exp(qHi) - 1, 1)} per tahun.`));
      out.push(conv === 'c' ? P2(`So the dim districts are catching up, but slowly: at this pace it would take about ${fmt(c.half, 0)} years to close half of the gap. Light is also ${gNar ? 'more evenly shared than before' : 'not more evenly shared than before'} (inequality ${fmt(c.gin[a])} → ${fmt(c.gin[b])}, where 0 means equal).`,
        `Artinya kabupaten yang redup memang mengejar, tapi pelan: dengan laju ini perlu sekitar ${fmt(c.half, 0)} tahun untuk menutup separuh kesenjangan. Cahaya juga ${gNar ? 'makin merata dibanding dulu' : 'tidak makin merata dibanding dulu'} (ketimpangan ${fmt(c.gin[a])} → ${fmt(c.gin[b])}, 0 berarti merata).`)
        : conv === 'd' ? P2(`So the bright districts are pulling further ahead, and the gap is widening (inequality ${fmt(c.gin[a])} → ${fmt(c.gin[b])}).`, `Artinya kabupaten yang terang makin menjauh, dan kesenjangannya melebar (ketimpangan ${fmt(c.gin[a])} → ${fmt(c.gin[b])}).`)
        : P2(`There is no clear sign that the dim districts are catching up in this period (inequality ${fmt(c.gin[a])} → ${fmt(c.gin[b])}).`, `Belum ada tanda jelas bahwa kabupaten yang redup mengejar dalam periode ini (ketimpangan ${fmt(c.gin[a])} → ${fmt(c.gin[b])}).`));
      const hp = topProv(hh), cp = topProv(ll);
      out.push(LU.pI < 0.05 ? P2(`Growth is not spread evenly. Fast-growing districts tend to sit next to each other${hp.length ? `, most of all in ${names(hp)}` : ''}, and slow ones cluster too${cp.length ? `, for example in ${names(cp)}` : ''}.`,
        `Pertumbuhannya tidak merata. Kabupaten yang tumbuh cepat cenderung bertetangga${hp.length ? `, paling banyak di ${names(hp)}` : ''}, dan yang lambat juga bergerombol${cp.length ? `, misalnya di ${names(cp)}` : ''}.`)
        : P2(`Fast and slow districts are scattered rather than grouped.`, `Kabupaten yang cepat dan lambat tersebar, tidak bergerombol.`));
      const f = c.ranked.slice(0, 3).map(q => D.names[q.i]);
      if (!isLong) { const bHH = LB.list.filter(q => q.q === 'HH').map(q => D.names[q.i]);
        out.push(P2(`The very fastest growth (${names(f)}) is largely industrial: smelters and plants are extremely bright. ${bHH.length ? `In ${names(bHH.slice(0, 4))}, industry grew and the neighbouring districts brightened with it.` : 'Industry did not clearly brighten the neighbouring districts.'}`,
          `Pertumbuhan paling cepat (${names(f)}) sebagian besar karena industri: smelter dan pabrik sangat terang. ${bHH.length ? `Di ${names(bHH.slice(0, 4))}, industri tumbuh dan kabupaten tetangganya ikut terang.` : 'Industri tidak jelas ikut menerangi kabupaten tetangganya.'}`)); }
      else out.push(P2(`The fastest growers over these ${st.y1 - st.y0} years were ${names(f)}.`, `Yang tumbuh paling cepat selama ${st.y1 - st.y0} tahun ini adalah ${names(f)}.`));
      out.push(P2(conv === 'c' ? `In short: Indonesia's lights are slowly becoming more even, but through a few growing clusters rather than everyone rising together, so the gap will last for decades at today's pace.` : `In short: the lights are not becoming more even in this period; growth is concentrated in a few places.`,
        conv === 'c' ? `Singkatnya: cahaya Indonesia pelan-pelan makin merata, tapi lewat beberapa kantong pertumbuhan, bukan karena semua daerah naik bersama, sehingga dengan laju sekarang kesenjangannya masih akan bertahan puluhan tahun.` : `Singkatnya: cahaya tidak makin merata dalam periode ini; pertumbuhan terpusat di beberapa tempat.`));
    } else if (dist < 0) {
      const p = scope, mP = p.totB / p.totA, mN = c.totB / c.totA, gNar = p.gin[b] < p.gin[a];
      out.push(P2(`Between ${st.y0} and ${st.y1}, the night lights of ${provF} grew ×${N(mP)}, ${mP > mN ? 'faster' : 'slower'} than ${whole} (×${N(mN)}).`, `Antara ${st.y0} dan ${st.y1}, cahaya malam ${provF} bertambah ×${N(mP)}, ${mP > mN ? 'lebih cepat' : 'lebih lambat'} dari ${whole} (×${N(mN)}).`));
      const pc = p.n >= 8 && isFinite(p.beta) ? (p.hi < 0 ? 'c' : p.lo > 0 ? 'd' : 'u') : 'few';
      out.push(P2(({ c: `Inside the province, the dim districts are catching up with the bright ones`, d: `Inside the province, the bright districts are pulling further ahead`, u: `Inside the province, there is no clear catching up`, few: `The province has too few districts to say whether the dim ones are catching up` })[pc] + `, and its districts are ${gNar ? 'becoming more alike' : 'not becoming more alike'}.`,
        ({ c: `Di dalam provinsi, kabupaten yang redup mengejar yang terang`, d: `Di dalam provinsi, kabupaten yang terang makin menjauh`, u: `Di dalam provinsi, belum terlihat pengejaran yang jelas`, few: `Kabupaten di provinsi ini terlalu sedikit untuk menilai apakah yang redup mengejar` })[pc] + `, dan kabupatennya ${gNar ? 'makin mirip' : 'tidak makin mirip'}.`));
      const f = p.ranked.slice(0, 2).map(q => D.names[q.i]), sl = p.ranked.slice(-2).reverse().map(q => D.names[q.i]);
      out.push(P2(`${names(f)} grew fastest, ${names(sl)} slowest.`, `${names(f)} tumbuh paling cepat, ${names(sl)} paling lambat.`));
      if (!isLong) { const heat = p.rows.filter(r => r.h0 + r.h1 > 0).length; out.push(P2(heat ? `${heat} of its districts have heavy industry visible from space, which explains part of the bright growth.` : `No heavy industry is visible from space here, so the growth comes from towns, roads and homes.`, heat ? `${heat} kabupatennya punya industri berat yang terlihat dari angkasa, dan itu menjelaskan sebagian pertumbuhan terangnya.` : `Tidak ada industri berat yang terlihat dari angkasa di sini, jadi pertumbuhannya datang dari kota, jalan, dan rumah.`)); }
    } else {
      const i = dist, nm = D.names[i], r = c.rows.find(q => q.i === i);
      if (!r) return P2(`${nm} could not be analysed for this period: it had no measurable light at the start or end, or it is outside the current selection.`, `${nm} tidak bisa dianalisis untuk periode ini: cahayanya nol di awal atau akhir, atau di luar pilihan saat ini.`);
      const mult = r.b / r.a, rank = c.byGrowth.findIndex(z => z.i === i) + 1, gh = c.alpha + c.beta * r.x, dl = r.g - gh;
      const pr = provAgg(D.prov[i]), pctl = Math.round(100 * c.rows.filter(q => q.x < r.x).length / c.n);
      out.push(P2(`Between ${st.y0} and ${st.y1}, the night lights of ${nm} grew ×${N(mult)}, against ×${N(c.totB / c.totA)} for ${whole} and ×${N(pr.mult)} for ${D.prov[i]}. That puts it ${rank} of ${c.n} districts by growth.`,
        `Antara ${st.y0} dan ${st.y1}, cahaya malam ${nm} bertambah ×${N(mult)}, dibanding ×${N(c.totB / c.totA)} untuk ${whole} dan ×${N(pr.mult)} untuk ${D.prov[i]}. Itu menempatkannya di urutan ${rank} dari ${c.n} kabupaten menurut pertumbuhan.`));
      out.push(P2(`It started ${pctl < 34 ? 'among the dimmer districts' : pctl > 66 ? 'among the brighter districts' : 'in the middle'} and grew ${Math.abs(dl) < 0.01 ? 'about as fast as' : dl > 0 ? 'faster than' : 'more slowly than'} a district with its starting level usually does${pctl < 34 ? (dl >= 0 ? ', so it is catching up' : ', so it is falling further behind') : ''}.`,
        `Ia mulai ${pctl < 34 ? 'di antara kabupaten yang lebih redup' : pctl > 66 ? 'di antara kabupaten yang lebih terang' : 'di tengah-tengah'} dan tumbuh ${Math.abs(dl) < 0.01 ? 'kira-kira secepat' : dl > 0 ? 'lebih cepat dari' : 'lebih lambat dari'} kabupaten lain dengan tingkat awal yang sama${pctl < 34 ? (dl >= 0 ? ', jadi ia sedang mengejar' : ', jadi ia makin tertinggal') : ''}.`));
      const ou = LU.by.get(i), q = ou ? ou.q : 'ns';
      out.push(P2(({ HH: `It is part of a growing area: its neighbours grew fast too.`, LL: `It sits in a slow area: its neighbours also grew slowly.`, HL: `It grew fast while its neighbours grew slowly, so it stands out in its area.`, LH: `It grew slowly while its neighbours grew fast.`, ns: `Its growth is not clearly different from its neighbours'.` })[q],
        ({ HH: `Ia bagian dari kawasan yang sedang tumbuh: tetangganya juga tumbuh cepat.`, LL: `Ia berada di kawasan yang lambat: tetangganya juga tumbuh pelan.`, HL: `Ia tumbuh cepat sementara tetangganya lambat, jadi ia menonjol di kawasannya.`, LH: `Ia tumbuh lambat sementara tetangganya cepat.`, ns: `Pertumbuhannya tidak jelas berbeda dari tetangganya.` })[q]));
      if (!isLong) out.push(P2(r.h0 + r.h1 > 0 ? `Heavy industry is visible here from space (${fmt(r.h0, 0)} → ${fmt(r.h1, 0)} heat detections a year), so part of its light comes from plants, not only from towns.` : `No heavy industry is visible here, so its light growth comes from towns, roads and homes.`,
        r.h0 + r.h1 > 0 ? `Industri berat terlihat di sini dari angkasa (${fmt(r.h0, 0)} → ${fmt(r.h1, 0)} deteksi panas per tahun), jadi sebagian cahayanya datang dari pabrik, bukan hanya dari kota.` : `Tidak ada industri berat yang terlihat di sini, jadi pertumbuhan cahayanya datang dari kota, jalan, dan rumah.`));
      if (cmps.length) {
        const L2 = cmps.map(cc => { const B = cc.t === 'd' ? c.rows.find(z => z.i === cc.i) : null; return { n: cc.t === 'd' ? D.names[cc.i] : T(`${cc.p} as a whole`, `${cc.p} secara keseluruhan`), g: B ? B.g : cc.t === 'p' ? provAgg(cc.p).g : NaN }; }).filter(z => isFinite(z.g));
        const slower = L2.filter(z => z.g < r.g), faster = L2.filter(z => z.g >= r.g), li = a => names(a.map(z => `${z.n} (${pct(Math.exp(z.g) - 1, 1)})`));
        if (L2.length) out.push(P2(`Against the ${L2.length === 1 ? 'comparison' : L2.length + ' comparisons'} (${nm}: ${pct(Math.exp(r.g) - 1, 1)} a year)${faster.length ? `, ${li(faster)} grew faster` : ''}${slower.length ? `${faster.length ? ' and' : ','} ${li(slower)} grew more slowly` : ''}.`,
          `Dibanding ${L2.length === 1 ? 'pembanding' : L2.length + ' pembanding'} (${nm}: ${pct(Math.exp(r.g) - 1, 1)} per tahun)${faster.length ? `, ${li(faster)} tumbuh lebih cepat` : ''}${slower.length ? `${faster.length ? ' dan' : ','} ${li(slower)} tumbuh lebih lambat` : ''}.`));
      }
      const ahead = mult > c.totB / c.totA;
      out.push(P2(`In short: ${nm} ${ahead ? 'grew faster than the country' : 'grew more slowly than the country'}${pctl < 34 ? (dl >= 0 ? ' and, as a dim district, is closing the gap' : ' and, as a dim district, is not closing the gap') : pctl > 66 ? ', starting from an already bright base' : ''}.`,
        `Singkatnya: ${nm} ${ahead ? 'tumbuh lebih cepat dari rata-rata nasional' : 'tumbuh lebih lambat dari rata-rata nasional'}${pctl < 34 ? (dl >= 0 ? ' dan, sebagai daerah yang redup, sedang menutup kesenjangan' : ' dan, sebagai daerah yang redup, belum menutup kesenjangan') : pctl > 66 ? ', dari titik awal yang sudah terang' : ''}.`));
    }
    return out.join('') + srcLine;
  }
  function story() {
    const o = dist >= 0 ? storyDistrict() : provF ? storyProvince() : storyNational();
    const where = dist >= 0 ? `${D.names[dist]}, ${D.prov[dist]}` : scopeName();
    if (dist < 0) { const rt = rollText(); if (rt) o.beta += P(T('Over time.', 'Dari waktu ke waktu.'), rt); }
    { const tt = transText(); if (tt) o.gap += P(T('Who moved between groups.', 'Siapa berpindah kelompok.'), tt); }
    ['map', 'beta', 'gap', 'ind', 'who'].forEach(k => { const el = $('cv-find-' + k); if (el) el.innerHTML = `<h4>${T('Findings for', 'Temuan untuk')} ${where}</h4>${o[k] || ''}`; });
    $('cv-story-title').textContent = o.title;
    const sec = [['map', T('1 · Where it grew', '1 · Di mana tumbuh')], ['beta', T('2 · Catching up', '2 · Pengejaran')], ['gap', T('3 · The gap', '3 · Kesenjangan')], ['ind', T('4 · Industry', '4 · Industri')], ['who', noInd() ? T('4 · Who', '4 · Siapa') : T('5 · Who', '5 · Siapa')]].filter(s => !(noInd() && s[0] === 'ind'));
    $('cv-story-body').innerHTML = `<div class="cv-summary">${summary()}</div>` + (o.extra || '');
    lineChart($('cv-story-chart'), chartSeries(), 'index', true);
    $('cv-story-cap').textContent = T(`Total light, ${ctx.st.y0} = 100 (log scale)`, `Total cahaya, ${ctx.st.y0} = 100 (skala log)`);
    $('cv-now').textContent = where;
    const bk = $('cv-back'); bk.hidden = !(dist >= 0 || provF); bk.textContent = '× ' + (dist >= 0 && provF ? T(`back to ${provF}`, `kembali ke ${provF}`) : T('back to all of Indonesia', 'kembali ke seluruh Indonesia'));
    const pickTxt = dist >= 0 ? `${D.names[dist]} · ` : provF ? `${provF} · ` : '';
    document.querySelectorAll('.cv-pick').forEach(e => e.innerHTML = pickTxt ? `${pickTxt}<button type="button" class="cv-link" data-go="story">${T('read the conclusion →', 'baca kesimpulannya →')}</button>` : '');
  }

  // ---------- focus controls ----------
  function provList() { return [...new Set(D.prov)].sort((a, b) => a.localeCompare(b)); }
  function fillFocus() {
    const pv = provList();
    $('cv-prov').innerHTML = `<option value="">${T('— All of Indonesia —', '— Seluruh Indonesia —')}</option>` + pv.map(p => `<option${p === provF ? ' selected' : ''}>${p}</option>`).join('');
    $('cv-list').innerHTML = pv.map(p => `<option value="${p} (${T('province', 'provinsi')})">`).join('') +
      D.names.map((n, i) => `<option value="${n} — ${D.prov[i]}">`).join('');
    if ($('cv-dlist') && !$('cv-dlist').options.length) $('cv-dlist').innerHTML = provList().map(p => `<option value="${p} (${T('province', 'provinsi')})">`).join('') + D.names.map((n, i) => `<option value="${n} — ${D.prov[i]}">`).join('');
    $('cv-q').value = dist >= 0 ? `${D.names[dist]} — ${D.prov[dist]}` : provF ? `${provF} (${T('province', 'provinsi')})` : '';
  }
  function resolve(q) {
    q = (q || '').trim(); if (!q) return null;
    const lc = q.toLowerCase().replace(/\s*\((province|provinsi)\)\s*$/, '');
    const m = q.match(/^(.*) — (.*)$/);
    if (m) { const i = D.names.findIndex((n, j) => n === m[1] && D.prov[j] === m[2]); if (i >= 0) return { t: 'd', i }; }
    const pv = provList(), clean = s => s.toLowerCase().replace(/^(kabupaten|kab\.?|provinsi|prov\.?)\s+/, '');
    const pExact = pv.find(p => p.toLowerCase() === lc || clean(p) === clean(lc));
    const dExact = D.names.findIndex(n => n.toLowerCase() === lc || n.toLowerCase() === clean(lc));
    if (/\((province|provinsi)\)\s*$/i.test(q) && pExact) return { t: 'p', p: pExact };
    if (dExact >= 0 && !pExact) return { t: 'd', i: dExact };
    if (pExact) return { t: 'p', p: pExact };
    const pPart = pv.filter(p => p.toLowerCase().includes(clean(lc))), dPart = D.names.map((n, i) => [n, i]).filter(([n]) => n.toLowerCase().includes(clean(lc)));
    if (dPart.length === 1 && !pPart.length) return { t: 'd', i: dPart[0][1] };
    if (pPart.length === 1 && !dPart.length) return { t: 'p', p: pPart[0] };
    if (dPart.length + pPart.length > 0) return { t: 'many', list: [...pPart, ...dPart.map(x => x[0])] };
    return null;
  }
  let fromChart = false;
  function setFocus(f) {
    if (!f) { provF = null; dist = -1; }
    else if (f.t === 'p') { provF = f.p; dist = -1; }
    else if (f.t === 'd') {
      dist = f.i; if (provF && D.prov[f.i] !== provF) provF = null;
      if (!sel.has(D.island[f.i])) { sel.add(D.island[f.i]); islands(); lisaKey = ''; }
      if ($('cv-nickel').checked && D.nickel.includes(D.names[f.i])) { $('cv-nickel').checked = false; lisaKey = ''; }
    }
    if (!f || f.t !== 'd') cmps = []; else cmps = cmps.filter(c => !(c.t === 'd' && c.i === f.i));
    zoomK = '';
    $('cv-qmsg').textContent = '';
    try { const u = new URL(location.href); if (dist >= 0) u.searchParams.set('w', D.names[dist]); else if (provF) u.searchParams.set('w', provF); else u.searchParams.delete('w'); if (!cmps.length) u.searchParams.delete('c'); history.replaceState(null, '', u); } catch (e) { }
    if (!lisaKey) run(); else { scopeUpdate(); render(); }
    if (!fromChart) tab('map', true);
  }
  function onSearch() {
    const r = resolve($('cv-q').value);
    if (!r) { $('cv-qmsg').textContent = T('No province or district by that name.', 'Tidak ada provinsi atau kabupaten dengan nama itu.'); return; }
    if (r.t === 'many') { $('cv-qmsg').textContent = T(`Several matches: ${names(r.list)}. Pick one from the list.`, `Beberapa yang cocok: ${names(r.list)}. Pilih satu dari daftar.`); return; }
    setFocus(r);
  }

  // ---------- tabs ----------
  function tab(name, scroll) {
    if (name === 'ind' && noInd()) name = 'who';
    root.querySelectorAll('.cv-tabs [data-tab]').forEach(b => { const on = b.dataset.tab === name; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    root.querySelectorAll('.cv-panel').forEach(p => { const on = p.dataset.panel === name; p.hidden = !on; p.classList.toggle('on', on); });
    if (scroll) { const t = root.querySelector('.cv-tabs'); const y = t.getBoundingClientRect().top + scrollY - 80; if (y < scrollY) scrollTo({ top: y, behavior: 'smooth' }); }
  }
  root.addEventListener('click', e => { const b = e.target.closest('[data-tab],[data-go]'); if (b && root.contains(b)) tab(b.dataset.tab || b.dataset.go, !!b.dataset.go); });

  // ---------- render all ----------
  function opts() { root.querySelectorAll('option[data-en]').forEach(o => o.textContent = o.dataset[lang()]); }
  function render() {
    opts(); fillFocus();
    ROLL = rollRun(); TM = transRun();
    kpis(); story(); scatter(); cmpRender(); rollDraw(); transDraw(); zoomUI();
    drawMap($('cv-map'), $('cv-maplegend'), LU);
    drawMap($('cv-map2'), $('cv-maplegend2'), LB);
    nbTable();
    table();
    const nat = provF ? [{ vals: ctx.gin, color: '#7d93a2', label: T('national', 'nasional'), dash: true }] : [];
    lineChart($('cv-gini'), [{ vals: scope.gin, color: '#f4a259', label: scopeName() }, ...nat], 'Gini');
    const nat2 = provF ? [{ vals: ctx.sig, color: '#7d93a2', label: T('national', 'nasional'), dash: true }] : [];
    lineChart($('cv-sigma'), [{ vals: scope.sig, color: '#f4a259', label: scopeName() }, ...nat2], 'Sigma');
    $('cv-bi-sum').textContent = T(`Moran's I (bivariate) = ${fmt(LB.I, 3)}, p ${LB.pI < 0.001 ? '< 0.001' : '= ' + fmt(LB.pI, 3)}; ${LB.m} districts with industrial heat tested.`, `Moran's I (bivariat) = ${fmt(LB.I, 3)}, p ${LB.pI < 0.001 ? '< 0,001' : '= ' + fmt(LB.pI, 3)}; ${LB.m} kabupaten dengan panas industri diuji.`);
  }

  // ---------- data source: VIIRS (2012-2025, monthly-based) or VIIRS + DMSP (1992-2025, yearly) ----------
  function useData(v, first) {
    const prevLong = !first && D.years === D.Y.long, isLong = v === 'long';
    $('cv-data').value = v; D.years = D.Y[v]; D.heat = D.HT[v];
    if (first || prevLong !== isLong) {
      const ys = D.years, s0 = isLong ? 1992 : 2013, e0 = 2025;
      $('cv-start').innerHTML = ys.slice(0, -1).map(y => `<option${y === s0 ? ' selected' : ''}>${y}</option>`).join('');
      $('cv-end').innerHTML = ys.slice(1).map(y => `<option${y === e0 ? ' selected' : ''}>${y}</option>`).join('');
      lisaKey = '';
    }
    root.querySelectorAll('[data-src-pick]').forEach(b => b.classList.toggle('on', isLong === (b.dataset.srcPick === 'long')));
    perChips();
    root.classList.toggle('is-long', isLong); if (isLong && root.querySelector('.cv-tabs [data-tab="ind"].on')) tab('who');
    if (v !== 'long') $('cv-dry').checked = v === 'dry'; $('cv-dry').disabled = isLong; $('cv-dry-l').classList.toggle('is-off', isLong);
    try { const u = new URL(location.href); if (isLong) u.searchParams.set('d', 'long'); else u.searchParams.delete('d'); history.replaceState(null, '', u); } catch (e) { }
  }
  function perChips() { const p = `${$('cv-start').value}-${$('cv-end').value}`; root.querySelectorAll('[data-per]').forEach(b => b.classList.toggle('on', b.dataset.per === p)); }
  function srcNote() {
    if ($('cv-data').value !== 'long') return '';
    const y0 = +$('cv-start').value, y1 = +$('cv-end').value;
    if (y1 <= 2011) return T('DMSP only (1992–2011): every year here comes from the older DMSP satellites, converted to look like VIIRS, so the sensor change in 2012 does not affect this period. The industry step is hidden because heat data start in 2012.', 'DMSP saja: semua tahun di sini berasal dari satelit DMSP yang lebih tua dan diubah agar mirip VIIRS, jadi pergantian sensor pada 2012 tidak memengaruhi periode ini. Tahap industri disembunyikan karena data panas baru ada mulai 2012.');
    if (y0 >= 2012) return T('VIIRS years only: this period does not cross the 2012 sensor change. The industry step is hidden in this data option; choose VIIRS above to see it.', 'Hanya tahun VIIRS: periode ini tidak melewati pergantian sensor 2012. Tahap industri disembunyikan untuk pilihan data ini; pilih VIIRS di atas untuk melihatnya.');
    return T(`Long series: until 2011 the light comes from the older DMSP satellites, converted by the dataset's authors to look like VIIRS; from 2012 it is VIIRS. Read the earliest years and the join around 2012 with care. The industry step is hidden here because heat data start in 2012.`,
      `Seri panjang: sampai 2011 cahayanya dari satelit DMSP yang lebih tua, yang diubah pembuat dataset agar mirip VIIRS; mulai 2012 dari VIIRS. Baca tahun-tahun paling awal dan sambungan sekitar 2012 dengan hati-hati. Tahap industri disembunyikan di sini karena data panasnya baru ada mulai 2012.`);
  }
  function run() {
    if (+$('cv-end').value - +$('cv-start').value < ($('cv-avg').checked ? 3 : 1)) {
      $('cv-warn').textContent = T('Pick an end year at least 3 years after the start (1 year without averaging).', 'Pilih tahun akhir minimal 3 tahun setelah tahun awal (1 tahun tanpa rata-rata).');
      return;
    }
    perChips();
    $('cv-warn').textContent = srcNote();
    $('cv-busy').hidden = false;
    stopPlay(); tYear = null;
    setTimeout(() => { compute(); render(); $('cv-busy').hidden = true; }, 20);
  }

  function islands() {
    $('cv-isl').innerHTML = ISL.map(k => `<button type="button" class="cv-chip${sel.has(k) ? ' on' : ''}" data-k="${k}"><i style="background:${ISL_COL[k]}"></i>${islName(k)}</button>`).join('') +
      `<button type="button" class="cv-chip cv-all" data-k="*">${T('All', 'Semua')}</button>`;
  }

  function pick(e) {
    const el = e.target.closest('[data-i]'); if (!el) return;
    const i = +el.dataset.i;
    fromChart = true; setFocus(i === dist ? (provF ? { t: 'p', p: provF } : null) : { t: 'd', i }); fromChart = false;
  }

  fetch(root.dataset.src).then(r => r.json()).then(data => {
    D = data; parseBB();
    D.Y = { all: D.years, dry: D.years, long: D.yearsLong };
    D.HT = { all: D.heat, dry: D.heat, long: D.heatLong.map(r => r.map(v => v == null ? NaN : v)) };
    useData(new URLSearchParams(location.search).get('d') === 'long' ? 'long' : 'all', true);
    islands();
    $('cv-isl').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k === '*') sel = new Set(ISL);
      else if (sel.has(b.dataset.k) && sel.size > 1) sel.delete(b.dataset.k); else sel.add(b.dataset.k);
      if (dist >= 0 && !sel.has(D.island[dist])) dist = -1;
      if (provF && !D.names.some((n, i) => D.prov[i] === provF && sel.has(D.island[i]))) provF = null;
      islands(); run();
    };
    ['cv-start', 'cv-end', 'cv-avg', 'cv-nickel', 'cv-k', 'cv-lisa', 'cv-p'].forEach(id => $(id).onchange = run);
    $('cv-data').onchange = () => { useData($('cv-data').value); run(); };
    $('cv-dry').onchange = () => { if ($('cv-data').value === 'long') return; useData($('cv-dry').checked ? 'dry' : 'all'); run(); };
    root.addEventListener('click', e => { const b = e.target.closest('[data-per]'); if (!b) return; const [a, z] = b.dataset.per.split('-'); $('cv-start').value = a; $('cv-end').value = z; run(); });
    root.addEventListener('click', e => { const b = e.target.closest('[data-src-pick]'); if (!b) return; if ($('cv-data').value === b.dataset.srcPick || (b.dataset.srcPick === 'all' && $('cv-data').value === 'dry')) return; useData(b.dataset.srcPick === 'all' && $('cv-dry').checked ? 'dry' : b.dataset.srcPick); run(); });
    ['cv-top', 'cv-bot', 'cv-quad', 'cv-strip'].forEach(id => $(id).addEventListener('click', pick));
    if ($('cv-nbtab')) $('cv-nbtab').addEventListener('click', pick);
    ['cv-map', 'cv-map2'].forEach(id => panZoom($(id)));
    ['cv-map', 'cv-map2'].forEach(id => $(id).addEventListener('click', e => { const el = e.target.closest('path[data-i]'); if (!tapGate(el ? +el.dataset.i : -1, e, mapHover)) return; mapLeave(); pick(e); }));
    const doCmp = () => { const f = resolve($('cv-cq').value), m = $('cv-cmsg');
      if (cmps.length >= CMP_MAX) { m.textContent = T(`Up to ${CMP_MAX} comparisons. Remove one first.`, `Maksimal ${CMP_MAX} pembanding. Hapus satu dulu.`); return; }
      if (f && f.t === 'd' && f.i === dist) { m.textContent = T('That is the district being analysed.', 'Itu kabupaten yang sedang dianalisis.'); return; }
      if (f && f.t === 'd') { if (cmps.some(c => c.t === 'd' && c.i === f.i)) { m.textContent = T('Already in the comparison.', 'Sudah ada di pembanding.'); return; } m.textContent = ''; $('cv-cq').value = ''; setCmp([...cmps, { t: 'd', i: f.i }]); }
      else if (f && f.t === 'p') { if (cmps.some(c => c.t === 'p' && c.p === f.p)) { m.textContent = T('Already in the comparison.', 'Sudah ada di pembanding.'); return; } m.textContent = ''; $('cv-cq').value = ''; setCmp([...cmps, { t: 'p', p: f.p }]); }
      else m.textContent = T('District or province not found.', 'Kabupaten atau provinsi tidak ditemukan.'); };
    $('cv-cgo').onclick = doCmp;
    $('cv-cq').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); doCmp(); } });
    $('cv-cclear').onclick = () => { $('cv-cq').value = ''; setCmp([]); };
    $('cv-cmpbox').addEventListener('click', e => { const b = e.target.closest('[data-cx]'); if (b) setCmp(cmps.filter((c, k) => k !== +b.dataset.cx)); });
    $('cv-share').onclick = () => { const u = location.href; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toolMsg(T('Link copied. It opens this exact view.', 'Link tersalin. Link ini membuka tampilan yang sama.'))).catch(() => window.prompt(T('Copy this link:', 'Salin link ini:'), u)); };
    $('cv-csv').onclick = csv;
    $('cv-png').onclick = png;
    scPanZoom();
    $('cv-scatter').addEventListener('pointermove', scHover);
    ['cv-map', 'cv-map2'].forEach(id => { $(id).addEventListener('pointermove', mapHover); $(id).addEventListener('pointerleave', mapLeave); });
    root.addEventListener('pointerdown', e => { lastPT = e.pointerType || 'mouse'; }, true);
    addEventListener('scroll', () => { if (lastPT === 'touch' && !$('cv-stip').hidden) { $('cv-stip').hidden = true; armed = -1; } }, { passive: true });
    const tapGate = (i, e, show) => { if (lastPT !== 'touch') return true; show(e); if (i < 0) { armed = -1; return false; } if (armed !== i) { armed = i; return false; } armed = -1; return true; };
    root.addEventListener('click', e => { const z = e.target.closest('[data-zoom]'); if (!z) return; zoomK = z.dataset.zoom; ['cv-map', 'cv-map2'].forEach(id => { $(id)._vb = null; }); drawMap($('cv-map'), $('cv-maplegend'), LU); drawMap($('cv-map2'), $('cv-maplegend2'), LB); zoomUI(); });
    $('cv-year').addEventListener('input', e => { stopPlay(); tYear = +e.target.value; scatter(); });
    $('cv-play').onclick = play;
    root.addEventListener('click', e => { const b = e.target.closest('[data-try]'); if (!b) return; const f = resolve(b.dataset.try); if (f && f.t !== 'many') setFocus(f); });
    $('cv-back').onclick = () => { fromChart = true; setFocus(dist >= 0 && provF ? { t: 'p', p: provF } : null); fromChart = false; };
    $('cv-scatter').addEventListener('pointerleave', scLeave);
    $('cv-scatter').addEventListener('click', e => { scHover(e); if (!tapGate(hov, e, scHover)) return; if (hov < 0) return; const i = hov; scLeave(); fromChart = true; setFocus(i === dist ? (provF ? { t: 'p', p: provF } : null) : { t: 'd', i }); fromChart = false; });
    $('cv-q').addEventListener('change', onSearch);
    $('cv-q').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); onSearch(); } });
    $('cv-go').onclick = onSearch;
    $('cv-prov').onchange = e => setFocus(e.target.value ? { t: 'p', p: e.target.value } : null);
    $('cv-clear').onclick = () => setFocus(null);
    $('cv-pick-new').onclick = () => { const q = $('cv-q'); q.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => q.focus(), 400); };
    document.addEventListener('langchange', () => { islands(); if (ctx) { render(); if (!$('cv-warn').textContent || $('cv-data').value === 'long') $('cv-warn').textContent = srcNote(); } });
    document.addEventListener('cv-pick', e => { setFocus({ t: 'd', i: e.detail }); const s = $('cv-scope'); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    $('cv-kpis').addEventListener('click', e => {
      const b = e.target.closest('.cv-i'); if (!b) return;
      const p = b.parentElement.querySelector('.cv-kpi-info'), open = p.hidden;
      $('cv-kpis').querySelectorAll('.cv-kpi-info').forEach(x => { x.hidden = true; x.parentElement.querySelector('.cv-i').setAttribute('aria-expanded', 'false'); });
      p.hidden = !open; b.setAttribute('aria-expanded', String(open));
    });
    try { const w = new URL(location.href).searchParams.get('w'); const f = w && resolve(w); if (f && f.t !== 'many') { if (f.t === 'p') provF = f.p; else dist = f.i; } const c = new URL(location.href).searchParams.get('c'); if (dist >= 0 && c) c.split('|').forEach(x => { const g = resolve(x); if (cmps.length >= CMP_MAX || !g) return; if (g.t === 'd' && g.i !== dist && !cmps.some(z => z.t === 'd' && z.i === g.i)) cmps.push({ t: 'd', i: g.i }); else if (g.t === 'p' && !cmps.some(z => z.t === 'p' && z.p === g.p)) cmps.push({ t: 'p', p: g.p }); }); } catch (e) { }
    run();
  }).catch(err => { $('cv-warn').textContent = 'Could not load data.'; console.error(err); });
})();
