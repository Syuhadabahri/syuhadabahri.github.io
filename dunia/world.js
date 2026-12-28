/* Dunia: tanah, bangunan, pohon, dan perabot kantor terbuka. Ukuran dalam piksel dunia. */
const WW = 592, WH = 408;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const G = { p: '#c9ee8c', l: '#b0e070', m: '#97d35c', d: '#7abf50', x: '#5da548' };
const cliffY = x => Math.round(62 + 5 * Math.sin(x / 37) + 3 * Math.sin(x / 11));
const DECK = { x: 362, y: 122, w: 196, h: 160 }, POND = { x: 478, y: 338, rx: 66, ry: 27 }, PIER = { x: 467, y: 300, w: 22, h: 25 };

function noise(cell, s) {
  seed = s; const w = Math.ceil(WW / cell) + 2, v = Array.from({ length: w * (Math.ceil(WH / cell) + 2) }, rnd), e = t => t * t * (3 - 2 * t);
  return (x, y) => { const i = Math.floor(x / cell), j = Math.floor(y / cell), a = e(x / cell - i), b = e(y / cell - j), q = (m, n) => v[n * w + m]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
}

function makeGround() {
  const p = new Px(WW, WH), n1 = noise(58, 11), n2 = noise(17, 23), grass = Object.values(G);
  for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) {
    const v = n1(x, y) * .75 + n2(x, y) * .25 + ((x + y) % 2 ? .012 : -.012);
    p.d[y * WW + x] = v > .64 ? G.p : v > .47 ? G.l : v > .3 ? G.m : G.d;
  }
  /* pelataran batu: sel batu acak */
  const cob = []; seed = 5;
  for (let y = 118; y < 320; y += 9) for (let x = 168; x < 392; x += 12) cob.push([x + ri(-3, 3) + (y / 9 % 2) * 6, y + ri(-2, 2), ri(0, 3)]);
  const inPlaza = (x, y) => ((x - 276) / 92) ** 2 + ((y - 212) / 76) ** 2 + (n2(x, y) - .5) * .5, path = (x, y) => y < 160 && Math.abs(x - 276) < 24 + n2(x, y) * 8 && y > 116 || (Math.abs(y - 208) < 14 + n2(x, y) * 7 && x > 80 && x < 380) || (Math.abs(x - 288 - Math.sin(y / 24) * 8) < 13 + n2(x, y) * 7 && y > 260);
  for (let y = 112; y < WH; y++) for (let x = 60; x < 392; x++) {
    const a = inPlaza(x, y); if (a > 1 && !path(x, y)) continue;
    if (a > 1) { const s = n2(x + 9, y); p.set(x, y, s > .6 ? '#fbeec0' : s > .3 ? '#f0dda2' : '#e2cb8c'); if (!path(x, y + 2)) p.set(x, y, '#c9b174'); continue; }
    let b1 = 1e9, b2 = 1e9, c = null; for (const k of cob) { if (Math.abs(k[1] - y) > 14 || Math.abs(k[0] - x) > 18) continue; const d = ((k[0] - x) / 1.25) ** 2 + (k[1] - y) ** 2; if (d < b1) { b2 = b1; b1 = d; c = k; } else if (d < b2) b2 = d; }
    const e = Math.sqrt(b2) - Math.sqrt(b1), lit = c && (y - c[1]) + (x - c[0]) * .5;
    p.set(x, y, e < 1.1 ? (a > .86 ? G.d : '#a9ab8f') : lit < -3 ? '#fbf6e2' : lit > 3.4 ? '#cbc7ad' : ['#e8e2ca', '#eee9d4', '#e3dfcd', '#ece3c4'][c[2]]);
  }
  /* tebing */
  seed = 77; const col = Array.from({ length: WW }, () => ri(0, 9));
  for (let x = 0; x < WW; x++) {
    const t = cliffY(x), h = 32 + (col[x >> 2] % 4), g = 2 + col[x >> 1] % 5;
    for (let y = t; y < t + h; y++) {
      const k = (y - t) / h, s = (col[(x + (y >> 3)) % WW] + col[x >> 2]) / 18;
      p.set(x, y, y - t < g ? (y - t < g - 1 ? G.m : G.x) : k > .9 ? '#4c2432' : s > .72 ? '#b9824f' : s > .5 ? '#9c6540' : s > .28 ? '#7f4c37' : '#64383a');
    }
    for (let y = t + h; y < t + h + 7; y++) p.put(x, y, (x + y) % 2 || y < t + h + 4 ? G.x : G.d, grass);
    p.set(x, t - 1, G.p);
  }
  /* dek kayu tempat tim bekerja */
  const D = DECK; p.rect(D.x - 2, D.y - 2, D.w + 4, D.h + 9, INK); p.rect(D.x - 4, D.y + D.h + 7, D.w + 8, 4, G.x, grass);
  seed = 31; for (let j = 0; j < D.h; j += 9) {
    const base = ['#d59552', '#cc8a49', '#dda05b'][ri(0, 2)];
    p.rect(D.x, D.y + j, D.w, 9, base); p.rect(D.x, D.y + j, D.w, 1, '#efbd78'); p.rect(D.x, D.y + j + 8, D.w, 1, '#94572f');
    for (let k = 0; k < 7; k++) { const x = D.x + ri(0, D.w - 16); p.rect(x, D.y + j + ri(2, 6), ri(5, 15), 1, '#b97840'); }
    const cut = D.x + ri(20, D.w - 20); p.rect(cut, D.y + j, 1, 9, '#94572f'); p.set(cut - 2, D.y + j + 4, '#7a4526'); p.set(cut + 2, D.y + j + 4, '#7a4526');
  }
  p.rect(D.x, D.y + D.h, D.w, 5, '#8a4f2c'); for (let x = D.x; x < D.x + D.w; x += 14) p.rect(x, D.y + D.h, 1, 5, '#5d3022');
  /* karpet di dek */
  /* kolam */
  const Q = POND; p.ell(Q.x, Q.y + 2, Q.rx + 6, Q.ry + 5, '#6a9a4a'); p.ell(Q.x, Q.y, Q.rx + 5, Q.ry + 5, '#f0dda2'); p.ell(Q.x, Q.y + 1, Q.rx + 1, Q.ry + 1, '#3a5f9a'); p.ell(Q.x, Q.y + 3, Q.rx, Q.ry - 1, '#4f9fe0'); p.ell(Q.x - 8, Q.y + 6, Q.rx - 18, Q.ry - 9, '#74c4f0'); p.ell(Q.x - 14, Q.y + 8, Q.rx - 36, Q.ry - 16, '#a5e3f7');
  [[430, 334], [512, 350], [500, 325]].forEach(([x, y]) => { p.ell(x, y, 6, 3, '#2d8a4e'); p.ell(x - 1, y - 1, 4, 1.6, '#62c86a'); p.rect(x, y, 6, 1, '#4f9fe0'); }); p.map(427, 328, ['.w.w', 'wpwp', '.wyw'], { w: '#ffffff', p: '#ffb3cd', y: '#ffd35a' });
  /* dermaga kecil untuk memancing */
  p.rect(PIER.x - 1, PIER.y - 1, PIER.w + 2, PIER.h + 7, INK); for (let y = 0; y < PIER.h; y += 5) { p.rect(PIER.x, PIER.y + y, PIER.w, 5, y % 10 ? '#cc8a49' : '#dda05b'); p.rect(PIER.x, PIER.y + y, PIER.w, 1, '#efbd78'); } p.rect(PIER.x, PIER.y + PIER.h, 3, 5, '#7e452e'); p.rect(PIER.x + PIER.w - 3, PIER.y + PIER.h, 3, 5, '#7e452e'); p.rect(PIER.x + 3, PIER.y + PIER.h, PIER.w - 6, 5, '#2b5f9e');
  /* tanah bedeng bunga */
  for (const x0 of [184, 306]) { p.rect(x0 - 1, 103, 64, 47, '#5d3022', null); p.rect(x0, 104, 62, 45, '#8a5a3a'); for (let y = 106; y < 148; y += 4) for (let x = x0 + 1 + y % 3; x < x0 + 60; x += 5) p.rect(x, y, 2, 1, y % 8 ? '#6f4530' : '#a87350'); }
  /* matras olahraga dan karpet baca */
  p.rect(66, 262, 92, 58, INK); p.rect(67, 263, 90, 56, '#2f8f94'); p.rect(67, 263, 90, 2, '#5cc6bd'); p.rect(70, 267, 84, 48, '#38a3a1'); p.rect(111, 267, 1, 48, '#8fe0d0'); p.ell(112, 291, 13, 13, '#8fe0d0'); p.ell(112, 291, 12, 12, '#38a3a1');
  p.rect(64, 146, 76, 48, INK); p.rect(65, 147, 74, 46, '#a72c46'); p.rect(68, 150, 68, 40, '#f4cf77'); p.rect(70, 152, 64, 36, '#b9344d'); for (let x = 74; x < 132; x += 8) { p.poly([[x, 156], [x + 3, 153], [x + 6, 156], [x + 3, 159]], '#f4cf77'); p.poly([[x, 184], [x + 3, 181], [x + 6, 184], [x + 3, 187]], '#f4cf77'); } p.ell(102, 170, 16, 10, '#8c2038'); p.ell(102, 170, 13, 7, '#f4cf77'); p.ell(102, 170, 11, 5, '#b9344d');
  for (let y = 147; y < 193; y += 2) { p.rect(62, y, 2, 1, '#fbeec0'); p.rect(140, y, 2, 1, '#fbeec0'); }
  /* rumput kecil, bunga putih, tanah pucat */
  seed = 99; const free = (x, y) => grass.includes(p.get(x, y)) && grass.includes(p.get(x + 9, y + 4)) && grass.includes(p.get(x - 3, y + 5));
  for (let i = 0; i < 620; i++) { const x = ri(4, WW - 12), y = ri(4, WH - 8); if (!free(x, y)) continue; const t = ri(0, 9);
    if (t < 6) p.map(x, y, ['g..g', '.gg.'], { g: G.x }); else if (t < 8) p.map(x, y, ['..w..w.', 'wpw.wyw', '.w...w.'], { w: '#ffffff', p: '#ffb9a8', y: '#ffd35a' }); else p.map(x, y, ['.pp..p', 'pppp..'], { p: '#e4f7b0' }); }
  return p.canvas();
}

