/* Mesin piksel + semua karakter. Semua gambar di sini digambar lewat kode, tidak ada aset dari game lain. */
const INK = '#1c1626';

/* Kanvas piksel kecil: tiap sel berisi warna hex atau null. */
class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.d[y * this.w + x]; }
  set(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  /* on = daftar warna yang boleh ditimpa; dipakai untuk bayangan dan kilau supaya tidak keluar bentuk */
  put(x, y, c, on) { if (!on || on.includes(this.get(x, y))) this.set(x, y, c); }
  rect(x, y, w, h, c, on) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.put(i, j, c, on); return this; }
  ell(cx, cy, rx, ry, c, on) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < .985) this.put(x, y, c, on);
    return this;
  }
  poly(pts, c, on) {
    const ys = pts.map(p => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length], t = y + .5;
        if ((y1 <= t && y2 > t) || (y2 <= t && y1 > t)) xs.push(x1 + (t - y1) / (y2 - y1) * (x2 - x1));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) this.put(x, y, c, on);
    }
    return this;
  }
  line(x1, y1, x2, y2, c, on) {
    const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
    for (let i = 0; i <= n; i++) this.put(Math.round(x1 + (x2 - x1) * i / n), Math.round(y1 + (y2 - y1) * i / n), c, on);
    return this;
  }
  /* pola kecil dari teks: satu huruf satu piksel */
  map(x, y, rows, pal) { rows.forEach((r, j) => [...r].forEach((k, i) => { if (pal[k]) this.set(x + i, y + j, pal[k]); })); return this; }
  outline(c = INK) {
    const o = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++)
      if (!this.get(x, y) && (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1))) o.push([x, y]);
    o.forEach(([x, y]) => this.set(x, y, c));
    return this;
  }
  blit(s, x = 0, y = 0, flip) { for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const c = s.get(flip ? s.w - 1 - i : i, j); if (c) this.set(x + i, y + j, c); } return this; }
  layer(fn, line = INK, x = 0, y = 0) { const l = new Px(this.w, this.h); fn(l); if (line) l.outline(line); return this.blit(l, x, y); }
  canvas(flip) {
    const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
    const g = c.getContext('2d'), im = g.createImageData(this.w, this.h);
    this.d.forEach((k, i) => {
      if (!k) return;
      const x = i % this.w, o = ((i - x) + (flip ? this.w - 1 - x : x)) * 4, n = parseInt(k.slice(1), 16);
      im.data[o] = n >> 16; im.data[o + 1] = n >> 8 & 255; im.data[o + 2] = n & 255; im.data[o + 3] = 255;
    });
    g.putImageData(im, 0, 0); return c;
  }
}

/* Tangga warna: d gelap, m dasar, l terang, h kilau */
const ramp = (d, m, l, h) => ({ d, m, l, h, all: [d, m, l, h] });
const C = {
  skin: ramp('#d98a63', '#f6c095', '#ffdcb8', '#fff0dc'),
  tan: ramp('#a85f3c', '#d99463', '#f0b482', '#ffd3a6'),
  black: ramp('#1f1c35', '#34325a', '#50538a', '#8189c4'),
  brown: ramp('#4d2720', '#7e412c', '#ad6238', '#e39a58'),
  chest: ramp('#6b2a22', '#a5432b', '#d56a37', '#ffa65c'),
  blond: ramp('#b06a1c', '#eab22e', '#ffda4f', '#fff3a0'),
  plum: ramp('#43285e', '#6f4394', '#9a68c4', '#cfa2ee'),
  teal: ramp('#17545c', '#23858a', '#43b8b0', '#9aeedb'),
  navy: ramp('#1e2a57', '#2f458a', '#4a6cc0', '#86a9ee'),
  red: ramp('#8c1d33', '#cf2f3f', '#f25a4f', '#ff9b7d'),
  white: ramp('#a9b2cc', '#e3e8f3', '#ffffff', '#ffffff'),
  rose: ramp('#b04a68', '#e67a8e', '#ffa9ae', '#ffd6d2'),
  green: ramp('#1f5e3b', '#35944f', '#66c464', '#b2ee8b'),
  gold: ramp('#a5641b', '#e8a62c', '#ffd35a', '#fff2ad'),
  grey: ramp('#474a63', '#737993', '#a3abc2', '#d5dbe8'),
  dark: ramp('#23213a', '#38365a', '#565582', '#7d7fb0'),
  night: ramp('#181126', '#30233f', '#54406b', '#9a7fb8'),
  wine: ramp('#5e1740', '#9c2862', '#cf4a8a', '#f590bd'),
  pale: ramp('#d9a5a8', '#f8dcd2', '#fff1ea', '#ffffff'),
  orange: ramp('#a8431c', '#e87428', '#ffa246', '#ffd08a')
};

/* Tokoh. hair = bentuk rambut/penutup kepala, top = baju, legs = celana/rok */
const CAST = {
  sari: { hair: 'bob', hc: C.chest, skin: C.skin, top: 'blazer', tc: C.teal, ac: C.gold, legs: C.dark, skirt: 1, eye: '#1f8a80', girl: 1, glasses: 0, hold: 'clip' },
  luna: { hair: 'long', hc: C.night, tip: C.wine, skin: C.pale, top: 'coat', tc: C.white, ac: C.dark, trim: C.navy, legs: C.dark, skirt: 1, eye: '#9a55c4', girl: 1, still: 1 },
  coach: { hair: 'chad', hc: C.brown, skin: C.tan, top: 'tank', tc: C.dark, ac: C.white, legs: C.red, eye: '#3a2320', brow: 1, big: 1, chad: 1, whistle: 1 },
  riset: { hair: 'wavy', hc: C.plum, skin: C.skin, top: 'coat', tc: C.white, ac: C.plum, legs: C.navy, eye: '#7442a8', girl: 1, glasses: 1 },
  desain: { hair: 'beret', hc: C.blond, skin: C.skin, top: 'apron', tc: C.rose, ac: C.white, legs: C.brown, eye: '#2f6fc0', hat: C.rose },
  kode: { hair: 'hood', hc: C.green, skin: C.skin, top: 'hoodie', tc: C.green, ac: C.gold, legs: C.dark, eye: '#2b7a3c', phones: 1 },
  data: { hair: 'pony', hc: C.brown, skin: C.tan, top: 'vest', tc: C.orange, ac: C.white, legs: C.grey, eye: '#7a4312', girl: 1 }
};

const SW = 40, SH = 48;

/* ujung rambut berubah warna perlahan dari atas ke bawah */
function tint(q, k) { if (k.tip) for (let y = 22; y < SH; y++) for (let x = 0; x < SW; x++) { const c = q.get(x, y), i = k.hc.all.indexOf(c); if (i >= 0 && (y > 28 || (y > 25 && (x + y) % 2))) q.set(x, y, k.tip.all[i]); } }

