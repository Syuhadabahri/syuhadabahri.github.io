/* Convergence Explorer: night-time light convergence across Indonesia's 514 districts.
   Data: assets/data/conv-data.json (built from the MVNL monthly VIIRS-like district panel). */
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
  const lang = () => document.documentElement.getAttribute('data-lang') === 'id' ? 'id' : 'en';
  const T = (en, id) => lang() === 'id' ? id : en;
  const fmt = (x, d = 2) => (x == null || !isFinite(x)) ? '–' :
    x.toLocaleString(lang() === 'id' ? 'id-ID' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const ISL = ['Sumatera', 'Jawa', 'Bali-Nusa Tenggara', 'Kalimantan', 'Sulawesi', 'Maluku', 'Papua'];
  const ISL_EN = { 'Sumatera': 'Sumatra', 'Jawa': 'Java', 'Bali-Nusa Tenggara': 'Bali–Nusa Tenggara', 'Kalimantan': 'Kalimantan', 'Sulawesi': 'Sulawesi', 'Maluku': 'Maluku', 'Papua': 'Papua' };
  const ISL_ID = { 'Sumatera': 'Sumatera', 'Jawa': 'Jawa', 'Bali-Nusa Tenggara': 'Bali–Nusa Tenggara', 'Kalimantan': 'Kalimantan', 'Sulawesi': 'Sulawesi', 'Maluku': 'Maluku', 'Papua': 'Papua' };
  const islName = k => (lang() === 'id' ? ISL_ID : ISL_EN)[k];
  const ISL_COL = { 'Sumatera': '#5fd4d0', 'Jawa': '#f4a259', 'Bali-Nusa Tenggara': '#e879a6', 'Kalimantan': '#8bd16a', 'Sulawesi': '#b39dfa', 'Maluku': '#ffd166', 'Papua': '#ff7a6b' };
  const LISA_COL = { HH: '#f4a259', LL: '#3d8fd1', HL: '#f9d3ab', LH: '#9cc9ea', ns: '#18364d' };

  let D, sel = new Set(ISL), hl = -1, res = null;

  // ---------- helpers ----------
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function gini(v) { const x = v.filter(a => a >= 0).sort((a, b) => a - b), n = x.length; let s = 0, c = 0; for (let i = 0; i < n; i++) { s += (2 * (i + 1) - n - 1) * x[i]; c += x[i]; } return c > 0 ? s / (n * c) : NaN; }
  function mean(a) { return a.reduce((s, x) => s + x, 0) / a.length; }
  function sd(a) { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); }
  function knn(idx, k) {
    return idx.map(i => {
      const [x, y] = D.cent[i];
      return idx.filter(j => j !== i).map(j => [j, (D.cent[j][0] - x) ** 2 + (D.cent[j][1] - y) ** 2])
        .sort((a, b) => a[1] - b[1]).slice(0, k).map(a => a[0]);
    });
  }

  // ---------- core computation ----------
  function compute() {
    const S = D[$('cv-data').value];
    const ys = D.years, y0 = +$('cv-start').value, y1 = +$('cv-end').value, two = $('cv-avg').checked;
    const k = +$('cv-k').value, noNick = $('cv-nickel').checked, lv = $('cv-lisa').value;
    const yi = y => ys.indexOf(y);
    const per = (row, y, dir) => two ? (row[yi(y)] + row[yi(y + dir)]) / 2 : row[yi(y)];
    const t0 = two ? y0 + 0.5 : y0, t1 = two ? y1 - 0.5 : y1, span = t1 - t0;
    let idx = D.names.map((n, i) => i).filter(i => sel.has(D.island[i]) && !(noNick && D.nickel.includes(D.names[i])));
    const dropped = [];
    const rows = [];
    idx.forEach(i => {
      const a = per(S[i], y0, +1), b = per(S[i], y1, -1);
      if (!(a > 0 && b > 0)) { dropped.push(i); return; }
      const d0 = Math.log(a / D.area[i]), d1 = Math.log(b / D.area[i]);
      rows.push({ i, a, b, x: d0, d1, g: (d1 - d0) / span });
    });
    const n = rows.length;
    // beta convergence: OLS of growth on initial log density, HC1 standard errors
    const mx = mean(rows.map(r => r.x)), my = mean(rows.map(r => r.g));
    let sxx = 0, sxy = 0; rows.forEach(r => { sxx += (r.x - mx) ** 2; sxy += (r.x - mx) * (r.g - my); });
    const beta = sxy / sxx, alpha = my - beta * mx;
    let meat = 0, sst = 0, sse = 0;
    rows.forEach(r => { const e = r.g - alpha - beta * r.x; meat += (r.x - mx) ** 2 * e * e; sse += e * e; sst += (r.g - my) ** 2; });
    const se = Math.sqrt(meat / (sxx * sxx) * n / (n - 2));
    const r2 = 1 - sse / sst;
    const lam = (1 + beta * span) > 0 ? -Math.log(1 + beta * span) / span : NaN;
    const half = lam > 0 ? Math.log(2) / lam : NaN;
    // sigma and Gini by year for the selected set
    const sig = ys.map((y, t) => { const l = idx.filter(i => S[i][t] > 0).map(i => Math.log(S[i][t] / D.area[i])); return sd(l); });
    const gin = ys.map((y, t) => gini(idx.map(i => S[i][t])));
    // spatial autocorrelation (KNN, row-standardised), permutation inference
    const z0 = rows.map(r => lv === 'growth' ? r.g : r.d1), zm = mean(z0), zs = sd(z0);
    const z = z0.map(v => (v - zm) / zs);
    const W = knn(rows.map(r => r.i), k);
    const pos = new Map(rows.map((r, j) => [r.i, j]));
    const lag = W.map(nb => nb.reduce((s, i) => s + z[pos.get(i)], 0) / k);
    const m2 = z.reduce((s, v) => s + v * v, 0) / n;
    const I = z.reduce((s, v, j) => s + v * lag[j], 0) / n / m2;
    const R = rng(20261216), P = 999;
    let ge = 0; const perm = z.slice();
    for (let p = 0; p < P; p++) {
      for (let j = n - 1; j > 0; j--) { const r = Math.floor(R() * (j + 1)); [perm[j], perm[r]] = [perm[r], perm[j]]; }
      let s = 0; for (let j = 0; j < n; j++) { let l = 0; for (const i of W[j]) l += perm[pos.get(i)]; s += perm[j] * l / k; }
      if (s / n / m2 >= I) ge++;
    }
    const pI = (ge + 1) / (P + 1);
    // local Moran (conditional permutation, 499 draws)
    const LP = 499, lisa = rows.map((r, j) => {
      const Ii = z[j] * lag[j];
      let c = 0;
      for (let p = 0; p < LP; p++) {
        let l = 0;
        for (let q = 0; q < k; q++) { let o = Math.floor(R() * (n - 1)); if (o >= j) o++; l += z[o]; }
        const Ip = z[j] * l / k;
        if (Ii >= 0 ? Ip >= Ii : Ip <= Ii) c++;
      }
      const p = (c + 1) / (LP + 1);
      const q = p >= 0.05 ? 'ns' : (z[j] > 0 ? (lag[j] > 0 ? 'HH' : 'HL') : (lag[j] > 0 ? 'LH' : 'LL'));
      return { i: r.i, q, p, v: z0[j] };
    });
    // leaders and laggards (base above bottom quartile within the set)
    const bases = rows.map(r => r.a).sort((a, b) => a - b), q25 = bases[Math.floor(n * 0.25)];
    const ranked = rows.filter(r => r.a > q25).map(r => ({ ...r, mult: r.b / r.a })).sort((a, b) => b.mult - a.mult);
    res = { rows, n, dropped, beta, se, alpha, r2, lam, half, span, sig, gin, I, pI, lisa, ranked, y0, y1, two, k, lv, idx };
  }

  // ---------- rendering ----------
  function kpis() {
    const r = res, ys = D.years, a = ys.indexOf(r.y0), b = ys.indexOf(r.y1);
    const lo = r.beta - 1.96 * r.se, hi = r.beta + 1.96 * r.se;
    const conv = hi < 0 ? T('Converging: the 95% interval is below zero.', 'Konvergen: interval 95% di bawah nol.') :
      lo > 0 ? T('Diverging: the 95% interval is above zero.', 'Divergen: interval 95% di atas nol.') :
        T('Unclear: the 95% interval includes zero.', 'Belum jelas: interval 95% mencakup nol.');
    const cards = [
      [T('Districts', 'Kabupaten/kota'), fmt(r.n, 0), r.dropped.length ? T(`${r.dropped.length} left out (zero light at start or end)`, `${r.dropped.length} tidak dihitung (cahaya nol di awal atau akhir)`) : T('all with light at start and end', 'semua bercahaya di awal dan akhir')],
      [T('Beta (growth on initial level)', 'Beta (pertumbuhan atas tingkat awal)'), fmt(r.beta, 4), `95% CI ${fmt(lo, 4)} … ${fmt(hi, 4)} · R² ${fmt(r.r2, 2)}<br>${conv}`],
      [T('Half-life of the gap', 'Waktu paruh kesenjangan'), isFinite(r.half) ? fmt(r.half, 0) + T(' years', ' tahun') : '–', isFinite(r.half) ? T(`speed λ = ${fmt(r.lam * 100, 2)}% a year`, `kecepatan λ = ${fmt(r.lam * 100, 2)}% per tahun`) : T('no convergence implied', 'tidak menyiratkan konvergensi')],
      [T('Sigma (SD of log density)', 'Sigma (SD log kepadatan)'), `${fmt(r.sig[a])} → ${fmt(r.sig[b])}`, `${r.y0} → ${r.y1}`],
      [T('Gini of total light', 'Gini total cahaya'), `${fmt(r.gin[a])} → ${fmt(r.gin[b])}`, `${r.y0} → ${r.y1}`],
      [T("Moran's I", "Moran's I"), fmt(r.I, 3), `${r.lv === 'growth' ? T('of growth', 'atas pertumbuhan') : T('of final density', 'atas kepadatan akhir')} · ${r.k} ${T('neighbours', 'tetangga')} · p ${r.pI < 0.001 ? '< ' + fmt(0.001, 3) : '= ' + fmt(r.pI, 3)}`]
    ];
    $('cv-kpis').innerHTML = cards.map(c => `<div class="cv-kpi"><span class="cv-kpi-l">${c[0]}</span><b>${c[1]}</b><span class="cv-kpi-s">${c[2]}</span></div>`).join('');
  }

  function lineChart(el, vals, label) {
    const W = 460, H = 170, l = 44, r = 12, t = 12, bt = 26, ys = D.years;
    const v = vals.filter(isFinite), mn = Math.min(...v), mx = Math.max(...v), pad = (mx - mn) * 0.15 || 0.01;
    const y0 = mn - pad, y1 = mx + pad;
    const X = i => l + (W - l - r) * i / (ys.length - 1), Y = x => t + (H - t - bt) * (y1 - x) / (y1 - y0);
    const a = ys.indexOf(res.y0), b = ys.indexOf(res.y1);
    let s = `<rect x="${X(a)}" y="${t}" width="${X(b) - X(a)}" height="${H - t - bt}" fill="rgba(95,212,208,.07)"/>`;
    for (let k = 0; k <= 3; k++) { const val = y0 + (y1 - y0) * k / 3; s += `<line x1="${l}" x2="${W - r}" y1="${Y(val)}" y2="${Y(val)}" class="cv-grid"/><text x="${l - 6}" y="${Y(val) + 4}" text-anchor="end" class="cv-ax">${fmt(val, 2)}</text>`; }
    ys.forEach((y, i) => { if (y % 2 === 0) s += `<text x="${X(i)}" y="${H - 8}" text-anchor="middle" class="cv-ax">${y}</text>`; });
    s += `<polyline fill="none" stroke="#f4a259" stroke-width="2.2" points="${vals.map((x, i) => `${X(i).toFixed(1)},${Y(x).toFixed(1)}`).join(' ')}"/>`;
    vals.forEach((x, i) => { s += `<circle cx="${X(i)}" cy="${Y(x)}" r="3" fill="#f4a259"><title>${ys[i]}: ${fmt(x, 3)}</title></circle>`; });
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${s}</svg>`;
  }

  function scatter() {
    const W = 520, H = 400, l = 52, r = 14, t = 14, bt = 40, rows = res.rows;
    const xs = rows.map(q => q.x), gs = rows.map(q => q.g);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), g0 = Math.min(...gs), g1 = Math.max(...gs);
    const px = (x1 - x0) * 0.04, pg = (g1 - g0) * 0.06;
    const X = v => l + (W - l - r) * (v - x0 + px) / (x1 - x0 + 2 * px), Y = v => t + (H - t - bt) * (g1 + pg - v) / (g1 - g0 + 2 * pg);
    let s = '';
    for (let k = 0; k <= 4; k++) { const gv = g0 - pg + (g1 - g0 + 2 * pg) * k / 4; s += `<line x1="${l}" x2="${W - r}" y1="${Y(gv)}" y2="${Y(gv)}" class="cv-grid"/><text x="${l - 6}" y="${Y(gv) + 4}" text-anchor="end" class="cv-ax">${fmt(gv * 100, 0)}%</text>`; }
    for (let k = 0; k <= 4; k++) { const xv = x0 - px + (x1 - x0 + 2 * px) * k / 4; s += `<text x="${X(xv)}" y="${H - 22}" text-anchor="middle" class="cv-ax">${fmt(xv, 1)}</text>`; }
    if (g0 < 0 && g1 > 0) s += `<line x1="${l}" x2="${W - r}" y1="${Y(0)}" y2="${Y(0)}" stroke="#7d93a2" stroke-dasharray="3 4"/>`;
    s += `<text x="${(l + W - r) / 2}" y="${H - 4}" text-anchor="middle" class="cv-ax">${T('Initial light density (log, per km²)', 'Kepadatan cahaya awal (log, per km²)')}</text>`;
    s += `<text transform="translate(12 ${(t + H - bt) / 2}) rotate(-90)" text-anchor="middle" class="cv-ax">${T('Growth per year', 'Pertumbuhan per tahun')}</text>`;
    rows.forEach(q => {
      const on = q.i === hl;
      s += `<circle cx="${X(q.x).toFixed(1)}" cy="${Y(q.g).toFixed(1)}" r="${on ? 6 : 3.4}" fill="${ISL_COL[D.island[q.i]]}" fill-opacity="${hl < 0 || on ? .85 : .35}" stroke="${on ? '#fff' : 'none'}" stroke-width="2" data-i="${q.i}"><title>${D.names[q.i]} · ${islName(D.island[q.i])}\n${T('growth', 'pertumbuhan')} ${fmt(q.g * 100, 1)}%/${T('yr', 'thn')} · ×${fmt(q.b / q.a, 1)}</title></circle>`;
    });
    s += `<line x1="${X(x0 - px)}" x2="${X(x1 + px)}" y1="${Y(res.alpha + res.beta * (x0 - px))}" y2="${Y(res.alpha + res.beta * (x1 + px))}" stroke="#fff" stroke-width="2"/>`;
    $('cv-scatter').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img">${s}</svg>`;
    $('cv-legend').innerHTML = ISL.filter(k => sel.has(k)).map(k => `<span><i style="background:${ISL_COL[k]}"></i>${islName(k)}</span>`).join('');
  }

  function map() {
    const L = new Map(res.lisa.map(o => [o.i, o]));
    $('cv-map').innerHTML = `<svg viewBox="0 0 ${D.W} ${D.H}" role="img">${D.paths.map((p, i) => {
      const o = L.get(i), on = i === hl;
      const fill = o ? LISA_COL[o.q] : '#0d1f2f';
      const tip = o ? `${D.names[i]} · ${o.q === 'ns' ? T('not significant', 'tidak signifikan') : o.q} · p = ${fmt(o.p, 3)}` : `${D.names[i]} · ${T('not in this selection', 'tidak termasuk pilihan ini')}`;
      return `<path d="${p}" fill="${fill}" stroke="${on ? '#fff' : '#07131f'}" stroke-width="${on ? 1.6 : .3}" data-i="${i}"><title>${tip}</title></path>`;
    }).join('')}</svg>`;
    const cnt = { HH: 0, LL: 0, HL: 0, LH: 0, ns: 0 }; res.lisa.forEach(o => cnt[o.q]++);
    const lab = { HH: T('High–high (hot spot)', 'Tinggi–tinggi (hot spot)'), LL: T('Low–low (cold spot)', 'Rendah–rendah (cold spot)'), HL: T('High among low', 'Tinggi di antara rendah'), LH: T('Low among high', 'Rendah di antara tinggi'), ns: T('Not significant', 'Tidak signifikan') };
    $('cv-maplegend').innerHTML = Object.keys(cnt).map(q => `<span><i style="background:${LISA_COL[q]}"></i>${lab[q]} (${cnt[q]})</span>`).join('');
  }

  function table() {
    const top = res.ranked.slice(0, 8), bot = res.ranked.slice(-8).reverse();
    const row = q => `<tr data-i="${q.i}"><td>${D.names[q.i]}</td><td>${islName(D.island[q.i])}</td><td>×${fmt(q.mult, q.mult < 1 ? 2 : 1)}</td></tr>`;
    const head = `<tr><th>${T('District', 'Kabupaten/kota')}</th><th>${T('Island', 'Pulau')}</th><th>${T('Light', 'Cahaya')}</th></tr>`;
    $('cv-top').innerHTML = head + top.map(row).join('');
    $('cv-bot').innerHTML = head + bot.map(row).join('');
  }

  function opts() { root.querySelectorAll('option[data-en]').forEach(o => o.textContent = o.dataset[lang()]); }
  function render() {
    opts();
    kpis(); scatter(); map(); table();
    lineChart($('cv-gini'), res.gin, 'Gini');
    lineChart($('cv-sigma'), res.sig, 'Sigma');
    $('cv-per').textContent = res.two ? `${res.y0}–${res.y0 + 1} → ${res.y1 - 1}–${res.y1}` : `${res.y0} → ${res.y1}`;
  }

  function run() {
    if (+$('cv-end').value - +$('cv-start').value < ($('cv-avg').checked ? 3 : 1)) {
      $('cv-warn').textContent = T('Pick an end year at least 3 years after the start (1 year without averaging).', 'Pilih tahun akhir minimal 3 tahun setelah tahun awal (1 tahun tanpa rata-rata).');
      return;
    }
    $('cv-warn').textContent = '';
    $('cv-busy').hidden = false;
    setTimeout(() => { compute(); render(); $('cv-busy').hidden = true; }, 20);
  }

  function islands() {
    $('cv-isl').innerHTML = ISL.map(k => `<button type="button" class="cv-chip${sel.has(k) ? ' on' : ''}" data-k="${k}"><i style="background:${ISL_COL[k]}"></i>${islName(k)}</button>`).join('') +
      `<button type="button" class="cv-chip cv-all" data-k="*">${T('All', 'Semua')}</button>`;
  }

  function pick(e) {
    const el = e.target.closest('[data-i]'); if (!el) return;
    const i = +el.dataset.i; hl = hl === i ? -1 : i;
    scatter(); map();
    const r = res.rows.find(q => q.i === hl);
    $('cv-pick').innerHTML = hl < 0 ? '' : r ?
      `<b>${D.names[hl]}</b> (${D.prov[hl]}) · ${T('light', 'cahaya')} ×${fmt(r.b / r.a, 2)} · ${T('growth', 'pertumbuhan')} ${fmt(r.g * 100, 1)}% ${T('a year', 'per tahun')}` :
      `<b>${D.names[hl]}</b> · ${T('not in this selection', 'tidak termasuk pilihan ini')}`;
  }

  fetch(root.dataset.src).then(r => r.json()).then(data => {
    D = data;
    const ys = D.years;
    $('cv-start').innerHTML = ys.slice(0, -1).map(y => `<option${y === 2012 ? ' selected' : ''}>${y}</option>`).join('');
    $('cv-end').innerHTML = ys.slice(1).map(y => `<option${y === 2025 ? ' selected' : ''}>${y}</option>`).join('');
    islands();
    $('cv-isl').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k === '*') sel = new Set(ISL);
      else if (sel.has(b.dataset.k) && sel.size > 1) sel.delete(b.dataset.k); else sel.add(b.dataset.k);
      islands(); run();
    };
    ['cv-data', 'cv-start', 'cv-end', 'cv-avg', 'cv-nickel', 'cv-k', 'cv-lisa'].forEach(id => $(id).onchange = run);
    ['cv-scatter', 'cv-map', 'cv-top', 'cv-bot'].forEach(id => $(id).addEventListener('click', pick));
    document.addEventListener('langchange', () => { islands(); render(); if (hl >= 0) { const h = hl; hl = -1; pick({ target: { closest: () => ({ dataset: { i: h } }) } }); } });
    run();
  }).catch(() => { $('cv-warn').textContent = 'Could not load data.'; });
})();