/* ---------- Benda ---------- */
function pine(sz) {
  const w = 50, h = 74, p = new Px(w, h), cx = 25, g = ramp('#12474b', '#1c7459', '#2f9f68', '#6fd58b');
  p.layer(q => { q.rect(cx - 4, 62, 8, 10, '#6b3a2c'); q.rect(cx - 4, 62, 3, 10, '#935339'); });
  const tiers = sz ? [[50, 23, 26], [35, 19, 24], [20, 14, 20]] : [[52, 21, 22], [38, 16, 20]];
  tiers.forEach(([y, rx, th], i) => p.layer(q => {
    const pts = [[cx, y - th]]; for (let k = 0; k <= 8; k++) { const a = 1 - k / 4; pts.push([cx + rx * a, y + 9 + Math.cos(a * 1.4) * 5 + (k % 2 ? 3 : -1)]); }
    q.poly([[cx + 2, y - th], ...pts.slice(1), [cx - 2, y - th]], g.m);
    for (let r = 0; r < 3; r++) { const yy = y - th + 9 + r * 9, ww = rx * (.28 + r * .24); for (let x = -ww; x <= ww; x++) { const dy = Math.round(yy + Math.cos(x / ww * 1.4) * 4 + (Math.floor((x + 60) / 5) % 2)); q.rect(Math.round(cx + x), dy, 1, 2, g.d, [g.m, g.l]); if (x < ww * .3) q.rect(Math.round(cx + x), dy - 3, 1, 2, g.l, [g.m]); } }
    q.poly([[cx - 1, y - th + 2], [cx - 3, y - th + 9], [cx - 8, y - th + 13], [cx - 3, y - th + 12]], g.h, g.all);
    q.poly([[cx + rx * .4, y - 6], [cx + rx + 2, y + 6], [cx + rx, y + 20], [cx + rx * .5, y + 20]], g.d, [g.m, g.l]);
  }));
  return p.canvas();
}
function roundTree() {
  const p = new Px(54, 60), g = ramp('#2b7a3c', '#4fae49', '#86d158', '#c8ef84');
  p.layer(q => { q.rect(23, 42, 9, 15, '#7e452e'); q.rect(23, 42, 3, 15, '#a9673f'); q.rect(20, 54, 15, 3, '#7e452e'); });
  p.layer(q => { [[27, 18, 17, 15], [14, 28, 12, 12], [40, 28, 12, 12], [27, 34, 17, 12]].forEach(a => q.ell(...a, g.m)); q.ell(32, 40, 18, 7, g.d, [g.m]); q.ell(45, 30, 7, 12, g.d, [g.m]); [[21, 13, 9, 6], [10, 24, 6, 5], [27, 27, 8, 5]].forEach(a => q.ell(...a, g.l, [g.m])); q.ell(18, 10, 4, 2.4, g.h, [g.l]); [[30, 9], [37, 20], [16, 33], [34, 34]].forEach(([x, y]) => q.map(x, y, ['.d.d', 'd.d.'], { d: g.d })); [[33, 16], [12, 30], [25, 38], [41, 26], [22, 20]].forEach(([x, y]) => { q.ell(x, y, 2.2, 2.2, C.red.m); q.put(x - 1, y - 1, C.red.h); }); });
  return p.canvas();
}
function bush(c1 = '#ffe14d', c2 = '#fff7b0') {
  const p = new Px(42, 32), g = ramp('#1f6b46', '#35944f', '#66c464', '#a8e47c'); seed = c1.charCodeAt(2);
  p.layer(q => { for (let i = 0; i < 15; i++) { const x = 5 + i * 2.2, t = 14 - Math.sin(i / 14 * Math.PI) * 10 + ri(-2, 2); q.poly([[x - 3, 29], [x + 4, 29], [x + (i - 7) * .9, t]], i % 3 ? g.m : g.l); } for (let i = 0; i < 9; i++) { const x = 7 + i * 3.4; q.poly([[x - 2, 30], [x + 3, 30], [x + (i - 4), 18 + i % 2 * 3]], i % 2 ? g.d : g.l); } }, '#175239');
  for (let i = 0; i < 9; i++) { const x = 5 + (i * 11) % 30, y = 5 + (i * 7) % 17 + (Math.abs(x - 19) > 11 ? 5 : 0); p.map(x, y, ['.a.', 'aba', '.a.'], { a: c1, b: '#e8932c' }); p.set(x, y + 1, c2); }
  return p.canvas();
}
function rock() { const p = new Px(28, 22), g = C.grey; p.layer(q => { q.blob([[4, 18], [5, 8], [13, 3], [22, 6], [25, 17], [15, 20]], g.m); q.blob([[14, 12], [25, 8], [26, 19], [12, 20]], g.d, [g.m]); q.blob([[7, 8], [13, 4], [18, 6], [12, 11]], g.h, [g.m]); q.blob([[5, 11], [9, 9], [8, 16]], g.l, [g.m]); }); p.map(3, 18, ['g.g..g', 'gggggg'], { g: G.x }); return p.canvas(); }
function stump() { const p = new Px(30, 24); p.layer(q => { q.rect(4, 8, 22, 12, '#8a5233'); q.rect(4, 8, 5, 12, '#b1764a'); q.rect(20, 8, 6, 12, '#643726'); q.poly([[4, 17], [1, 21], [9, 21]], '#8a5233'); q.poly([[26, 17], [29, 21], [21, 21]], '#643726'); q.ell(15, 8, 12, 5, '#e8c08a'); q.ell(15, 8, 8, 3, '#c9945c'); q.ell(15, 8, 6, 2, '#e8c08a'); q.ell(15, 8, 2, 1, '#c9945c'); }); return p.canvas(); }
function mush() { const p = new Px(22, 18); p.layer(q => { q.rect(7, 8, 5, 8, '#fbeec0'); q.rect(10, 8, 2, 8, '#d9bd86'); q.ell(9, 6, 8, 4.6, '#e87840'); q.ell(6, 4, 3, 1.6, '#ffc08a'); q.rect(11, 5, 2, 2, '#fff2d6'); }); p.layer(q => { q.rect(16, 13, 3, 4, '#fbeec0'); q.ell(17, 12, 4, 2.4, '#e87840'); q.rect(15, 11, 2, 1, '#ffc08a'); }); return p.canvas(); }
function fence(n) { const p = new Px(n * 14 + 6, 24); p.layer(q => { q.rect(2, 9, n * 14 + 1, 4, '#b5622f'); q.rect(2, 9, n * 14 + 1, 1, '#e69a55'); }); for (let i = 0; i <= n; i++) p.layer(q => { const x = 1 + i * 14 - (i === n ? 3 : 0); q.rect(x, 4, 7, 17, '#b5622f'); q.rect(x, 4, 2, 17, '#e08a48'); q.rect(x + 5, 6, 2, 15, '#7e3d24'); q.ell(x + 3, 4, 3.6, 2.2, '#f3b272'); }); return p.canvas(); }
function crate() { const p = new Px(26, 28); p.layer(q => { q.rect(2, 2, 22, 24, '#b5622f'); q.rect(2, 2, 22, 8, '#f0a35c'); q.rect(2, 10, 22, 2, '#7e3d24'); q.rect(4, 13, 18, 11, '#d47f41'); q.poly([[4, 22], [18, 13], [22, 13], [22, 15], [8, 24], [4, 24]], '#f0a35c'); q.rect(4, 4, 18, 1, '#ffd08a'); }); return p.canvas(); }