/* ---------- Badan ---------- */
function drawBody(p, k, dir, f, pose) {
  const T = k.tc, L = k.legs, S = k.skin, side = dir === 'side', back = dir === 'up';
  const st = f === 1 ? 1 : f === 3 ? -1 : 0, w = k.chad ? 9.5 : k.big ? 8 : k.girl ? 6.5 : 7;
  /* rambut panjang jatuh di belakang badan */
  if (k.hair === 'long' && !back) p.layer(q => { side ? q.blob([[8, 14], [20, 12], [18, 30], [14, 41], [4, 40], [6, 28]], k.hc.d) : q.blob([[7, 14], [33, 14], [35, 28], [35, 39], [28, 41], [12, 41], [5, 39], [5, 28]], k.hc.d); tint(q, k); });
  /* kaki */
  p.layer(q => {
    const leg = (x, dy) => { q.rect(x, 38, 4, 5 - Math.abs(dy), k.skirt ? S.m : L.m); q.rect(x, 38, 1, 5, k.skirt ? S.d : L.d, [k.skirt ? S.m : L.m]); q.rect(x - (side ? 0 : 0), 42 - Math.abs(dy), side ? 5 : 4, 2, k.top === 'track' ? '#f4f6ff' : '#4a2b2b'); };
    if (pose === 'teh' || pose === 'sruput') { if (side) { q.rect(17, 38, 10, 3, k.skirt ? S.m : L.m); q.rect(24, 40, 3, 4, k.skirt ? S.d : L.d); q.rect(24, 43, 5, 2, '#4a2b2b'); } else { q.rect(15, 38, 4, 4, k.skirt ? S.m : L.m); q.rect(21, 38, 4, 4, k.skirt ? S.m : L.m); } }
    else if (side) { leg(18 - st * 3, st < 0 ? 0 : st); leg(18 + st * 3, st > 0 ? 0 : st); }
    else { leg(15, st > 0 ? 1 : 0); leg(21, st < 0 ? 1 : 0); }
  });
  /* badan */
  p.layer(q => {
    q.poly([[20 - w + 2, 29], [20 + w - 2, 29], [20 + w, 38], [20 - w, 38]], T.m);
    q.rect(20 - w, 36, 2 * w, 3, T.m);
    q.poly([[20 - w, 29], [20 - w + 3, 29], [20 - w + 3, 39], [20 - w, 39]], T.d, [T.m]);
    q.rect(20 + w - 4, 30, 2, 7, T.l, [T.m]);
    if (k.skirt) { q.poly([[20 - w + 1, 35], [20 + w - 1, 35], [20 + w + 1.5, 41], [20 - w - .5, 41]], L.m); q.rect(20 - w, 39, 2 * w + 1, 2, L.d, [L.m]); q.rect(23, 36, 2, 4, L.l, [L.m]); }
    if (back) { if (k.top === 'track') { q.rect(17, 31, 6, 1, '#ffffff'); q.rect(18, 33, 4, 1, '#ffffff'); } if (k.top === 'coat') q.rect(20, 34, 1, 5, T.d); return; }
    const cx = side ? 23 : 20;
    if (k.top === 'blazer' || k.top === 'jacket') {
      q.poly([[cx - 3, 29], [cx + 3, 29], [cx, 35]], C.white.l); q.rect(cx - 1, 30, 2, 4, k.top === 'blazer' ? C.rose.m : C.gold.m);
      q.line(cx - 3, 29, cx - 1, 35, T.l); q.line(cx + 2, 29, cx + 1, 35, T.d); q.put(cx, 37, k.ac.l);
    }
    if (k.top === 'track') { q.rect(cx - 1, 29, 2, 10, '#ffffff'); q.rect(cx, 29, 1, 10, T.d); q.rect(cx - 5, 32, 3, 1, k.ac.m); q.rect(cx + 2, 32, 4, 1, k.ac.m); q.rect(20 - w, 38, 2 * w, 1, '#ffffff', T.all); }
    if (k.top === 'tank') { q.rect(20 - w, 29, 4, 5, S.m); q.rect(20 + w - 3, 29, 4, 5, S.m); q.poly([[cx - 4, 29], [cx + 4, 29], [cx, 33]], S.m); q.rect(cx, 33, 1, 3, T.d); q.rect(cx - 5, 35, 4, 1, T.d); q.rect(cx + 2, 35, 4, 1, T.d); }
    if (k.top === 'coat') { q.rect(cx - 2, 29, 4, 10, k.ac.m); q.rect(cx - 3, 29, 1, 10, T.d); q.rect(cx + 2, 29, 1, 10, T.d); q.rect(cx + 4, 34, 2, 2, k.ac.l); if (k.trim) { q.rect(20 - w, 37, 3, 2, k.trim.m); q.rect(20 + w - 3, 37, 3, 2, k.trim.m); q.rect(cx - 3, 29, 1, 10, k.trim.l); q.rect(cx + 2, 29, 1, 10, k.trim.m); q.rect(cx - 1, 30, 2, 2, C.grey.h); } }
    if (k.top === 'apron') { q.rect(cx - 4, 31, 8, 8, k.ac.m); q.rect(cx - 4, 31, 1, 8, k.ac.d); q.put(cx - 1, 34, C.red.l); q.put(cx + 1, 35, C.navy.l); q.put(cx, 36, C.gold.l); }
    if (k.top === 'hoodie') { q.rect(cx - 2, 30, 1, 4, k.ac.l); q.rect(cx + 1, 30, 1, 4, k.ac.l); q.rect(cx - 3, 35, 7, 2, T.d); }
    if (k.top === 'vest') { q.poly([[cx - 3, 29], [cx + 3, 29], [cx, 34]], C.white.l); q.rect(cx, 34, 1, 5, T.d); q.rect(cx + 2, 35, 3, 1, k.ac.l); }
  });
  /* lengan */
  const sl = k.top === 'tank' ? S : k.top === 'vest' || k.top === 'apron' ? C.white : T;
  const arm = (x, y, x2, y2) => p.layer(q => {
    const n = 6; for (let i = 0; i <= n; i++) { const ax = x + (x2 - x) * i / n, ay = y + (y2 - y) * i / n; q.rect(Math.round(ax) - 1, Math.round(ay) - 1, 3, 3, i > n - 1 ? S.m : sl.m); if (k.chad && i < 5) q.rect(Math.round(ax) - 2, Math.round(ay) - 1, 5, 3, sl.m); }
    q.line(x + 1, y, x2 + 1, y2 - 2, sl.l, [sl.m]); if (k.top === 'track') q.line(x, y - 1, x2, y2 - 2, '#ffffff', sl.all);
    q.rect(Math.round(x2) - 1, Math.round(y2) - 1, 3, 3, S.m); q.put(Math.round(x2) - 1, Math.round(y2) + 1, S.d);
  });
  const lx = 20 - w - .5, rx = 20 + w - .5;
  if (pose === 'type') { const b = f % 2; if (side) { arm(19, 31, 27, 35 - b); } else if (back) { arm(lx, 31, lx - 1, 34 - b); arm(rx, 31, rx + 1, 33 + b); } else { arm(lx, 31, 17, 37 - b); arm(rx, 31, 23, 36 + b); } }
  else if (pose === 'cheer') { const b = f % 2 * 2; arm(lx, 31, lx - 4, 25 - b); arm(rx, 31, rx + 4, 25 - b); }
  else if (pose === 'fish') { if (side) { arm(19, 31, 26, 33); arm(20, 32, 25, 35); } else { arm(lx, 31, 23, 35); arm(rx, 31, rx + 3, 33); } }
  else if (pose === 'teh' || pose === 'sruput') {
    const up = pose === 'sruput', cx = side ? 29 : 21, cy = up ? 28 : 34; if (!side) arm(lx, 31, 17, up ? 36 : 35); arm(side ? 19 : rx, 31, side ? 27 : 24, cy + 1);
    p.layer(q => { q.rect(cx - 2, cy - 2, 5, 4, '#ffffff'); q.rect(cx - 1, cy - 2, 3, 1, '#b5622f'); q.rect(cx - 2, cy + 1, 5, 1, C.teal.l); });
  }
  else if (pose === 'read') { p.layer(q => { q.rect(13, 32, 14, 8, C.green.d); q.rect(14, 32, 6, 7, '#fff8e6'); q.rect(20, 32, 6, 7, '#efe3c8'); }); arm(lx, 31, 14, 37); arm(rx, 31, 26, 37); }
  else if (pose === 'point' && side) arm(19, 31, 26, 31);
  else if (pose === 'point') { arm(lx, 31, lx - 1, 37); arm(rx, 31, rx + 5, 27 + f % 2); }
  else if (pose === 'hold') {
    p.layer(q => { q.rect(16, 30, 10, 9, C.brown.m); q.rect(17, 31, 8, 7, '#fff8e6'); q.rect(19, 29, 4, 2, C.gold.m); q.rect(18, 33, 6, 1, C.grey.m); q.rect(18, 35, 5, 1, C.grey.m); });
    arm(lx, 31, 16, 36); arm(rx, 31, 25, 36);
  }
  else if (side) arm(19, 31, 19 + st * 4, 37 - Math.abs(st));
  else { arm(lx, 31, lx - 1, 37 + st); arm(rx, 31, rx + 1, 37 - st); }
  if (k.whistle && !back) { const cx = side ? 24 : 20; p.line(cx - 3, 29, cx, 33, C.navy.d); p.line(cx + 3, 29, cx, 33, C.navy.d); p.rect(cx - 1, 33, 3, 2, C.gold.l); p.put(cx + 1, 34, C.gold.d); }
}