/* ---------- Taman bunga ---------- */
/* satu baris bunga; tiap baris jadi benda sendiri supaya karakter bisa lewat di depannya */
function flowers(kind, n, cols, sd) {
  const H = { matahari: 38, mawar: 25, tulip: 21, lavender: 20, aster: 13 }[kind], gap = { matahari: 12, mawar: 11, tulip: 8, lavender: 6, aster: 7 }[kind], p = new Px(n * gap + 8, H), g = C.green; seed = sd;
  for (let i = 0; i < n; i++) p.layer(q => {
    const x = 6 + i * gap + ri(-1, 1), t = (kind === 'aster' ? 4 : 6) + ri(0, 3), k = cols[i % cols.length];
    if (kind === 'mawar') { q.ell(x, H - 8, 6, 7, g.m); q.ell(x - 2, H - 11, 3, 3, g.l, [g.m]); q.ell(x + 2, H - 4, 4, 3, g.d, [g.m]); [[-3, -14], [3, -12], [0, -7], [4, -5], [-4, -5]].forEach(([a, b]) => { q.ell(x + a, H + b, 2.4, 2.2, k.m); q.put(x + a - 1, H + b - 1, k.h); q.put(x + a, H + b, k.d); }); return; }
    q.rect(x, t + 3, kind === 'matahari' ? 2 : 1, H - t - 4, g.m); q.poly([[x, H - 1], [x - 4, H - 7], [x + 1, H - 5]], g.l); q.poly([[x + 1, H - 1], [x + 5, H - 8], [x + 1, H - 6]], g.d);
    if (kind === 'matahari') { q.ell(x + .5, t + 1, 6, 6, k.m); for (let j = 0; j < 8; j++) { const a = j * .785; q.rect(Math.round(x + .5 + Math.cos(a) * 5.4), Math.round(t + 1 + Math.sin(a) * 5.4), 1, 1, k.h); } q.ell(x + .5, t + 1, 3, 3, '#7a4526'); q.put(x, t, '#b9713f'); q.poly([[x, H - 14], [x - 6, H - 19], [x, H - 17]], g.l); }
    if (kind === 'tulip') { q.rect(x - 2, t - 2, 5, 5, k.m); q.rect(x - 2, t - 3, 1, 2, k.l); q.rect(x, t - 3, 1, 2, k.l); q.rect(x + 2, t - 3, 1, 2, k.m); q.rect(x - 2, t - 1, 1, 3, k.h); q.rect(x + 2, t - 1, 1, 4, k.d); }
    if (kind === 'lavender') for (let j = 0; j < 9; j++) { q.put(x + (j % 2 ? 1 : -1), t - 3 + j, k.l); q.put(x, t - 3 + j, j % 3 ? k.m : k.h); }
    if (kind === 'aster') { q.map(x - 2, t - 3, ['.a.a.', 'aabaa', '.bbb.', 'aabaa', '.a.a.'], { a: k.l, b: '#ffd35a' }); }
  }, '#1d4a35');
  return p.canvas();
}
/* gapura mawar rambat */
function arch() {
  const p = new Px(76, 84), W = C.white, g = C.green;
  p.layer(q => { q.ell(38, 34, 32, 31, W.m); q.ell(38, 34, 24, 23, null, W.all); q.rect(0, 35, 76, 40, null); q.rect(6, 33, 8, 49, W.m); q.rect(62, 33, 8, 49, W.m); q.rect(6, 33, 2, 49, '#ffffff'); q.rect(68, 33, 2, 49, W.d); for (let y = 38; y < 80; y += 8) { q.rect(6, y, 8, 1, W.d); q.rect(62, y, 8, 1, W.d); } });
  seed = 41; p.layer(q => { for (let i = 0; i < 46; i++) { const a = Math.PI * (1 + i / 45), x = 38 + Math.cos(a) * (28 + ri(-3, 4)), y = 34 + Math.sin(a) * (27 + ri(-3, 4)); q.ell(x, y, 3.4, 3, [g.m, g.l, g.d][i % 3]); } for (let i = 0; i < 16; i++) { q.ell(10 + ri(-4, 4), 34 + i * 2.6, 3.4, 2.6, [g.m, g.d, g.l][i % 3]); if (i < 12) q.ell(66 + ri(-4, 4), 34 + i * 3, 3.4, 2.6, [g.d, g.m, g.l][i % 3]); } }, '#175239');
  const bl = (x, y, k) => { p.ell(x, y, 2.6, 2.4, k.m); p.put(x - 1, y - 1, k.h); p.put(x, y, k.d); };
  for (let i = 0; i < 15; i++) { const a = Math.PI * (1.02 + i / 14.6); bl(38 + Math.cos(a) * (28 + (i % 2 ? 3 : -2)), 34 + Math.sin(a) * (27 + (i % 2 ? 3 : -2)), [C.red, C.rose, C.white][i % 3]); } [[9, 42], [13, 52], [7, 61], [12, 70], [66, 44], [63, 55], [69, 64]].forEach(([x, y], i) => bl(x, y, [C.rose, C.red, C.white][i % 3]));
  return p.canvas();
}
/* tanaman rambat berbunga yang menutupi tebing di belakang taman */
function vines() {
  const w = 196, p = new Px(w, 50), g = C.green; seed = 63;
  p.layer(q => { for (let i = 0; i < 150; i++) { const x = ri(4, w - 5), m = 40 - Math.abs(x - w / 2) * .1 - (Math.floor(x / 9) % 3) * 6; q.ell(x, ri(4, Math.max(8, m)), 4, 3.2, [g.m, g.d, g.m, g.l][i % 4]); } }, '#175239');
  for (let i = 0; i < 46; i++) { const x = ri(6, w - 8), y = ri(5, 34); if (!g.all.includes(p.get(x, y))) continue; const k = [C.rose, C.white, C.plum, C.rose][i % 4]; p.ell(x, y, 2.2, 2, k.m); p.put(x - 1, y - 1, k.h); p.put(x, y, C.gold.l); }
  return p.canvas();
}
function picket(n) { const p = new Px(n * 7 + 4, 18), W = C.white; p.layer(q => { q.rect(1, 6, n * 7, 2, W.m); q.rect(1, 12, n * 7, 2, W.d); for (let i = 0; i < n; i++) { q.rect(2 + i * 7, 3, 4, 14, W.m); q.rect(2 + i * 7, 3, 1, 14, '#ffffff'); q.rect(3 + i * 7, 2, 2, 1, '#ffffff'); } }, '#6d7391'); return p.canvas(); }
/* meja bundar kafe dengan teko dan cangkir, plus bangku kecil */
function cafe() {
  const p = new Px(52, 42);
  p.layer(q => { q.rect(23, 20, 6, 17, '#7e452e'); q.rect(23, 20, 2, 17, '#a9673f'); q.ell(26, 37, 11, 3.4, '#7e452e'); q.ell(25, 36, 8, 1.8, '#a9673f'); });
  p.layer(q => { q.ell(26, 20, 24, 10, '#94572f'); q.ell(26, 17.5, 24, 10, '#eab574'); q.ell(26, 17.5, 21, 8, '#f6cf94'); q.ell(26, 17.5, 15, 5.6, '#ffffff'); q.ell(26, 17.5, 13, 4.6, '#ffe1ea'); });
  p.layer(q => { q.ell(26, 13, 5.4, 4.6, C.teal.m); q.ell(24, 11, 2, 1.6, C.teal.h); q.rect(23, 8, 6, 2, C.teal.l); q.rect(25, 6, 2, 2, C.gold.l); q.poly([[31, 14], [36, 9], [37, 11], [32, 17]], C.teal.m); q.rect(19, 11, 2, 1, C.teal.d); q.rect(18, 12, 1, 3, C.teal.d); q.rect(19, 15, 2, 1, C.teal.d); });
  for (const [x, y] of [[10, 18], [41, 19]]) p.layer(q => { q.ell(x, y + 1, 4, 1.8, '#ffffff'); q.rect(x - 2, y - 2, 5, 3, '#ffffff'); q.rect(x - 1, y - 2, 3, 1, '#b5622f'); }, '#6d7391');
  p.layer(q => { q.ell(26, 23, 5, 2, '#ffffff'); q.rect(23, 20, 3, 3, '#e8a62c'); q.rect(27, 20, 3, 3, C.rose.m); q.rect(23, 20, 3, 1, '#ffd35a'); q.rect(27, 20, 3, 1, '#ffd6d2'); }, '#6d7391');
  return p.canvas();
}
function stool() { const p = new Px(22, 18); p.layer(q => { q.rect(4, 7, 3, 9, '#7e452e'); q.rect(15, 7, 3, 9, '#643726'); q.rect(10, 8, 2, 9, '#7e452e'); }); p.layer(q => { q.ell(11, 6, 9, 4, C.rose.d); q.ell(11, 5, 9, 3.6, C.rose.m); q.ell(9, 4, 5, 1.6, C.rose.l); }); return p.canvas(); }
function boardObj() { const p = new Px(52, 48); p.layer(q => { q.rect(6, 8, 5, 38, '#7e452e'); q.rect(41, 8, 5, 38, '#643726'); }); p.layer(q => { q.rect(2, 10, 48, 26, '#8a5233'); q.rect(4, 12, 44, 22, '#d99a5c'); }); p.layer(q => { q.poly([[26, 1], [51, 10], [1, 10]], C.red.m); q.poly([[26, 1], [28, 3], [6, 10], [1, 10]], C.red.h); }); [[7, 14, '#fff8e6', '#cf2f3f'], [21, 16, '#ffe9a0', '#2f458a'], [35, 14, '#d8f3d0', '#cf2f3f'], [8, 25, '#d6e8ff', '#35944f'], [23, 27, '#fff8e6', '#cf2f3f']].forEach(([x, y, c, n]) => { p.rect(x, y, 10, 8, c); p.rect(x + 2, y + 3, 6, 1, C.grey.m); p.rect(x + 2, y + 5, 4, 1, C.grey.m); p.set(x + 5, y, n); }); return p.canvas(); }
function desk(on, v) {
  const p = new Px(56, 36);
  p.layer(q => { q.rect(3, 12, 50, 10, '#eab574'); q.rect(3, 12, 50, 1, '#ffdca6'); q.rect(3, 21, 50, 2, '#a5622f'); q.rect(4, 23, 48, 11, '#c17a42'); q.rect(4, 23, 48, 1, '#8a4f2c'); q.rect(36, 25, 14, 8, '#d99250'); q.rect(41, 28, 4, 1, '#5d3022'); q.rect(8, 25, 24, 8, '#a86236'); });
  p.layer(q => { q.poly([[17, 4], [35, 4], [37, 16], [15, 16]], on ? '#5a6a9c' : '#6d7391'); q.rect(17, 4, 18, 1, on ? '#d9f6ff' : '#a3abc2'); q.ell(26, 10, 2, 2, on ? '#9ff3ff' : '#a3abc2'); q.rect(14, 16, 24, 2, '#3f4666'); });
  if (v === 0) { p.layer(q => { q.rect(41, 13, 8, 5, C.red.m); q.rect(42, 10, 8, 4, C.navy.l); q.rect(41, 13, 8, 1, C.red.h); }); }
  if (v === 1) { p.layer(q => { q.rect(42, 11, 6, 7, C.white.m); }); [[43, 5, C.red.l], [45, 4, C.gold.l], [47, 6, C.green.l]].forEach(([x, y, c]) => p.rect(x, y, 1, 6, c)); }
  if (v === 2) { p.layer(q => { q.rect(43, 11, 6, 7, C.gold.m); q.rect(43, 11, 2, 7, C.gold.h); }); }
  if (v === 3) { p.layer(q => { q.rect(43, 13, 6, 5, '#b5622f'); q.ell(46, 9, 4.5, 4, C.green.m); q.ell(45, 8, 2, 1.6, C.green.h); }); }
  return p.canvas();
}
function rack() { const p = new Px(64, 40); p.layer(q => { q.rect(6, 6, 4, 32, C.grey.d); q.rect(54, 6, 4, 32, C.grey.d); q.rect(6, 6, 1, 32, C.grey.l); q.rect(54, 6, 1, 32, C.grey.l); q.rect(3, 36, 10, 3, C.grey.d); q.rect(51, 36, 10, 3, C.grey.d); }); p.layer(q => { q.rect(1, 13, 62, 2, C.grey.h); }); for (const [x, h, c] of [[4, 20, C.red], [10, 14, C.navy], [49, 14, C.navy], [55, 20, C.red]]) p.layer(q => { q.rect(x, 14 - h / 2, 5, h, c.m); q.rect(x, 14 - h / 2, 1, h, c.h); }); return p.canvas(); }
function bench() { const p = new Px(44, 22); p.layer(q => { q.rect(6, 12, 4, 8, C.grey.d); q.rect(34, 12, 4, 8, C.grey.d); }); p.layer(q => { q.rect(3, 5, 38, 6, C.red.m); q.rect(3, 5, 38, 2, C.red.l); q.rect(3, 11, 38, 3, C.red.d); }); return p.canvas(); }
function dumb() { const p = new Px(22, 12); p.layer(q => { q.rect(6, 5, 10, 2, C.grey.h); q.rect(2, 2, 5, 8, C.dark.m); q.rect(15, 2, 5, 8, C.dark.m); q.rect(2, 2, 1, 8, C.dark.h); q.rect(15, 2, 1, 8, C.dark.h); }); return p.canvas(); }
function rehal() { const p = new Px(34, 28); p.layer(q => { q.poly([[5, 26], [10, 26], [27, 12], [23, 12]], '#8a4f2c'); q.poly([[29, 26], [24, 26], [7, 12], [11, 12]], '#b9713f'); }); p.layer(q => { q.poly([[2, 7], [15, 11], [17, 13], [17, 17], [2, 13]], '#fffaf0'); q.poly([[32, 7], [19, 11], [17, 13], [17, 17], [32, 13]], '#efe3c8'); q.line(2, 14, 16, 18, C.green.m); q.line(32, 14, 18, 18, C.green.d); q.line(4, 9, 14, 12, '#b9a988'); q.line(4, 11, 14, 14, '#b9a988'); q.line(20, 13, 30, 10, '#b9a988'); q.line(20, 15, 30, 12, '#b9a988'); }); return p.canvas(); }
function lantern() { const p = new Px(16, 42); p.layer(q => { q.rect(7, 14, 3, 25, '#643726'); q.rect(4, 37, 9, 3, C.grey.d); }); p.layer(q => { q.rect(4, 5, 9, 10, C.gold.l); q.rect(6, 7, 5, 6, C.gold.h); q.rect(2, 3, 13, 2, C.dark.m); q.rect(5, 1, 7, 2, C.dark.m); q.rect(4, 15, 9, 1, C.dark.m); }); return p.canvas(); }
function sofa() { const p = new Px(56, 30); p.layer(q => { q.rect(4, 3, 48, 16, C.teal.m); q.rect(4, 3, 48, 3, C.teal.l); q.rect(27, 5, 1, 12, C.teal.d); }); p.layer(q => { q.rect(6, 15, 44, 7, C.teal.l); q.rect(6, 22, 44, 4, C.teal.d); q.rect(27, 15, 1, 7, C.teal.d); }); p.layer(q => { q.rect(1, 10, 7, 17, C.teal.m); q.rect(48, 10, 7, 17, C.teal.m); q.rect(1, 10, 7, 2, C.teal.h); q.rect(48, 10, 7, 2, C.teal.h); }); return p.canvas(); }