/* ---------- Kepala ---------- */
function drawHead(p, k, dir, blink, mood) {
  const H = k.hc, S = k.skin, side = dir === 'side', back = dir === 'up', st = k.hair;
  const hairShade = q => { /* cahaya datang dari kiri atas */
    q.ell(20, 27, 15, 7, H.d, [H.m]);
    q.ell(15, 11, 8, 4.5, H.l, [H.m]);
    q.ell(15, 13.5, 8.5, 4, H.m, [H.l]);
    q.ell(13, 9, 3.5, 1.6, H.h, [H.l]);
  };
  const strands = q => [[12, 8, 10, 14], [18, 5, 17, 11], [25, 6, 27, 12], [30, 11, 31, 18]].forEach(a => q.line(...a, H.d, [H.m, H.l]));

  const tintK = q => tint(q, k);
  /* rambut yang jatuh di belakang */
  if (!back) p.layer(q => {
    if (st === 'bob') { q.ell(20, 21, 14, 10, H.d); q.rect(7, 20, 27, 8, H.d); q.rect(6, 25, 5, 4, H.d); q.rect(30, 25, 5, 4, H.d); }
    if (st === 'wavy') { q.ell(20, 22, 14.5, 12, H.d); q.ell(8, 31, 4, 5, H.d); q.ell(32, 31, 4, 5, H.d); q.ell(9, 31, 2, 4, H.m); q.ell(31, 31, 2, 4, H.m); }
    if (st === 'pony' && side) { q.ell(6, 20, 5, 8, H.m); q.ell(5, 22, 2, 7, H.d, [H.m]); }
    if (st === 'pony' && !side) { q.ell(33, 22, 4.5, 8, H.m); q.ell(34, 24, 2, 6, H.d, [H.m]); }
    if (st === 'hijab') { q.ell(20, 28, 11, 7, H.d); }
  });

  p.layer(q => {
    if (st === 'hijab' || st === 'hood') {
      q.ell(20, 18, 13.5, 12.5, H.m); if (st === 'hijab') { q.poly([[8, 22], [32, 22], [29, 33], [20, 36], [11, 33]], H.m); }
      hairShade(q);
      if (back) { q.line(20, 7, 20, 28, H.d); q.ell(20, 32, 8, 3, H.m, [H.d]); return; }
      const fx = side ? 24.5 : 20;
      q.ell(fx, 21, side ? 8 : 9.8, 8.3, H.d); q.ell(fx + (side ? .5 : 0), 21.5, side ? 7 : 8.6, 7.3, S.m);
      if (st === 'hijab') { q.ell(fx, 15.4, side ? 6 : 7.6, 2, H.l); q.line(12, 31, 25, 28, H.l); q.line(14, 33, 27, 30, H.d); q.rect(26, 28, 2, 2, C.gold.l); }
      else { q.poly([[fx - 7, 15], [fx + 7, 15], [fx + 5, 20], [fx + 2, 17], [fx - 1, 21], [fx - 3, 17], [fx - 6, 21]], C.brown.m); q.poly([[fx - 5, 15], [fx + 1, 15], [fx - 2, 18]], C.brown.l); }
      return;
    }
    q.ell(20, 17, 13, 12, H.m);
    if (back) {
      if (st === 'bob') q.rect(7, 18, 27, 10, H.m);
      if (st === 'wavy') { q.rect(7, 18, 27, 13, H.m); q.ell(10, 32, 4, 3, H.m); q.ell(20, 33, 6, 3, H.m); q.ell(30, 32, 4, 3, H.m); }
      if (st === 'long') { q.blob([[7, 14], [33, 14], [34, 28], [35, 41], [28, 43], [12, 43], [5, 41], [6, 28]], H.m); q.line(14, 22, 12, 40, H.d); q.line(20, 24, 20, 41, H.d); q.line(27, 22, 28, 40, H.d); q.ell(20, 9, 8, 2, H.l, [H.m]); tintK(q); return; }
      if (st === 'messy') [[7, 16, 4, 20], [9, 24, 6, 29], [15, 27, 14, 32], [22, 28, 24, 32], [30, 24, 34, 28], [32, 14, 36, 17]].forEach(([x, y, a, b]) => q.poly([[x, y - 3], [x + 4, y + 2], [a, b]], H.m));
      hairShade(q); strands(q);
      if ((st === 'crew' || st === 'chad')) { q.ell(20, 26, 8, 3.5, S.d); q.ell(20, 27, 7, 3, S.m); }
      if (st === 'pony') { q.ell(20, 22, 5, 10, H.l); q.ell(20, 24, 3.5, 9, H.m); q.rect(17, 12, 7, 2, C.red.l); }
    } else {
      const fx = side ? 25 : 20, fr = side ? 7.6 : (st === 'crew' || st === 'chad') ? 10.8 : 9.6;
      hairShade(q);
      if (st === 'crew' || st === 'chad') { q.ell(20, 27, 14, 6, null, H.all); if (!side) { q.ell(8.5, 22.5, 2.6, 3.2, S.m); q.ell(31.5, 22.5, 2.6, 3.2, S.m); q.put(8, 23, S.d); q.put(32, 23, S.d); } else q.ell(17, 25, 7, 5, S.d); }
      q.ell(fx, 21.5, fr, 7.8, S.m); q.rect(fx - fr + 2 | 0, 27, fr * 2 - 4, 2, S.d, [S.m]);
      if (side) { q.ell(16, 22, 1.8, 2.4, S.m); q.put(16, 22, S.d); }
      /* poni */
      const hang = (pts, c = H.m) => q.poly(side ? pts.map(([x, y]) => [Math.min(x, 32.5), y]) : pts, c);
      if (st === 'bob') {
        hang([[fx - 10, 13], [fx + 10, 13], [fx + 10, 18], [fx + 7, 20], [fx + 5, 17], [fx + 1, 20], [fx - 2, 17], [fx - 6, 20], [fx - 10, 19]]);
        if (!side) { q.rect(7, 16, 4, 13, H.m); q.rect(30, 16, 4, 13, H.m); q.rect(7, 25, 4, 4, H.d); q.rect(30, 24, 4, 5, H.d); q.rect(8, 17, 1, 8, H.l); }
        else { q.rect(9, 18, 8, 11, H.m); q.rect(9, 25, 8, 4, H.d); q.rect(31, 15, 2, 9, H.m); }
        q.poly([[fx - 8, 13], [fx + 2, 13], [fx - 1, 16], [fx - 7, 17]], H.l); q.poly([[fx - 6, 12], [fx - 1, 12], [fx - 4, 14]], H.h);
      } else if (st === 'wavy') {
        hang([[fx - 10, 12], [fx + 10, 12], [fx + 10, 20], [fx + 6, 16], [fx + 1, 14], [fx - 3, 18], [fx - 7, 19], [fx - 10, 22]]);
        if (!side) { q.ell(8.5, 24, 2.8, 7, H.m); q.ell(31.5, 24, 2.8, 7, H.m); q.ell(8, 22, 1, 4, H.l); } else { q.ell(13, 24, 5, 9, H.m); q.ell(12, 22, 2, 5, H.l); }
        q.poly([[fx - 8, 12], [fx, 12], [fx - 4, 16], [fx - 8, 17]], H.l);
      } else if (st === 'messy') {
        hang([[fx - 10, 11], [fx + 11, 11], [fx + 10, 19], [fx + 8, 16], [fx + 5, 21], [fx + 2, 16], [fx - 2, 21], [fx - 4, 16], [fx - 7, 20], [fx - 10, 18]]);
        [[12, 8, 8, 1], [18, 6, 17, 0], [24, 7, 28, 1], [30, 11, 36, 8], [9, 14, 4, 13]].forEach(([x, y, a, b]) => q.poly([[x - 3, y + 3], [x + 4, y + 3], [a, b]], H.m));
        q.poly([[fx - 7, 11], [fx, 11], [fx - 2, 15], [fx - 6, 16]], H.l); q.poly([[11, 7], [18, 5], [13, 11]], H.l); q.poly([[fx - 5, 10], [fx - 1, 10], [fx - 4, 13]], H.h);
      } else if (st === 'long') {
        hang([[fx - 10, 11], [fx + 10, 11], [fx + 10, 19], [fx + 7, 18], [fx + 5, 20], [fx + 2, 18], [fx - 1, 20], [fx - 4, 18], [fx - 7, 20], [fx - 10, 19]]);
        q.poly([[fx + 1, 12], [fx + 4, 12], [fx + 3, 19], [fx + 1, 19]], k.tip.m);
        const lock = x => { q.rect(x, 16, 4, 15, H.m); q.rect(x, 17, 1, 9, H.l); q.rect(x - 1, 31, 5, 7, H.m); q.rect(x + 2, 32, 1, 5, H.d); };
        if (!side) { lock(6); lock(30); } else { q.rect(11, 16, 6, 12, H.m); lock(13); }
        q.poly([[fx - 8, 12], [fx - 1, 12], [fx - 4, 15], [fx - 8, 16]], H.l); tintK(q);
        (side ? [13] : [6, 30]).forEach(x => q.rect(x - 1, 30, 5, 1, '#ffffff'));
      } else if (st === 'chad') {
        hang([[fx - 9, 8], [fx + 9, 8], [fx + 9, 14], [fx + 5, 13], [fx - 5, 13], [fx - 9, 15]]);
        q.blob([[8, 12], [10, 5], [18, 2], [28, 2], [33, 6], [32, 12], [20, 11]], H.m); q.blob([[11, 8], [17, 4], [26, 4], [20, 7], [13, 11]], H.l);
        if (!side) { q.rect(8, 14, 2, 6, H.d); q.rect(31, 14, 2, 6, H.d); }
        q.rect(side ? 21 : 11, 10, side ? 11 : 19, 6, S.m); q.rect(side ? 21 : 11, 10, side ? 11 : 19, 1, S.d);
        /* rahang persegi dan janggut tipis */
        if (side) { q.rect(20, 24, 13, 6, S.m); q.rect(19, 27, 14, 3, S.d); q.rect(28, 25, 4, 2, S.m); } else { q.rect(10, 22, 21, 8, S.m); q.rect(10, 26, 21, 4, S.d); q.rect(15, 25, 11, 3, S.m); q.rect(20, 28, 1, 2, '#8a4b30'); }
      } else if (st === 'crew') {
        hang([[fx - 10, 9], [fx + 10, 9], [fx + 10, 15], [fx + 8, 15], [fx + 6, 13], [fx - 6, 13], [fx - 8, 15], [fx - 10, 16]]);
        for (let i = 0; i < 7; i++) q.poly([[9 + i * 3, 8], [13 + i * 3, 8], [12 + i * 3, 2 + Math.abs(i - 3) * 1.1]], i < 3 ? H.l : H.m);
        if (!side) { q.rect(8, 15, 2, 5, H.m); q.rect(31, 15, 2, 5, H.m); }
      } else if (st === 'pony') {
        hang([[fx - 10, 12], [fx + 10, 12], [fx + 10, 22], [fx + 8, 17], [fx + 2, 15], [fx - 1, 19], [fx - 6, 18], [fx - 8, 23], [fx - 10, 22]]);
        q.poly([[fx - 7, 12], [fx + 1, 12], [fx - 3, 16], [fx - 7, 16]], H.l); q.poly([[fx - 5, 11], [fx - 1, 11], [fx - 3, 13]], H.h);
        if (!side) q.rect(30, 14, 4, 3, C.red.l); else q.rect(7, 14, 3, 5, C.red.l);
      } else if (st === 'beret') {
        hang([[fx - 10, 13], [fx + 10, 13], [fx + 10, 20], [fx + 7, 18], [fx + 4, 21], [fx, 17], [fx - 4, 20], [fx - 7, 18], [fx - 10, 22]]);
        if (!side) { q.rect(7, 16, 3, 9, H.m); q.rect(31, 16, 3, 9, H.d); }
        q.poly([[fx - 8, 14], [fx - 1, 14], [fx - 5, 18]], H.l);
      }
      /* bayangan poni di dahi */
      for (let x = 6; x < 35; x++) for (let y = 12; y < 25; y++) if (S.m === q.get(x, y) && H.all.includes(q.get(x, y - 1))) { q.set(x, y, S.d); break; }
    }
    if (k.band && !back) { q.rect(7, 13, 27, 3, k.band.m); q.rect(7, 15, 27, 1, k.band.d); q.rect(9, 13, 7, 1, '#ffffff'); }
    if (k.band && back) { q.rect(7, 14, 27, 3, k.band.m); q.rect(7, 16, 27, 1, k.band.d); }
  });

  if (st === 'beret') p.layer(q => {
    const B = k.hat, dx = side ? -2 : back ? 1 : 2;
    q.ell(20 + dx, 9, 14, 6, B.m); q.ell(20 + dx, 12, 13, 3, B.d, [B.m]); q.ell(14 + dx, 6.5, 7, 2.5, B.l, [B.m]); q.rect(20 + dx, 2, 2, 2, B.d); q.rect(9, 13, 23, 2, B.d);
  });
  if (k.phones) p.layer(q => { const F = C.gold; if (side) q.ell(15, 21, 3.4, 4, F.m).ell(14.5, 20, 1.6, 2, F.h); else { q.ell(6.5, 21, 2.4, 4, F.m); q.ell(33.5, 21, 2.4, 4, F.m); q.rect(5, 19, 1, 3, F.h); } });
  if (back) return;

  /* muka */
  const eye = x => {
    if (blink) { p.rect(x, 24, 3, 1, INK); return; }
    if (mood === 'happy' && !k.still) { p.set(x, 24, INK); p.set(x + 1, 23, INK); p.set(x + 2, 24, INK); return; }
    if (k.chad) { p.rect(x - 1, 20, 5, 2, k.hc.d); p.rect(x, 22, 3, 2, INK); p.set(x + 2, 23, '#ffffff'); return; }
    p.rect(x, 21, 3, 5, INK); p.rect(x, 23, 2, 2, k.eye); p.set(x + 1, 24, '#ffffff'); p.set(x + 2, 21, '#ffffff'); p.set(x + 2, 22, '#ffffff');
    if (k.still) { p.rect(x, 21, 3, 1, S.m); p.rect(x, 22, 3, 1, INK); p.set(side || x > 20 ? x + 3 : x - 1, 23, INK); return; }
    if (k.girl) p.set(x < 20 && !side ? x - 1 : x + 3, 21, INK);
    if (k.brow) { p.rect(x - 1, 19, 4, 1, k.hc.d); p.put(x < 20 ? x + 3 : x - 1, 20, k.hc.d); }
  };
  if (side) { eye(27); if (!k.chad) p.rect(24, 26, 2, 1, C.rose.l); p.rect(29, 27, 2, 1, S.d); }
  else {
    eye(14); eye(24); if (!k.chad) { p.rect(12, 26, 2, 1, C.rose.l); p.rect(27, 26, 2, 1, C.rose.l); }
    if (mood === 'talk') { p.rect(19, 27, 3, 2, '#8c2a35'); p.rect(19, 27, 3, 1, INK); } else p.rect(19, 27, 3, 1, k.brow ? '#7a3b28' : '#b5563f');
  }
  /* sepasang jepit bulu kecil */
  if (st === 'long') { const f = (x, d) => p.layer(q => { q.poly([[x, 11], [x + d * 6, 2], [x + d * 5, 9], [x + d * 2, 13]], C.white.m); q.line(x + d, 10, x + d * 5, 4, '#ffffff'); }); if (side) f(16, -1); else { f(9, -1); f(31, 1); } }
  if (k.glasses) { const g = '#3b2f5c'; (side ? [26] : [13, 23]).forEach(x => { p.rect(x, 20, 5, 1, g); p.rect(x, 26, 5, 1, g); p.rect(x - 1, 21, 1, 5, g); p.rect(x + 5, 21, 1, 5, g); }); if (!side) p.rect(19, 22, 3, 1, g); }
}

const spriteCache = new Map();
/* Satu bingkai karakter. dir: down | up | left | right */
function sprite(id, dir = 'down', frame = 0, pose = '', opt = {}) {
  const key = [id, dir, frame, pose, opt.blink ? 1 : 0, opt.mood || '', CAST[id].hair].join();
  if (spriteCache.has(key)) return spriteCache.get(key);
  const k = CAST[id], p = new Px(SW, SH), d = dir === 'left' || dir === 'right' ? 'side' : dir;
  const bob = frame % 2 && pose !== 'type' ? 1 : 0, b = new Px(SW, SH), h = new Px(SW, SH);
  drawBody(b, k, d, frame, pose); drawHead(h, k, d, opt.blink, opt.mood);
  p.blit(b, 0, 2).blit(h, 0, 2 + bob);
  if (pose === 'type' && d === 'up') { p.blit(h, 0, 2); }
  const c = p.canvas(dir === 'left'); spriteCache.set(key, c); return c;
}

/* ---------- Potret besar untuk kotak dialog ---------- */
const PW = 104, PH = 112;
/* bentuk lengkung mulus dari beberapa titik (Catmull-Rom) */
function curve(pts, n = 6) {
  const o = [], L = pts.length;
  for (let i = 0; i < L; i++) {
    const [a, b, c, d] = [pts[(i + L - 1) % L], pts[i], pts[(i + 1) % L], pts[(i + 2) % L]];
    for (let j = 0; j < n; j++) { const t = j / n; o.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); }
  }
  return o;
}
Px.prototype.blob = function (pts, c, on) { return this.poly(curve(pts), c, on); };
const mir = pts => pts.map(([x, y]) => [104 - x, y]);

function portraitEye(p, cx, cy, k, blink, mood, left) {
  const out = left ? -1 : 1;
  if (blink || mood === 'happy') {
    const up = blink ? 1 : -1;
    for (let i = -5; i <= 5; i++) { const y = cy + 2 - up * Math.round(i * i / 9) + (blink ? 1 : -1); p.rect(cx + i, y, 1, 2, INK); }
    p.put(cx + out * 6, cy + (blink ? 0 : 3), INK); return;
  }
  const w = k.girl ? 5 : 4, h = k.girl ? 6 : 4.6;
  p.ell(cx, cy, w + 1.2, h, '#ffffff'); p.ell(cx, cy - 3, w + 1, 2.4, '#cfd6ec', ['#ffffff']);
  const [r, g, b] = [1, 3, 5].map(i => parseInt(k.eye.slice(i, i + 2), 16)), mix = (t, m) => '#' + [r, g, b].map(v => Math.round(v + (m - v) * t).toString(16).padStart(2, '0')).join('');
  p.ell(cx, cy + .3, w - .8, h - .6, mix(.5, 0)); p.ell(cx, cy + 2, w - 1.4, h - 2.4, k.eye); p.ell(cx, cy + 3.4, w - 2.2, 1.6, mix(.5, 255)); p.ell(cx, cy, 1.5, 2.2, INK);
  p.rect(cx - 3, cy - 4, 3, 3, '#ffffff'); p.rect(cx + 2, cy + 2, 1, 2, '#ffffff');
  for (let i = -w - 1; i <= w + 1; i++) { const y = cy - h + Math.round(i * i / (k.girl ? 12 : 10)); p.rect(cx + i, y - 1, 1, k.girl ? 3 : 2, INK); }
  if (k.girl) { p.rect(cx + out * (w + 2), cy - h + 1, 1, 3, INK); p.put(cx + out * (w + 3), cy - h + 1, INK); }
  p.rect(cx - 3, Math.round(cy + h), 6, 1, k.skin.d);
}