/* Susunan benda: [gambar, x tengah, y dasar, kotak tabrakan lebar x tinggi] */
const TEH = [[241, 229, 'right'], [311, 229, 'left'], [276, 212, 'down']];
const SEATS = [[412, 153], [508, 153], [412, 230], [508, 230]];
function makeProps() {
  const A = pine(1), B = pine(0), R = roundTree(), by = bush(), bp = bush('#ff8fb0', '#ffe1ea'), bw = bush('#ffffff', '#ffffff'), rk = rock(), st = stump(), mu = mush(), cr = crate(), la = lantern(), o = [];
  const add = (im, x, y, w = 0, h = 8) => o.push({ im, x, y, w, h });
  /* hutan di atas tebing dan di tepi */
  [[14, 52], [46, 44], [76, 54], [108, 46], [140, 55], [386, 48], [418, 55], [452, 45], [484, 56], [516, 46], [548, 55], [578, 48]].forEach(([x, y], i) => add(i % 3 === 1 ? B : A, x, y, 0));
  [[176, 50], [356, 52]].forEach(([x, y]) => add(R, x, y, 0));
  [[10, 142], [26, 176], [8, 212], [30, 244], [10, 284], [30, 320], [12, 356], [46, 366], [22, 400], [70, 402], [582, 150], [576, 186], [584, 224], [577, 262], [584, 300]].forEach(([x, y], i) => add(i % 4 === 2 ? B : A, x, y, 24, 12));
  /* taman bunga */
  add(vines(), 274, 104); add(arch(), 276, 122); o.push({ im: null, x: 247, y: 122, w: 8, h: 6, blok: 1 }, { im: null, x: 305, y: 122, w: 8, h: 6, blok: 1 });
  for (const [x, i] of [[215, 0], [337, 1]]) { add(flowers('matahari', 5, [C.gold], 3 + i), x, 119, 62, 14); add(flowers(i ? 'mawar' : 'tulip', i ? 5 : 7, i ? [C.red, C.white, C.rose] : [C.red, C.gold, C.rose], 8 + i), x, 133, 62, 14); add(flowers(i ? 'aster' : 'lavender', i ? 8 : 9, i ? [C.white, C.rose, C.gold] : [C.plum], 14 + i), x, 146, 62, 14); add(picket(9), x, 156, 62, 8); }
  add(boardObj(), 152, 158, 44, 8);
  add(la, 252, 158, 8, 6); add(la, 300, 158, 8, 6);
  add(cafe(), 276, 232, 34, 14); TEH.forEach(([x, y]) => add(stool(), x, y - 1, 6, 4));
  add(rack(), 112, 268, 58, 8); add(bench(), 92, 308, 40, 8); add(dumb(), 136, 304); add(dumb(), 138, 314);
  add(rehal(), 102, 180, 26, 6); add(bw, 48, 162, 0); add(bp, 152, 206, 30, 8); add(la, 62, 204, 8, 6);
  SEATS.forEach(([x, y], i) => o.push({ desk: i, ims: [desk(0, i), desk(1, i)], im: null, x, y: y + 20, w: 52, h: 14 }));
  add(cr, 352, 284, 24, 14); add(cr, 338, 298, 24, 14); add(sofa(), 344, 338, 52, 14);
  add(fence(5), 146, 372, 74, 8); add(fence(4), 216, 372, 60, 8); add(fence(5), 362, 376, 74, 8);
  [[196, 398], [420, 398], [330, 396]].forEach(([x, y]) => add(by, x, y, 34, 8)); add(bp, 120, 398, 34, 8); add(R, 236, 404, 14, 8); add(R, 566, 344, 14, 8); add(R, 562, 402, 14, 8); add(A, 528, 406, 20, 8); add(bw, 384, 402, 34, 8); add(bp, 470, 400, 34, 8);
  add(rk, 186, 332, 22, 8); add(st, 214, 322, 24, 8); add(mu, 160, 334, 0); add(mu, 554, 128, 0); add(rk, 398, 322, 22, 8); add(st, 402, 366, 24, 8); add(mu, 52, 218, 0); add(rk, 150, 238, 22, 8); add(mu, 192, 178, 0); add(by, 552, 312, 30, 8); add(flowers('tulip', 6, [C.rose, C.white], 21), 186, 306, 44, 8); add(flowers('aster', 6, [C.white, C.gold], 22), 236, 334, 40, 6); add(flowers('lavender', 7, [C.plum], 23), 332, 366, 40, 8); add(flowers('tulip', 5, [C.gold, C.red], 24), 176, 134, 0); add(flowers('aster', 5, [C.rose], 25), 118, 132, 0);
  return o;
}
/* kotak yang tidak bisa diinjak */
function makeBlocks(props) {
  const b = props.filter(p => p.w).map(p => [p.x - p.w / 2, p.y - p.h, p.w, p.h]);
  b.push([0, 0, WW, 104], [412, 315, 48, 48], [496, 315, 48, 48], [458, 332, 40, 31]);
  return b;
}