function portrait(id, mood = '', blink = false) {
  const k = CAST[id], key = ['p', id, k.hair, mood, blink].join();
  if (spriteCache.has(key)) return spriteCache.get(key);
  if (id === 'luna' || id === 'coach') { const c = (id === 'luna' ? faceLuna : faceBara)(k, mood, blink).canvas(); spriteCache.set(key, c); return c; }
  const p = new Px(PW, PH), H = k.hc, S = k.skin, T = k.tc, girl = k.girl, line = INK;
  const hij = k.hair === 'hijab';
  /* rambut belakang */
  if (girl && !hij) p.layer(q => { q.blob([[24, 34], [80, 34], [87, 62], [85, 84], [70, 88], [52, 84], [34, 88], [19, 84], [17, 62]], H.d); [[25, 60, 24, 84], [79, 60, 80, 84], [31, 70, 31, 86], [73, 70, 73, 86]].forEach(a => q.line(...a, '#4d1b1c')); });
  if (hij) p.layer(q => q.blob([[24, 50], [80, 50], [82, 84], [74, 100], [30, 100], [22, 84]], H.d));
  /* leher + badan */
  p.layer(q => {
    q.rect(44, 66, 17, 22, S.m); q.blob([[43, 68], [61, 68], [60, 76], [52, 81], [44, 76]], S.d);
    if (girl) {
      q.blob([[30, 90], [44, 84], [60, 84], [74, 90], [86, 96], [92, 118], [12, 118], [18, 96]], T.m);
      q.blob([[16, 98], [28, 91], [31, 104], [27, 118], [10, 118]], T.d, [T.m]); q.blob([[72, 91], [82, 95], [86, 108], [78, 104]], T.l, [T.m]);
      q.poly([[41, 83], [63, 83], [55, 112], [49, 112]], C.white.l); q.poly([[41, 83], [47, 83], [52, 96], [49, 104]], C.white.d, [C.white.l]);
      q.poly([[46, 82], [58, 82], [52, 90]], S.d);
      q.poly([[40, 82], [46, 80], [52, 91], [44, 97]], '#ffffff'); q.poly([[64, 82], [58, 80], [52, 91], [60, 97]], C.white.m);
      q.poly([[50, 90], [54, 90], [57, 101], [52, 107], [47, 101]], C.rose.m); q.poly([[50, 90], [54, 90], [53, 95], [51, 95]], C.rose.d); q.line(50, 97, 49, 102, C.rose.h);
      q.poly([[37, 85], [42, 83], [50, 112], [40, 112], [34, 96]], T.l); q.poly([[67, 85], [62, 83], [54, 112], [64, 112], [70, 96]], T.d); q.line(37, 86, 34, 96, T.h); q.line(34, 96, 40, 112, T.d);
      q.rect(72, 101, 10, 6, C.gold.m); q.rect(72, 101, 10, 1, C.gold.h); q.rect(74, 103, 6, 1, C.gold.d); q.rect(74, 105, 4, 1, C.gold.d);
    } else {
      q.blob([[24, 86], [42, 80], [62, 80], [80, 86], [97, 95], [102, 118], [2, 118], [7, 95]], T.m);
      q.blob([[8, 97], [22, 88], [27, 102], [22, 118], [0, 118]], T.d, [T.m]); q.blob([[78, 87], [92, 93], [97, 106], [86, 101]], T.l, [T.m]);
      for (const m of [0, 1]) for (const o of [0, 5]) { const a = [[30 - o, 83 + o * .3], [33 - o, 82 + o * .3], [15 - o, 114], [11 - o, 114]]; q.poly(m ? mir(a) : a, m ? '#ffffff' : C.white.m, T.all); }
      q.poly([[43, 78], [61, 78], [57, 92], [52, 96], [47, 92]], '#ffffff'); q.poly([[43, 78], [48, 78], [52, 90], [52, 96], [47, 92]], C.white.d); q.poly([[45, 74], [59, 74], [52, 87]], S.d);
      q.poly([[39, 78], [44, 74], [52, 94], [44, 100], [36, 88]], T.l); q.poly([[65, 78], [60, 74], [52, 94], [60, 100], [68, 88]], T.d); q.line(39, 79, 44, 99, T.h);
      q.rect(51, 95, 3, 18, C.grey.h); for (let y = 96; y < 112; y += 2) q.rect(51, y, 3, 1, C.grey.m);
    }
  });
  if (k.whistle) { p.layer(q => { q.poly([[37, 80], [40, 80], [51, 98], [49, 100]], C.navy.m); q.poly([[67, 80], [64, 80], [53, 98], [55, 100]], C.navy.l); q.ell(50, 104, 5.4, 5, C.gold.m); q.rect(51, 99, 11, 5, C.gold.l); q.rect(51, 99, 11, 1, C.gold.h); q.ell(49, 103, 2.2, 2, C.gold.h); q.rect(55, 100, 3, 2, C.gold.d); q.ell(51, 106, 1.6, 1.4, C.gold.d); }); }

  /* telinga */
  if (!girl) p.layer(q => { for (const m of [0, 1]) { const a = [[24, 46], [29, 45], [30, 60], [26, 61], [22, 54]]; q.blob(m ? mir(a) : a, S.m); const b = [[25, 50], [28, 49], [28, 57], [26, 57]]; q.blob(m ? mir(b) : b, S.d); } });
  /* muka */
  p.layer(q => {
    q.blob(girl ? [[29, 34], [52, 24], [75, 34], [76, 50], [71, 63], [60, 72], [52, 75], [44, 72], [33, 63], [28, 50]]
      : [[28, 34], [52, 24], [76, 34], [77, 50], [74, 64], [65, 74], [52, 77], [39, 74], [30, 64], [27, 50]], S.m);
    const f = [S.m];
    q.blob([[60, 40], [80, 36], [80, 60], [66, 74], [52, 79], [44, 75], [58, 72], [70, 62], [73, 50]], S.d, f);
    q.blob([[34, 42], [44, 40], [42, 52], [36, 58], [32, 52]], S.l, f); q.ell(52, 69, 6, 2.5, S.l, f);
    q.ell(35, 61, 4.6, 2.6, girl ? '#ff9f9a' : S.d, [S.m, S.l]); q.ell(69, 61, 4.6, 2.6, girl ? '#f58f8e' : S.d, [S.m, S.l, S.d]);
    if (girl) { q.rect(33, 60, 1, 2, '#ffd9cf'); q.rect(36, 60, 1, 2, '#ffd9cf'); }
    if (!girl) q.blob([[36, 67], [44, 73], [60, 73], [68, 67], [66, 74], [52, 79], [38, 74]], '#b87c55', [S.m, S.l, S.d]);
  });
  portraitEye(p, 40, 53, k, blink, mood, true); portraitEye(p, 64, 53, k, blink, mood, false);
  if (girl) { for (const m of [0, 1]) { const y = mood === 'talk' ? 42 : 43, a = [[34, y + 1], [40, y - 1], [45, y], [45, y + 1], [40, y + 1], [34, y + 3]]; p.poly(m ? mir(a) : a, hij ? C.brown.d : H.d); } p.rect(52, 60, 2, 1, S.d); p.put(53, 59, S.d); }
  else { const st = mood === 'strict'; for (const m of [0, 1]) { const a = st ? [[32, 40], [47, 46], [46, 50], [33, 45]] : [[32, 45], [38, 41], [47, 43], [47, 47], [38, 45], [32, 48]]; p.poly(m ? mir(a) : a, H.d); } p.line(52, 55, 54, 61, S.d); p.rect(50, 61, 5, 1, '#8a4b30'); p.line(51, 54, 51, 59, S.l); }
  /* mulut */
  if (mood === 'talk') { p.blob([[47, 65], [57, 65], [55, 70], [52, 71], [49, 70]], '#8c2334'); p.rect(48, 65, 9, 1, INK); p.rect(49, 66, 7, 1, '#ffffff'); p.ell(52, 69.5, 2.4, 1.2, '#f0737c'); }
  else if (!girl && mood === 'strict') { p.rect(46, 67, 13, 2, '#6d2f22'); p.put(45, 69, '#6d2f22'); p.put(59, 69, '#6d2f22'); }
  else if (!girl) { p.blob([[43, 65], [61, 65], [58, 71], [52, 72], [46, 71]], '#ffffff'); p.line(43, 65, 61, 65, INK); p.line(44, 67, 48, 71, INK); p.line(60, 67, 56, 71, INK); p.rect(48, 71, 9, 1, INK); }
  else if (mood === 'happy') { p.blob([[46, 65], [58, 65], [55, 70], [52, 71], [49, 70]], '#b23a48'); p.rect(46, 65, 12, 1, INK); p.ell(52, 69, 2.6, 1.4, '#ff8d92'); }
  else { p.rect(48, 66, 9, 1, '#a8433f'); p.put(47, 65, '#a8433f'); p.put(57, 65, '#a8433f'); p.rect(50, 68, 4, 1, S.d); }

  /* rambut depan */
  if (hij) {
    p.layer(q => {
      q.blob([[22, 46], [27, 20], [52, 8], [77, 20], [82, 46], [84, 72], [74, 90], [52, 100], [30, 90], [20, 72]], H.m);
      q.blob([[62, 14], [80, 26], [86, 60], [80, 86], [66, 94], [78, 70], [80, 46]], H.d, [H.m]);
      q.blob([[30, 22], [44, 13], [56, 14], [42, 20], [31, 34], [27, 38]], H.l, [H.m]); q.blob([[34, 20], [43, 15], [47, 16], [38, 22]], H.h, H.all);
      q.blob([[24, 80], [44, 88], [66, 82], [82, 70], [84, 78], [68, 92], [44, 98], [26, 90]], H.l, [H.m, H.d]);
      q.line(28, 84, 46, 92, H.d); q.line(46, 92, 68, 86, H.d); q.line(34, 95, 52, 99, H.d); q.line(24, 60, 26, 78, H.d); q.line(79, 60, 74, 78, '#0f4048');
      const f = [[31, 38], [52, 28], [73, 38], [75, 52], [70, 64], [60, 73], [52, 76], [44, 73], [34, 64], [29, 52]];
      q.blob(f.map(([x, y]) => [52 + (x - 52) * 1.07, 52 + (y - 52) * 1.07]), H.d, H.all); q.blob(f, '#000001', H.all);
      q.ell(72, 87, 3, 3, C.gold.m); q.ell(71, 86, 1.6, 1.6, C.gold.h);
      for (let i = 0; i < q.d.length; i++) if (q.d[i] === '#000001') q.d[i] = null;
    }, null);
    /* garis tepi luar */
    const o = new Px(PW, PH).blit(p); o.outline(); p.blit(o);
  } else if (girl) {
    const lock = q => {
      q.blob([[22, 34], [32, 34], [33, 56], [31, 74], [24, 82], [17, 78], [17, 56]], H.m); q.blob([[82, 34], [72, 34], [71, 56], [73, 74], [80, 82], [87, 78], [87, 56]], H.m);
      q.blob([[20, 44], [24, 44], [24, 66], [21, 70]], H.l, [H.m]); q.blob([[17, 70], [33, 66], [32, 80], [22, 86], [14, 80]], H.d, [H.m, H.l]); q.blob([[78, 40], [90, 40], [90, 86], [72, 86], [80, 66]], H.d, [H.m]);
      q.line(28, 44, 28, 72, H.d); q.line(76, 46, 77, 74, '#4d1b1c');
    };
    p.layer(lock);
    p.layer(q => {
      q.blob([[18, 44], [21, 22], [36, 9], [54, 6], [72, 11], [84, 26], [86, 44], [78, 40], [52, 30], [28, 38]], H.m);
      [[[20, 28], [38, 24], [37, 38], [31, 50], [27, 46], [22, 50], [18, 44]], [[34, 24], [54, 24], [50, 36], [43, 47], [40, 41], [34, 46]], [[50, 22], [70, 24], [66, 36], [62, 46], [58, 40], [52, 45], [51, 36]], [[66, 24], [84, 28], [86, 46], [82, 50], [77, 44], [73, 50], [69, 40]]].forEach(a => q.poly(curve(a, 4), H.m));
      q.blob([[64, 8], [84, 22], [88, 46], [80, 46], [76, 30]], H.d, [H.m]);
      [[37, 26, 33, 44], [53, 24, 46, 42], [67, 26, 64, 42], [45, 28, 41, 38], [60, 28, 58, 38], [28, 30, 25, 44], [76, 32, 78, 43]].forEach(a => q.line(...a, H.d));
      /* cincin kilau */
      q.poly([[24, 26], [30, 20], [38, 17], [46, 16], [56, 16], [66, 19], [72, 24], [68, 24], [65, 28], [61, 22], [57, 27], [53, 21], [48, 27], [44, 21], [39, 28], [36, 23], [31, 31], [29, 27], [24, 33]], H.l, [H.m, H.d]);
      q.poly([[30, 23], [38, 19], [46, 18], [44, 20], [40, 23], [36, 21], [32, 26]], H.h, [H.l]);
      q.blob([[40, 10], [52, 8], [58, 9], [48, 12]], H.l, [H.m]);
    });
    /* jepit rambut */
    p.layer(q => { q.poly([[73, 30], [82, 34], [80, 39], [71, 35]], C.gold.m); q.line(73, 30, 81, 34, C.gold.h); });
  } else {
    p.layer(q => {
      q.blob([[24, 40], [24, 24], [36, 12], [52, 9], [68, 12], [80, 24], [80, 40], [77, 48], [74, 38], [68, 32], [36, 32], [30, 38], [27, 48]], H.m);
      [[22, 24, 26, 10], [30, 18, 33, 3], [39, 14, 43, 0], [49, 12, 55, 0], [59, 13, 67, 1], [68, 17, 78, 6], [75, 24, 84, 14]].forEach(([x, y, a, b]) => q.poly([[x - 5, y + 8], [x + 8, y + 8], [a, b]], H.m));
      q.blob([[66, 6], [84, 18], [82, 42], [76, 36], [72, 22]], H.d, [H.m]);
      [[30, 19, 33, 6], [40, 15, 43, 3], [51, 13, 55, 3]].forEach(([x, y, a, b]) => q.poly([[x - 3, y + 5], [x + 2, y + 5], [a, b]], H.l)); q.line(33, 14, 34, 8, H.h); q.line(43, 11, 44, 5, H.h);
    });
    p.layer(q => { q.blob([[24, 31], [38, 27], [52, 26], [66, 27], [80, 31], [80, 39], [66, 35], [52, 34], [38, 35], [24, 39]], '#ffffff'); q.blob([[62, 25], [82, 30], [82, 41], [64, 36]], C.white.m, ['#ffffff']); q.line(26, 38, 40, 34, C.white.d); q.line(40, 34, 64, 34, C.white.d); q.line(64, 34, 79, 38, C.white.d); q.poly([[47, 27], [57, 27], [52, 33]], C.red.m); });
  }
  const c = p.canvas(); spriteCache.set(key, c); return c;
}

/* Luna, manajer: rambut gelap panjang dengan ujung merah anggur, mantel putih biru, tatapan tenang */
/* mata sayu: ukuran mata seperti tokoh lain, kelopak atas turun sepertiga dan ujung luarnya melandai */
function lunaEye(p, cx, cy, out, k, blink, mood) {
  const S = k.skin, L = '#2a1530', low = mood === 'happy' ? 1 : 0;
  if (blink) { for (let i = -6; i <= 6; i++) p.rect(cx + i, cy + 4 - Math.round(i * i / 14), 1, 2, L); p.put(cx + out * 7, cy + 2, L); return; }
  portraitEye(p, cx, cy, k, false, '', out < 0);
  const top = i => { const o = i * out; return cy - 3 + low + Math.round(i * i / 26) + (o > 2 ? Math.round((o - 2) * .5) : 0); };
  for (let i = -7; i <= 8; i++) { const x = cx + i * out, y = top(i * out); p.rect(x, cy - 8, 1, y - cy + 8, S.m); if (i <= 7) p.rect(x, y, 1, 2, L); }
  p.rect(cx + out * 7 - (out < 0 ? 1 : 0), top(7 * out) + 1, 2, 1, L);
  for (let i = -5; i <= 6; i++) p.put(cx + i * out, top(i * out) - 3, S.d);
  p.rect(cx - 2, cy - 1 + low, 2, 2, '#ffffff');
}
function faceLuna(k, mood, blink) {
  const p = new Px(PW, PH), H = k.hc, W = k.tip, S = k.skin;
  const tint = (q, a = 58, b = 78) => { for (let y = a; y < PH; y++) for (let x = 0; x < PW; x++) { const i = H.all.indexOf(q.get(x, y)); if (i >= 0 && (y >= b || ((x * 7 + y * 3) % 10) / 10 < (y - a) / (b - a))) q.set(x, y, W.all[i]); } };
  const both = f => { f(a => a); f(mir); };
  both(M => p.layer(q => { [[[26, 26], [8, 4], [13, 20], [22, 32]], [[26, 32], [5, 18], [11, 30], [22, 38]]].forEach((a, i) => { q.poly(M(a), i ? C.white.m : '#ffffff'); }); q.line(...M([[24, 27]])[0], ...M([[13, 12]])[0], C.navy.h); q.line(...M([[23, 33]])[0], ...M([[11, 24]])[0], C.navy.h); }));
  p.layer(q => { q.blob([[24, 28], [52, 12], [80, 28], [88, 60], [94, 92], [98, 118], [6, 118], [10, 92], [16, 60]], H.d); [[20, 60, 13, 110], [84, 60, 91, 110], [26, 80, 22, 111], [78, 80, 82, 111]].forEach(a => q.line(...a, H.m)); tint(q); });
  p.layer(q => {
    q.blob([[28, 92], [44, 85], [60, 85], [76, 92], [84, 118], [20, 118]], C.dark.m); q.blob([[60, 88], [76, 92], [84, 118], [66, 118]], C.dark.d, [C.dark.m]);
    q.rect(43, 72, 19, 18, C.dark.m); q.rect(43, 72, 19, 2, C.dark.l); q.rect(56, 74, 6, 16, C.dark.d);
    both(M => { q.blob(M([[8, 100], [22, 90], [34, 92], [40, 118], [2, 118]]), C.white.m); q.poly(M([[30, 90], [36, 92], [44, 118], [36, 118]]), C.navy.m); q.line(...M([[29, 91]])[0], ...M([[35, 117]])[0], '#ffffff'); q.line(...M([[16, 100]])[0], ...M([[14, 117]])[0], C.white.d); });
    q.blob([[72, 92], [84, 92], [98, 104], [102, 118], [90, 118]], C.white.d, [C.white.m]);
    q.ell(52, 95, 5, 5, C.grey.h); q.ell(54, 93.5, 4, 4, C.dark.m); q.rect(52, 100, 1, 6, C.grey.h); q.poly([[50, 105], [55, 105], [52.5, 111]], C.navy.h);
  });
  p.layer(q => {
    q.blob([[30, 34], [52, 24], [74, 34], [75, 50], [70, 62], [60, 71], [52, 75], [44, 71], [34, 62], [29, 50]], S.m);
    q.blob([[62, 40], [80, 36], [80, 60], [66, 72], [52, 79], [46, 74], [59, 70], [69, 60], [72, 50]], S.d, [S.m]); q.blob([[33, 42], [44, 40], [42, 54], [35, 58]], S.l, [S.m]);
    q.ell(35, 61, 4.4, 2, '#f7b4b4', [S.m, S.l]); q.ell(69, 61, 4.4, 2, '#e39aa2', [S.m, S.d]);
  });
  lunaEye(p, 40, 53, -1, k, blink, mood); lunaEye(p, 64, 53, 1, k, blink, mood);
  p.put(52, 60, S.d); p.put(53, 61, S.d);
  if (mood === 'talk') { p.blob([[49, 66], [56, 66], [54, 69], [51, 69]], '#a23a55'); p.rect(49, 66, 7, 1, '#6e2a44'); } else { p.rect(49, 67, 7, 1, '#b85a6c'); p.put(48, 66, '#b85a6c'); p.put(56, 66, '#b85a6c'); if (mood === 'happy') { p.put(47, 65, '#d08a90'); p.put(57, 65, '#d08a90'); } p.rect(51, 69, 3, 1, '#eeb0ac'); }
  both(M => p.layer(q => {
    q.blob(M([[21, 34], [31, 34], [32, 54], [31, 72], [27, 80], [19, 80], [15, 70], [17, 50]]), H.m); q.blob(M([[20, 82], [27, 82], [33, 92], [31, 106], [25, 113], [18, 106], [16, 92]]), H.m);
    q.line(...M([[21, 44]])[0], ...M([[19, 70]])[0], H.l); q.line(...M([[27, 44]])[0], ...M([[27, 76]])[0], H.d); q.line(...M([[25, 86]])[0], ...M([[26, 108]])[0], H.d); tint(q, 56, 76);
    const b = M([[18, 79], [30, 79], [30, 83], [18, 83]]); q.poly(b, '#ffffff'); q.line(...M([[18, 82]])[0], ...M([[29, 82]])[0], C.white.d);
  }));
  p.layer(q => {
    q.blob([[17, 46], [20, 24], [34, 9], [52, 5], [70, 9], [84, 24], [87, 46], [78, 38], [52, 30], [26, 38]], H.m);
    q.poly([[22, 26], [82, 26], [80, 42], [74, 45], [70, 41], [65, 45], [60, 41], [54, 45], [48, 41], [43, 45], [37, 41], [32, 45], [28, 41], [24, 45]], H.m);
    q.poly([[56, 20], [64, 22], [62, 43], [57, 43]], W.m); q.poly([[60, 22], [64, 22], [62, 43], [60, 43]], W.d); q.blob([[66, 9], [84, 24], [88, 46], [80, 44], [76, 28]], H.d, [H.m]);
    [[34, 24, 32, 43], [44, 22, 43, 43], [52, 20, 51, 42], [70, 24, 70, 41], [78, 28, 78, 42]].forEach(a => q.line(...a, H.d)); q.line(52, 5, 50, 15, H.d);
    q.poly([[23, 27], [31, 20], [44, 16], [54, 16], [52, 20], [48, 23], [44, 20], [39, 26], [35, 22], [29, 30], [27, 26]], H.l, [H.m, H.d]); q.poly([[30, 23], [40, 18], [48, 17], [42, 20], [34, 23]], H.h, [H.l]);
  });
  return p;
}

/* Pak Bara, pelatih: rahang persegi, alis berat, leher dan bahu besar */
function faceBara(k, mood, blink) {
  const p = new Px(PW, PH), H = k.hc, S = k.skin, B = '#9c5c3c', both = f => { f(a => a); f(mir); }, ln = (q, M, a, b, c, on) => q.line(...M([a])[0], ...M([b])[0], c, on);
  p.layer(q => {
    q.blob([[0, 100], [10, 88], [28, 82], [40, 70], [64, 70], [76, 82], [94, 88], [104, 100], [106, 120], [-2, 120]], S.m);
    q.blob([[62, 74], [76, 84], [96, 90], [106, 104], [106, 120], [84, 120], [88, 100], [70, 92]], S.d, [S.m]); q.blob([[8, 92], [24, 86], [30, 90], [18, 98], [6, 106]], S.l, [S.m]);
    q.poly([[34, 72], [70, 72], [68, 86], [52, 92], [36, 86]], S.d); both(M => { ln(q, M, [38, 74], [48, 94], B); ln(q, M, [30, 92], [48, 95], B); ln(q, M, [18, 98], [21, 118], B); });
    q.poly([[24, 100], [32, 86], [38, 87], [40, 100], [52, 105], [64, 100], [66, 87], [72, 86], [80, 100], [84, 120], [20, 120]], C.dark.m); q.poly([[64, 100], [66, 87], [72, 86], [80, 100], [84, 120], [68, 120]], C.dark.d, [C.dark.m]); q.line(33, 87, 25, 101, C.dark.h); q.line(52, 107, 52, 118, C.dark.d);
  });
  p.layer(q => { q.poly([[37, 82], [40, 82], [51, 102], [49, 103]], C.red.m); q.poly([[67, 82], [64, 82], [53, 102], [55, 103]], C.red.l); q.ell(50, 107, 5, 4.6, C.gold.m); q.rect(51, 102, 11, 5, C.gold.l); q.rect(51, 102, 11, 1, C.gold.h); q.ell(49, 106, 2, 1.8, C.gold.h); });
  both(M => p.layer(q => { q.blob(M([[22, 42], [27, 41], [29, 56], [25, 58], [21, 51]]), S.m); q.blob(M([[24, 46], [27, 46], [27, 53], [25, 53]]), S.d); }));
  p.layer(q => {
    q.poly([[26, 24], [78, 24], [79, 52], [80, 66], [73, 78], [63, 84], [41, 84], [31, 78], [24, 66], [25, 52]], S.m); const f = [S.m];
    q.poly([[66, 26], [79, 26], [80, 66], [73, 78], [63, 84], [52, 84], [62, 76], [68, 64], [66, 54], [72, 46]], S.d, f); q.poly([[29, 48], [40, 54], [36, 58], [29, 54]], S.l, f); q.poly([[36, 28], [58, 28], [54, 36], [38, 36]], S.l, f);
    /* tulang pipi dan janggut tipis */
    both(M => { q.poly(M([[25, 57], [38, 63], [41, 71], [37, 70], [29, 64], [25, 63]]), S.d, [S.m, S.l]); });
    for (let y = 60; y < 85; y++) for (let x = 22; x < 82; x++) { const e = Math.abs(x - 52), on = (e > 21 && y > 60) || y > 75 || (e < 12 && y > 62 && y < 65) || (e > 9 && e < 13 && y > 62); if (on && (x + y) % 2) q.put(x, y, B, [S.m, S.d, S.l]); }
    q.line(52, 77, 52, 82, B); q.line(51, 77, 51, 80, S.l);
  });
  /* mata sipit di bawah alis tebal */
  both(M => {
    const strict = mood === 'strict', a = M([[33, 0], [46, 0]]), x = Math.min(a[0][0], a[1][0]);
    p.poly(M(strict ? [[29, 40], [47, 46], [47, 50], [30, 45]] : [[29, 43], [38, 41], [47, 45], [47, 49], [38, 46], [30, 47]]), H.d);
    if (blink || mood === 'happy') { p.rect(x + 1, 52, 12, 1, INK); p.rect(x + 2, 51 + (blink ? 2 : 0), 10, 1, INK); } else { p.rect(x + 1, 50, 12, 1, INK); p.rect(x + 2, 51, 10, 3, '#ffffff'); p.rect(x + 5, 51, 4, 3, k.eye); p.put(x + 5, 51, '#ffffff'); p.rect(x + 2, 54, 10, 1, B); }
    ln(p, M, [35, 57], [44, 57], S.d);
  });
  p.poly([[50, 46], [54, 46], [57, 60], [52, 63], [47, 60]], S.l, [S.m]); p.line(55, 48, 57, 60, S.d); p.rect(47, 61, 11, 1, B); p.put(46, 60, B); p.put(58, 60, B);
  if (mood === 'talk') { p.poly([[45, 68], [60, 68], [57, 73], [48, 73]], '#7a2430'); p.rect(45, 67, 15, 1, INK); p.rect(47, 68, 11, 2, '#ffffff'); }
  else if (mood === 'happy') { p.poly([[43, 67], [62, 66], [59, 73], [47, 73]], '#ffffff'); p.line(43, 67, 62, 66, INK); p.rect(47, 73, 12, 1, INK); }
  else { p.line(45, 70, 56, 70, '#6d2f22'); p.line(56, 70, 61, 67, '#6d2f22'); p.rect(48, 72, 9, 1, S.d); }
  /* rambut disisir ke belakang, sisi tipis */
  p.layer(q => {
    both(M => q.poly(M([[24, 22], [29, 22], [29, 40], [26, 44], [23, 40]]), H.d));
    q.blob([[23, 32], [20, 18], [28, 7], [44, 1], [64, 1], [80, 8], [84, 20], [81, 32], [76, 28], [64, 26], [48, 28], [34, 25], [28, 29]], H.m);
    q.blob([[66, 3], [80, 8], [84, 20], [81, 32], [74, 27], [76, 16]], H.d, [H.m]); q.blob([[26, 14], [38, 6], [54, 4], [44, 9], [34, 18], [27, 21]], H.l, [H.m]); q.blob([[34, 11], [44, 6], [50, 6], [40, 11]], H.h, [H.l]);
    [[38, 25, 48, 7], [50, 27, 60, 6], [62, 26, 70, 8], [30, 25, 36, 14]].forEach(a => q.line(...a, H.d));
  });
  return p;
}

/* ---------- Kucing ---------- */
const CATS = { hitam: { f: ramp('#15121f', '#2a2638', '#443f5a', '#6d6788'), eye: '#ffd84a', belly: '#443f5a', nose: '#8a6a7a', line: '#0d0b14' }, oren: { f: ramp('#b8551c', '#f08a32', '#ffb25a', '#ffd79a'), eye: '#3f8f4e', belly: '#fff3df', nose: '#e8747c', line: INK, stripe: 1 } };
/* pose: walk (samping), sit (depan), sleep, play (samping, kaki depan terangkat) */
function catSprite(id, pose, f = 0, flip = false) {
  const key = ['cat', id, pose, f, flip].join(); if (spriteCache.has(key)) return spriteCache.get(key);
  const c = CATS[id], F = c.f, p = new Px(33, 26), ln = c.line;
  const headSide = (x, y) => p.layer(q => { q.poly([[x - 4, y - 2], [x - 4, y - 8], [x, y - 4]], F.m); q.poly([[x + 1, y - 4], [x + 4, y - 8], [x + 5, y - 2]], F.m); q.ell(x, y, 5.6, 4.6, F.m); q.ell(x - 1, y - 2, 3, 1.4, F.l, [F.m]); q.ell(x + 3.4, y + 2, 2.4, 1.6, c.belly); if (c.stripe) { q.rect(x - 1, y - 4, 1, 2, F.d); q.rect(x + 1, y - 4, 1, 2, F.d); } q.rect(x + 2, y - 1, 2, 2, c.eye); q.rect(x + 3, y - 1, 1, 2, INK); q.put(x + 5, y + 1, c.nose); }, ln, 2, 0);
  if (pose === 'sleep') {
    p.layer(q => { q.ell(14, 19, 11, 5.4 + f * .4, F.m); q.ell(12, 16.5, 7, 2, F.l, [F.m]); if (c.stripe) [9, 13, 17].forEach(x => q.rect(x, 14, 1, 3, F.d, [F.m, F.l])); q.line(5, 22, 18, 23, F.d); q.line(6, 23, 17, 24, F.l); }, ln);
    p.layer(q => { q.poly([[17, 15], [18, 10], [21, 14]], F.m); q.poly([[22, 14], [26, 11], [26, 16]], F.m); q.ell(21.5, 17.5, 5.4, 4.2, F.m); q.ell(22, 20, 2.4, 1.4, c.belly); q.rect(18, 17, 2, 1, INK); q.rect(23, 17, 2, 1, INK); q.put(21, 19, c.nose); if (c.stripe) q.rect(21, 13, 1, 2, F.d); }, ln);
  } else if (pose === 'sit') {
    p.layer(q => { f ? q.blob([[20, 22], [26, 21], [27, 14], [25, 14], [23, 19]], F.d) : q.blob([[20, 23], [27, 23], [28, 19], [26, 18], [24, 21]], F.d); }, ln);
    p.layer(q => { q.blob([[14, 11], [20, 15], [21, 24], [7, 24], [8, 15]], F.m); q.ell(14, 19, 3, 4, c.belly); q.rect(10, 22, 3, 2, F.l); q.rect(16, 22, 3, 2, F.l); q.rect(14, 21, 1, 3, F.d); }, ln);
    p.layer(q => { q.poly([[7, 9], [7, 1], [12, 5]], F.m); q.poly([[17, 5], [22, 1], [22, 9]], F.m); q.poly([[8, 7], [8, 4], [10, 6]], c.nose); q.poly([[19, 6], [21, 4], [21, 7]], c.nose); q.ell(14.5, 9, 7.4, 5.6, F.m); q.ell(12, 6.5, 4, 1.6, F.l, [F.m]); q.ell(14.5, 12, 3, 1.8, c.belly); if (c.stripe) [12, 14, 16].forEach(x => q.rect(x, 4, 1, 2, F.d)); q.rect(10, 8, 3, 3, c.eye); q.rect(17, 8, 3, 3, c.eye); q.rect(11, 8, 1, 3, INK); q.rect(18, 8, 1, 3, INK); q.put(14, 11, c.nose); q.put(15, 11, c.nose); }, ln);
  } else {
    const st = pose === 'walk' ? [2, 0, -2, 0][f % 4] : 0, up = pose === 'play';
    p.layer(q => { f % 2 ? q.blob([[6, 16], [2, 12], [2, 5], [4, 5], [5, 11], [8, 14]], F.m) : q.blob([[6, 16], [1, 14], [0, 7], [2, 6], [4, 12], [8, 14]], F.m); }, ln, 2, 0);
    p.layer(q => { [[7 + st, F.d], [10 - st, F.m], [17 + (up ? 2 : -st), F.d], [20 + (up ? 2 : st), F.m]].forEach(([x, k], i) => up && i > 1 ? q.rect(x, 12 + f % 2, 5, 3, k) : q.rect(x, 19, 3, 5, k)); q.poly(up ? [[5, 15], [12, 13], [20, 9], [23, 14], [14, 21], [6, 21]] : [[5, 14], [22, 13], [23, 19], [6, 20]], F.m); q.rect(7, 14, 12, 1, F.l, [F.m]); if (c.stripe) [8, 12, 16].forEach(x => q.rect(x, 14, 1, 4, F.d, [F.m, F.l])); }, ln, 2, 0);
    headSide(23, up ? 8 : 12);
  }
  const o = p.canvas(flip); spriteCache.set(key, o); return o;
}
const fishIm = new Px(14, 9).layer(q => { q.ell(6, 4, 4.4, 2.6, '#ff8f5a'); q.poly([[9, 4], [13, 1], [13, 7]], '#e8622f'); q.rect(3, 3, 1, 1, INK); q.rect(4, 2, 4, 1, '#ffd0a0'); }).canvas(), heartIm = new Px(9, 9).layer(q => { q.map(1, 1, ['.r.r...', 'rrrrr..', 'rrrrr..', '.rrr...', '..r....'], { r: '#ff5f7f' }); q.set(2, 2, '#ffd0da'); }).canvas();
