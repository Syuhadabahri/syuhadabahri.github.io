{
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* pembuat elemen: semua teks masuk lewat textContent, jadi isi database tidak pernah jadi HTML */
const h = (tag, p, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(p || {})) { if (v == null || v === false) continue; if (k === 'on') e.onclick = v; else if (k === 'cls') e.className = v; else if (k in e && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v); } e.append(...kids.flat().filter(x => x != null && x !== false && x !== '')); return e; };
const https = u => /^https:\/\/\S+$/.test(String(u || '')) ? u : '';
const link = (t, u) => https(u) ? h('a', { href: u, target: '_blank', rel: 'noopener' }, t || u) : null;

/* ---------- Empat daftar dan pemegangnya ---------- */
const DESK = {
  short: { who: 'data', name: 'Nadia', t: 'Jangka pendek', s: 'Pendek', cls: 'short', sub: 'Keputusan dan tugas penghasilan yang bisa jalan sekarang' },
  long: { who: 'desain', name: 'Dito', t: 'Jangka panjang', s: 'Panjang', cls: 'long', sub: 'Proyek besar, langkah demi langkah' },
  special: { who: 'riset', name: 'Rani', t: 'Tugas spesial', s: 'Spesial', cls: 'special', sub: 'Kompetisi, internship, dan program' },
  study: { who: 'kode', name: 'Kiko', t: 'Tugas kuliah', s: 'Kuliah', cls: 'study', sub: 'Tugas, penelitian, dan administrasi kampus' }
}, KEYS = Object.keys(DESK), COL = { short: 'human', long: 'ltsteps', special: 'spesial', study: 'kuliah' }, SEAT = { short: 0, long: 1, special: 2, study: 3 };
const ST = { usulan: 'Usulan tim', revisi: 'Perlu revisi', disetujui: 'Disetujui', dikerjakan: 'Dikerjakan', diperiksa: 'Siap diperiksa', jalan: 'Berjalan', ditolak: 'Ditolak', dicoret: 'Dicoret tim' };
const NEED = ['usulan', 'diperiksa'], OPEN = ['disetujui', 'dikerjakan', 'diperiksa', 'jalan'], DEAD = ['ditolak', 'dicoret'], PR = ['', 'Penting', 'Berikutnya', 'Nanti'];
const D = { items: [], human: [], ltsteps: [], goals: [], kuliah: [], spesial: [], misi: [], program: [], latihan: [], riwayat: [], uang: [], tetap: [], izin: [], rawat: [], quran: [], perintah: [] };
let db = null, lastReq = null, preview = false, drafts = {}, sendErr = '', START = '', S = { look: 'rambut', tone: 'santai' }, ready = false;

const ord = (a, b) => (a.order ?? 99) - (b.order ?? 99), byPrio = (a, b) => (a.prio ?? 3) - (b.prio ?? 3) || ord(a, b);
const chg = x => [x.doneAt, x.answeredAt].filter(Boolean).sort().pop() || '';
const pendTask = x => { const c = chg(x), q = [x.queuedAt, x.processedAt].filter(Boolean).sort().pop() || ''; return !!c && c > q; };
const pendItem = i => !!i.decidedAt && i.decidedAt > (i.queuedAt || '');
const queued = x => !!x.queuedAt && !(x.processedAt && x.processedAt >= x.queuedAt);
const itemOf = x => D.items.find(i => i.id === x.item);
function state(x) {
  const it = itemOf(x);
  if (it && DEAD.includes(it.status)) return ['dead', ''];
  if (x.anytime) return ['now', ''];
  if (!it || OPEN.includes(it.status)) return x.after && !x.ready ? ['wait', 'Menunggu tim: ' + x.after] : ['now', ''];
  return ['wait', 'Terkunci sampai usulannya kamu setujui'];
}
const live = k => k === 'short' ? D.human.filter(x => state(x)[0] === 'now' && !x.done) : D[COL[k]].filter(x => !x.done);
const count = k => live(k).length + (k === 'short' ? D.items.filter(i => NEED.includes(i.status)).length : 0);
const BLN = ['jan', 'feb', 'mar', 'apr', 'mei', 'jun', 'jul', 'agu', 'sep', 'okt', 'nov', 'des'], BL = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function due(x) { const m = /(\d{1,2}|pertengahan)\s+([a-z]{3})[a-z]*(?:\s+(\d{4}))?/i.exec(x.deadline || ''); if (!m) return null; const b = BLN.indexOf(m[2].toLowerCase()); if (b < 0) return null; const n = new Date(); return new Date(+m[3] || n.getFullYear(), b, +m[1] || 15); }
const left = d => { const n = new Date(); return Math.round((d - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); };
const dueTxt = x => { const d = due(x); if (!d) return x.deadline && !/^(Belum|Tidak)/.test(x.deadline) ? x.deadline : ''; const n = left(d); return (/pertengahan/i.test(x.deadline) ? 'pertengahan ' : d.getDate() + ' ') + BL[d.getMonth()] + (n < 0 ? ', sudah lewat' : n === 0 ? ', hari ini' : n < 15 ? `, ${n} hari lagi` : ''); };
const when = t => { const d = new Date(t); return isNaN(d) ? '' : `${d.getDate()} ${BL[d.getMonth()]} ${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`; };
const upds = x => (Array.isArray(x.updates) ? x.updates : []).filter(u => u && (u.text || u.title)).sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));
/* perintah untuk Luna yang belum ikut paket mana pun */
const cmdBaru = p => (p.status || 'menunggu') === 'menunggu' && !p.queuedAt;
const pending = () => ({ tasks: D.human.filter(x => state(x)[0] !== 'dead' && pendTask(x)), items: D.items.filter(pendItem), ltsteps: D.ltsteps.filter(pendTask), kuliah: D.kuliah.filter(pendTask), spesial: D.spesial.filter(pendTask), perintah: D.perintah.filter(cmdBaru) });
const pendN = () => Object.values(pending()).reduce((s, a) => s + a.length, 0);
const REQ = { tasks: 'human', items: 'items', ltsteps: 'ltsteps', kuliah: 'kuliah', spesial: 'spesial' }, REQK = { tasks: 'short', items: 'short', ltsteps: 'long', kuliah: 'study', spesial: 'special' };
const waiting = () => lastReq && lastReq.status === 'menunggu';
/* di aplikasi dan web, server yang memanggil tim; kalau gagal ia menulis gagalPanggil */
const GAGAL = 'Paketmu aman di antrean, tapi tim belum berhasil dipanggil. Ketik proceed di chat Claude supaya langsung dikerjakan, ya.', gagal = () => waiting() && (lastReq.gagalPanggil ? GAGAL : lastReq.macet ? 'Paket terakhirmu belum ditutup tim setelah lebih dari 1 jam. Ketik proceed di chat Claude supaya dicek, ya.' : '');
const busy = k => !!waiting() && Object.keys(REQK).some(f => REQK[f] === k && (lastReq[f] || []).length);

/* ---------- Dunia ---------- */
const cv = $('world'), g = cv.getContext('2d'), ground = makeGround(), props = makeProps(), blocks = makeBlocks(props), CELL = 8, GW = WW / CELL, GH = WH / CELL;
const solid = (x, y) => x < 12 || y < 106 || x > WW - 12 || y > WH - 4 || blocks.some(([a, b, w, z]) => x > a - 7 && x < a + w + 7 && y > b - 1 && y < b + z + 3);
const grid = Array.from({ length: GW * GH }, (_, i) => solid((i % GW) * CELL + 4, Math.floor(i / GW) * CELL + 4));
function nearest(x, y) { let best = 0, bd = 1e9; grid.forEach((b, i) => { if (b) return; const d = ((i % GW) * CELL + 4 - x) ** 2 + (Math.floor(i / GW) * CELL + 4 - y) ** 2; if (d < bd) { bd = d; best = i; } }); return best; }
function route(a, tx, ty) {
  const s = nearest(a.x, a.y), e = nearest(tx, ty), prev = new Map([[s, -1]]), q = [s];
  for (let n = 0; n < q.length && !prev.has(e); n++) { const i = q[n], x = i % GW; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const m = i + dx + dy * GW; if (x + dx < 0 || x + dx >= GW || m < 0 || m >= grid.length || grid[m] || prev.has(m)) continue; if (dx && dy && (grid[i + dx] || grid[i + dy * GW])) continue; prev.set(m, i); q.push(m); } }
  const o = []; if (prev.has(e)) for (let i = e; i !== -1; i = prev.get(i)) o.unshift([(i % GW) * CELL + 4, Math.floor(i / GW) * CELL + 4]);
  o.shift(); o.push([tx, ty]); return o;
}
const act = (id, x, y, dir = 'down') => ({ id, x, y, dir, hx: x, hy: y, path: [], fr: 0, pose: '', mood: '', then: null, blink: Math.random() * 4 });
const A = { luna: act('luna', 316, 192), sari: act('sari', 214, 206), coach: act('coach', 226, 288) };
KEYS.forEach(k => { const [x, y] = SEATS[SEAT[k]], a = A[DESK[k].who] = act(DESK[k].who, x, y); a.k = k; a.seated = true; });
const go = (a, x, y, then) => { a.pose = ''; a.seated = false; a.path = route(a, x, y); a.then = then || null; };
const sit = a => go(a, a.hx, a.hy, () => { a.dir = 'down'; a.seated = true; a.out = false; });
let T = 0, Z = 3, dpr = 1, cam = null, smoke = [], pops = [], ox = 0, oy = 0;
const pop = (a, hati) => pops.push({ x: a.x, y: a.y - (a.cat ? 14 : 34), t: T, hati });
const cheer = (a, s = 2) => { a.pose = 'cheer'; a.mood = 'happy'; a.until = T + s; pop(a); };
function size() {
  dpr = Math.min(devicePixelRatio || 1, 3); const r = $('stage').getBoundingClientRect(), fit = Math.max(1.15, Math.min(r.width / WW, r.height / 392)) * dpr;
  /* layar lebar: seluruh taman masuk ke layar, jadi tidak perlu digeser. Gambar dibuat pada kelipatan bulat lalu dikecilkan halus oleh browser supaya pikselnya tetap rata. Layar HP: bagian tengah taman, bisa digeser */
  if (r.width >= 700) { Z = Math.ceil(fit - .02); dpr *= Z / fit; } else Z = Math.max(1, Math.floor(r.width * dpr / 385 * (dpr > 1 ? 2 : 1)) / (dpr > 1 ? 2 : 1));
  const w = Math.round(r.width * dpr), t = Math.round(r.height * dpr); if (cv.width !== w || cv.height !== t) { cv.width = w; cv.height = t; }
  cam = null; const jarak = (SEATS[1][0] - SEATS[0][0]) * Z / dpr; $('signs').className = (jarak < 195 ? 'ringkas' : '') + (jarak < 130 ? ' mini' : '') + (jarak < 95 ? ' sempit' : ''); /* label meja memendek kalau jarak antar meja sempit. layar HP lebih tinggi dari peta: sisanya diisi hutan */
}
const ro = new ResizeObserver(size); ro.observe($('stage')); size();

/* Gerak bebas. Tiap karakter memilih kegiatan sendiri: bekerja, jalan, memancing, mengobrol, atau main dengan kucing.
   Yang sedang diajak bicara diam di tempat, dan pemegang daftar yang antreannya diproses kembali ke mejanya. */
const WALK = [[276, 134, 'up'], [262, 152, 'up'], [292, 176, 'down'], [232, 196, 'down'], [326, 200, 'left'], [238, 262, 'down'], [314, 262, 'down'], [204, 232, 'right'], [152, 170, 'up'], [160, 224, 'down'], [300, 330, 'down'], [262, 352, 'down'], [430, 304, 'down'], [386, 300, 'left'], [460, 196, 'down'], [382, 200, 'left'], [330, 352, 'down'], [150, 344, 'up']];
const FISH = [[478, 319, 'down'], [401, 344, 'right'], [520, 308, 'down']], OWN = { luna: [[102, 190, 'up', 'baca'], [276, 134, 'up', 'baca']], sari: [[276, 176, 'down', 'catat'], [152, 170, 'up', 'catat']], coach: [[112, 300, 'down', 'angkat'], [84, 288, 'down', 'angkat'], [138, 290, 'down', 'angkat']] };
const held = a => who === a.id || (view && view.id === a.id && !$('panel').hidden), R = (a, b) => a + Math.random() * (b - a), any = L => L[Math.floor(Math.random() * L.length)], far = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
const quit = a => { a.path = []; a.then = null; a.pose = a.until ? a.pose : ''; a.doing = ''; a.spot = null; if (a.cat0) { a.cat0.mate = null; a.cat0.doing = 'sit'; a.cat0.next = T + 2; a.cat0 = null; } if (a.pal) { const p = a.pal; a.pal = null; if (p.pal === a) quit(p); } a.next = T + R(3, 7); };
const taken = (x, y, me) => Object.values(A).some(b => b !== me && Math.hypot((b.spot || [b.x])[0] - x, (b.spot || [0, b.y])[1] - y) < 24);
function start(a, s, doing, dur, then) { quit(a); a.spot = s; a.doing = 'jalan'; a.next = 1e9; go(a, s[0], s[1], () => { a.dir = s[2]; a.doing = doing; a.next = T + dur; if (then) then(); }); }
const tugas = a => !!a.k && ready && count(a.k) > 0;
function plan(a) {
  if (tugas(a)) { if (!a.seated) { quit(a); a.doing = 'jalan'; a.next = 1e9; sit(a); return; } if (Object.values(A).some(b => b !== a && b.k && !b.seated && tugas(b))) { a.next = T + R(10, 25); return; } }
  const x = Math.random(), idle = CATL.filter(c => !c.mate && c.doing !== 'jalan');
  if (a.k && !a.seated && x < .55) { quit(a); a.doing = 'jalan'; a.next = 1e9; sit(a); return; }
  /* santai di meja bundar; lebih menarik kalau sudah ada yang duduk */
  const M = TEH.filter(s => !taken(s[0], s[1], a)); if (M.length && Math.random() < (M.length < TEH.length ? .42 : .26)) return start(a, any(M), 'teh', R(15, 26));
  const y = Math.random(), F = FISH.filter(s => !taken(s[0], s[1], a)), P = Object.values(A).filter(b => b !== a && !b.k && !held(b) && !b.path.length && !b.cat0 && !b.pal && b.doing !== 'mancing');
  if (idle.length && y < .24) { const c = any(idle); return meet(a, c); }
  if (F.length && y < (a.k ? .58 : .36)) { a.got = 0; return start(a, any(F), 'mancing', R(18, 30)); }
  if (P.length && y < (a.k ? .7 : .48)) { const b = any(P), side = b.x > 300 ? -1 : 1, sx = b.x + side * 28; if (!solid(sx, b.y) && !taken(sx, b.y, b)) return start(a, [sx, b.y, side > 0 ? 'left' : 'right'], 'ngobrol', 7, () => { if (b.path.length || held(b) || b.cat0 || b.pal || far(a, b) > 40) { a.next = T + 1; return; } a.pal = b; b.pal = a; b.pose = ''; b.dir = side > 0 ? 'right' : 'left'; b.doing = 'ngobrol'; b.next = T + 7; }); }
  const L = (OWN[a.id] && y > .72 ? OWN[a.id] : WALK).filter(s => !taken(s[0], s[1], a)); if (!L.length) { a.next = T + 3; return; } const s = any(L); start(a, s, s[3] || '', R(5, 11));
}
/* main tali dengan kucing: karakter menghampiri, kucing melompat mengejar bola */
function meet(a, c) {
  const side = [1, -1].find(d => !solid(c.x - d * 37, c.y) && !taken(c.x - d * 37, c.y, a)); if (!side) { a.next = T + 2; return; }
  start(a, [c.x - side * 37, c.y, side > 0 ? 'right' : 'left'], 'kucing', R(7, 11), () => { if (far(a, c) > 48 || c.path.length) { a.next = T + 1; a.doing = ''; quit(a); return; } c.mate = a; a.cat0 = c; c.dir = side > 0 ? 'left' : 'right'; c.doing = 'main'; c.next = T + 14; });
  a.cat0 = c; c.mate = a; c.doing = 'sit'; c.path = []; c.next = T + 25;
}
const CATL = [['hitam', 232, 256], ['oren', 330, 330]].map(([id, x, y]) => ({ cat: 1, id, x, y, dir: 'right', path: [], fr: 0, doing: 'sit', next: R(2, 6), mate: null, spd: 34 }));
function catPlan(c) {
  const y = Math.random(), o = CATL.find(k => k !== c), F = Object.values(A).find(a => a.doing === 'mancing');
  c.mate = null; c.spd = 34; const to = (x, z, f, d) => { c.doing = 'jalan'; c.next = 1e9; go(c, x, z, () => { c.doing = f; c.next = T + d; }); };
  if (y < .2) { c.doing = 'sleep'; c.next = T + R(9, 16); }
  else if (y < .4) { c.doing = 'sit'; c.next = T + R(4, 8); }
  else if (y < .55 && F && !solid(F.x - 24, F.y)) to(F.x - 24, F.y, 'sit', R(8, 14));
  else if (y < .72 && !o.mate && !solid(o.x + 24, o.y)) { c.spd = 82; to(o.x + 24, o.y, 'sit', 4); if (o.doing !== 'sleep') { const s = any(WALK); o.spd = 82; o.doing = 'jalan'; o.next = 1e9; go(o, s[0] + 10, s[1] + 6, () => { o.doing = 'sit'; o.next = T + 4; }); } }
  else { const s = any(WALK); to(s[0] + R(-14, 14), s[1] + R(4, 14), Math.random() < .3 ? 'sleep' : 'sit', R(4, 9)); }
}
const petCat = c => { pop(c, 1); if (!c.path.length && !c.mate) { c.doing = 'sit'; c.next = T + 4; } };
function move(a, dt, v) {
  a.walk = 0; if (!a.path.length) return;
  const [x, y] = a.path[0], dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy), k = v * dt; a.walk = 1; a.fr += dt * v / 7.5;
  if (d <= k) { a.x = x; a.y = y; a.path.shift(); if (!a.path.length) { a.walk = 0; const f = a.then; a.then = null; if (f) f(); } }
  else { a.x += dx / d * k; a.y += dy / d * k; a.dir = a.cat ? Math.abs(dx) > .5 ? dx > 0 ? 'right' : 'left' : a.dir : Math.abs(dx) > Math.abs(dy) * .9 ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up'; }
}
function step(dt) {
  T += dt;
  for (const a of Object.values(A)) {
    if (a.until && T > a.until) { a.until = 0; a.pose = ''; a.mood = ''; }
    if (held(a)) { if (a.path.length || a.doing || a.cat0 || a.pal) quit(a); a.walk = 0; if (!a.seated) a.dir = 'down'; a.next = T + 3; continue; }
    move(a, dt, 52);
    if (a.k && busy(a.k)) { if (!a.seated && !(a.path.length && a.home)) { quit(a); sit(a); a.home = 1; a.next = T + 5; } continue; } a.home = 0;
    if (calm || a.path.length || a.until) continue;
    if (a.seated && (a.next == null || a.next > 1e8)) a.next = T + (tugas(a) ? R(45, 90) : R(6, 24)); if (tugas(a) && !a.seated && a.doing !== 'jalan' && a.next > T + 14) a.next = T + 14;
    if (a.doing === 'mancing' && !a.got && T > a.next - 2.2) { a.got = 1; cheer(a, 2); }
    if (T > (a.next ?? (a.next = T + R(2, 8)))) { quit(a); plan(a); }
  }
  for (const c of CATL) { move(c, dt, c.spd); if (!calm && !c.path.length && T > c.next) { if (c.mate) quit(c.mate); catPlan(c); } if (c.doing === 'main' && !calm && Math.random() < dt * .5) pop(c, 1); }
  if (!calm && Math.random() < dt * 1.3) smoke.push({ x: R(190, 360), y: R(60, 100), a: 0, c: any(['#ffb3cd', '#ffffff', '#ffd6e2']) });
  smoke.forEach(s => { s.a += dt; s.y += dt * 11; s.x += dt * (6 + Math.sin(s.a * 2) * 9); }); smoke = smoke.filter(s => s.a < 6); pops = pops.filter(p => T - p.t < 1.4);
}
const bang = new Px(12, 20).layer(q => { q.poly([[2, 1], [10, 1], [8, 12], [4, 12]], C.gold.l); q.poly([[2, 1], [5, 1], [6, 12], [4, 12]], C.gold.h); q.rect(4, 15, 4, 4, C.gold.m); }).canvas();
const bubble = [0, 1, 2, 3].map(n => new Px(26, 20).layer(q => { q.ell(13, 8, 11, 7, '#ffffff'); q.poly([[8, 13], [13, 13], [8, 18]], '#ffffff'); }).blit((() => { const p = new Px(26, 20); for (let i = 0; i < n; i++) p.rect(6 + i * 5, 7, 3, 3, '#2f458a'); return p; })()).canvas());
const stack = new Px(18, 16).layer(q => { for (let i = 0; i < 4; i++) { q.rect(3 - i % 2, 11 - i * 3, 13, 3, '#fff8e6'); q.rect(3 - i % 2, 13 - i * 3, 13, 1, C.white.d); } q.rect(6, 1, 4, 2, C.red.m); }).canvas();
const shC = new Px(26, 8).ell(13, 4, 11, 3, '#2d4a2c').canvas();
const pineA = pine(1), pineB = pine(0);
/* di HP peta lebih lebar dari layar, jadi bisa digeser dengan jari */
let focus = null, drag = 0, dragY = 0;
const POSE = { mancing: 'fish', baca: 'read', catat: 'hold', angkat: 'cheer', kucing: 'point', teh: 'teh' };
const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }, seg = (x1, y1, x2, y2, c) => { const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1); for (let i = 0; i <= n; i++) px(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, 1, 1, c); };
function drawCat(c) {
  const x = Math.round(c.x), y = Math.round(c.y), p = c.walk ? 'walk' : c.doing === 'main' ? 'play' : c.doing === 'sleep' ? 'sleep' : 'sit', f = calm ? 0 : p === 'walk' ? Math.floor(c.fr) % 4 : p === 'sleep' ? Math.floor(T * .8) % 2 : p === 'play' ? Math.floor(T * 5) % 2 : Math.floor(T * 1.4) % 2, hop = p === 'play' && !calm ? Math.round(Math.abs(Math.sin(T * 4)) * 6) : 0;
  g.globalAlpha = .3; g.drawImage(shC, x - 13, y - 4); g.globalAlpha = 1; g.drawImage(catSprite(c.id, p, f, c.dir === 'left'), x - 16, y - 24 - hop);
  if (p === 'sleep' && !calm) { const k = (T % 2.4) / 2.4; g.globalAlpha = 1 - k; const zx = x + 10 + k * 5, zy = y - 18 - k * 10; px(zx, zy, 4, 1, '#ffffff'); px(zx + 2, zy + 1, 1, 1, '#ffffff'); px(zx + 1, zy + 2, 1, 1, '#ffffff'); px(zx, zy + 3, 4, 1, '#ffffff'); g.globalAlpha = 1; }
}
/* alat yang dipegang: joran dan pelampung, barbel, tali mainan kucing, gelembung obrolan */
function extra(a, x, y) {
  if (a.walk || a.seated) return; const s = calm ? 0 : Math.sin(T * 3), sd = a.dir === 'left' ? -1 : 1;
  if (a.doing === 'mancing') {
    if (a.got) { g.drawImage(fishIm, x - 7, y - 62); return; }
    const dn = a.dir === 'down', hx = x + (dn ? 9 : 6 * sd), hy = y - 11, tx = x + (dn ? 20 : 24 * sd), ty = y - 27, bx = x + (dn ? 23 : 32 * sd), by = y + (dn ? 13 : 1) + Math.round(s); seg(hx, hy, tx, ty, '#7a4526'); seg(hx, hy + 1, (hx + tx) / 2, (hy + ty) / 2 + 1, '#4a2320'); seg(tx, ty, bx, by, '#f4f6ff'); px(bx - 4, by + 3, 9, 1, '#d9f6ff'); px(bx - 1, by, 3, 2, '#f25a4f'); px(bx - 1, by + 2, 3, 1, '#ffffff');
  }
  if (a.doing === 'angkat' && !a.until) { const b = Math.floor(T * 5) % 2 && !calm ? 2 : 0, z = y - 23 - b - Math.round(Math.abs(Math.sin(T * 8)) * 4 * !calm); px(x - 19, z, 38, 2, '#d5dbe8'); for (const k of [-23, 18]) { px(x + k, z - 5, 6, 12, INK); px(x + k + 1, z - 4, 4, 10, '#cf2f3f'); px(x + k + 1, z - 4, 1, 10, '#ff9b7d'); } }
  if (a.doing === 'kucing' && a.cat0 && a.cat0.doing === 'main') { const bx = x + 20 * sd, by = y - 31 + Math.round(calm ? 0 : Math.sin(T * 4) * 5); seg(x + 6 * sd, y - 13, x + 15 * sd, y - 37, '#7a4526'); seg(x + 15 * sd, y - 37, bx, by, '#fff8e6'); px(bx - 2, by, 5, 5, INK); px(bx - 1, by + 1, 3, 3, '#f25a4f'); px(bx - 1, by + 1, 1, 1, '#ffd0c0'); }
  if (a.doing === 'teh') {
    if (!calm) for (let i = 0; i < 2; i++) { const k = (T * .5 + i * .5 + a.blink) % 1; g.globalAlpha = .7 * (1 - k); px(x + (a.dir === 'down' ? 1 : 9 * sd) + Math.sin(k * 6 + i) * 1.5, y - 16 - k * 10, 1, 3, '#ffffff'); } g.globalAlpha = 1;
    const L = Object.values(A).filter(b => b.doing === 'teh' && !b.walk); if (L.length > 1 && L[Math.floor(T / 2.4) % L.length] === a && T % 2.4 < 1.7) g.drawImage(bubble[1 + Math.floor(T * 3) % 3], x - 13, y - 64);
  }
  if (a.doing === 'ngobrol' && a.pal && (Math.floor(T / 1.6) % 2 === (a.id < a.pal.id ? 0 : 1))) g.drawImage(bubble[1 + Math.floor(T * 3) % 3], x - 13, y - 64);
}
function draw() {
  const w = cv.width / Z, t = cv.height / Z, dlg = !$('dialog').hidden, pan = !$('panel').hidden, wide = cv.width / dpr >= 900, r = dlg ? $('dialog').getBoundingClientRect().height * dpr / Z : 0;
  /* tanpa jendela: bingkai Sari, Pak Bara, dan keempat meja. Dengan jendela di kanan: geser ke pemegang daftar. */
  let fx = 382 + drag, fy = 232 + dragY, side = 0; const a0 = A[focus];
  if (dlg) { fx = Math.min(a0 ? a0.x + (w > 420 ? 60 : 30) : 382, 382); fy = (a0 ? a0.y - 34 : 180) + Math.min(r * .5, t * .3); }
  else if (pan && wide && a0) { side = $('panel').getBoundingClientRect().width * dpr / Z; fx = a0.x + side / 2; fy = a0.y - 4; }
  const tx = w > WW && !side ? WW / 2 : Math.max(Math.min(w / 2, WW / 2), Math.min(Math.max(WW - w / 2, WW / 2) + side, fx)), ty = Math.max(t / 2, Math.min(WH - t / 2 + r * .5, fy));
  if (!cam) cam = { x: tx, y: ty }; const e = calm ? 1 : .1; cam.x += (tx - cam.x) * e; cam.y += (ty - cam.y) * e;
  ox = Math.round(w / 2 - cam.x); oy = Math.round(t / 2 - cam.y);
  g.setTransform(Z, 0, 0, Z, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = '#7abf50'; g.fillRect(0, 0, w, t); g.translate(ox, oy); g.drawImage(ground, 0, 0);
  /* hutan di luar tepi kiri dan kanan */
  if (ox > 0 || ox + WW < w) for (let y = 40, n = 0; y < Math.max(WH, t - oy) + 60; y += 24, n++) { for (let x = -16 - (n % 2) * 18; x > -ox - 40; x -= 36) g.drawImage(n % 3 ? pineA : pineB, x - 25, y - 73); for (let x = WW + 14 + (n % 2) * 18; x < w - ox + 40; x += 36) g.drawImage(n % 3 ? pineA : pineB, x - 25, y - 73); }
  g.fillStyle = '#e4fbff'; for (let i = 0; i < 9; i++) { const p = (T * .5 + i * .37) % 2; if (p < 1) g.fillRect(434 + (i * 53) % 88, 326 + (i * 17) % 24, Math.round(3 + p * 5), 1); }
  const L = props.map(o => ({ y: o.y, o })).concat(Object.values(A).map(a => ({ y: a.y, a })), CATL.map(c => ({ y: c.y, c }))).sort((p, q) => p.y - q.y);
  for (const { o, a, c } of L) {
    if (c) { drawCat(c); continue; } if (o && o.blok) continue;
    if (o) { const k = o.desk == null ? '' : KEYS.find(k => SEAT[k] === o.desk), im = o.im || o.ims[busy(k) ? 1 : 0]; g.drawImage(im, Math.round(o.x - im.width / 2), o.y - im.height + 1); if (k && busy(k)) g.drawImage(stack, o.x - 27, o.y - 38); continue; }
    const x = Math.round(a.x), y = Math.round(a.y), talk = who === a.id && typing, bl = (T + a.blink) % 4 < .14, work = a.seated && !a.pose && (busy(a.k) || (T * .6 + a.blink * 3) % 5 < (tugas(a) ? 4.3 : 2.6)), pose0 = a.pose || (work ? 'type' : !a.walk && !a.seated && T >= 0 ? POSE[a.doing] || (a.id === 'sari' && !a.doing ? 'hold' : '') : ''), pose = pose0 === 'teh' && !calm && (T + a.blink) % 4.2 < 1.1 ? 'sruput' : pose0;
    let f = a.walk ? Math.floor(a.fr) % 4 : pose === 'type' ? Math.floor(T * (busy(a.k) ? 10 : 5) + a.blink) % 2 : a.pose ? Math.floor(T * 5) % 2 : 0; if (calm && !a.walk) f = 0;
    const mood = a.mood || (talk && Math.floor(T * 9) % 2 ? 'talk' : ''), hop = calm || a.walk ? 0 : a.pose === 'cheer' ? Math.round(Math.abs(Math.sin(T * 8)) * 4) : 0;
    g.globalAlpha = .3; g.drawImage(shC, x - 13, y - 4); g.globalAlpha = 1; g.drawImage(sprite(a.id, a.dir, f, pose, { blink: bl, mood }), x - 20, y - 45 - hop); extra(a, x, y);
  }
  for (let y = WH + 14, n = 0; y < t - oy + 60; y += 24, n++) for (let x = (n % 2) * 21; x < WW + 40; x += 42) g.drawImage(n % 3 ? pineA : pineB, x - 25, y - 73);
  const up = calm ? 0 : Math.round(Math.sin(T * 4) * 2);
  const note = (a, y) => { if (!a.walk) g.drawImage(bang, Math.round(a.x) - 6, Math.round(a.y) - y + up); };
  if (ready && !who && !pan) { if (fresh() || jawab().length || lunaN()) note(A.luna, 72); if (baraN()) note(A.coach, 68); if (quranTagih()) g.drawImage(bang, 96, 128 + up); }
  KEYS.forEach(k => { const a = A[DESK[k].who]; if (busy(k) && a.seated) g.drawImage(bubble[calm ? 3 : Math.floor(T * 3) % 4], Math.round(a.x) + 8, Math.round(a.y) - 60); });
  smoke.forEach(s => { g.globalAlpha = Math.min(1, (6 - s.a) / 2); g.fillStyle = s.c; const q = Math.floor(s.a * 3) % 2; g.fillRect(Math.round(s.x), Math.round(s.y), q ? 2 : 3, q ? 3 : 2); }); g.globalAlpha = 1;
  if (!calm) for (let i = 0; i < 4; i++) { const x = Math.round(150 + i * 105 + Math.sin(T * .5 + i * 2) * 42), y = Math.round(180 + i * 38 % 130 + Math.sin(T * 1.1 + i) * 22), o = Math.floor(T * 9 + i) % 2; g.fillStyle = INK; g.fillRect(x, y, 1, 3); g.fillStyle = ['#ffb02e', '#ffffff', '#ff8fb0', '#8fd8ff'][i]; g.fillRect(x - (o ? 2 : 3), y, o ? 2 : 3, 2); g.fillRect(x + 1, y, o ? 2 : 3, 2); }
  pops.forEach(p => { const k = (T - p.t) / 1.4; if (p.hati) { g.globalAlpha = 1 - k; g.drawImage(heartIm, Math.round(p.x) - 4, Math.round(p.y - 8 - k * 14)); g.globalAlpha = 1; return; } for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28, d = k * 26; g.fillStyle = i % 2 ? '#ffd35a' : '#ffffff'; if (k < .8) g.fillRect(Math.round(p.x + Math.cos(a) * d), Math.round(p.y + Math.sin(a) * d * .8), 2, 2); } });
  /* papan nama di depan tiap meja mengikuti kamera */
  const q = Z / dpr; for (const b of $('signs').children) b.style.transform = `translate(${Math.round((+b.dataset.x + ox) * q)}px,${Math.round((+b.dataset.y + oy) * q)}px)` + (b.dataset.w ? '' : ' translateX(-50%)'), b.dataset.w && Object.assign(b.style, { width: b.dataset.w * q + 'px', height: b.dataset.h * q + 'px' });
}

/* ---------- Percakapan ---------- */
let who = '', typing = false, full = '', shown = 0, mood0 = '', lastFace = '';
const NAMES = { luna: 'Luna, manajer', sari: 'Sari, akuntan', coach: 'Pak Bara, pelatih' };
function say(id, text, opts = [], mood = '') {
  $('panel').hidden = true; view = null; who = focus = id; full = text; shown = calm ? text.length : 0; typing = !calm; mood0 = mood; $('dialog').hidden = false; signs(); if (A[id] && !A[id].path.length) A[id].dir = 'down';
  $('who').textContent = NAMES[id]; $('who').className = id; $('line').textContent = text.slice(0, shown); $('line').setAttribute('aria-label', text); faceDraw('');
  $('opts').replaceChildren(...opts.filter(Boolean).map(o => h('button', { cls: o.task ? 'task' : o.main ? 'main' : '', type: 'button', on: o.f }, h('span', null, o.t), o.small && h('small', null, o.small))));
}
const bye = () => { $('dialog').hidden = true; who = ''; typing = false; focus = null; signs(); };
function faceDraw(m, blink) { const k = [who, m, blink, S.look].join(); if (!NAMES[who] || k === lastFace) return; lastFace = k; const c = $('face').getContext('2d'); c.clearRect(0, 0, PW, PH); c.drawImage(portrait(who, m, blink), 0, 0); }
$('dialog').addEventListener('click', e => { if (!e.target.closest('button')) shown = full.length; });
const hello = () => { const t = new Date().getHours(); return t < 11 ? 'Selamat pagi' : t < 15 ? 'Selamat siang' : t < 18 ? 'Selamat sore' : 'Selamat malam'; };

/* ---------- Laporan manajer ---------- */
/* tugas terdekat dari semua daftar: tenggat dulu, lalu prioritas */
function topTasks() {
  const far = 9e15, all = ['short', 'special', 'study'].flatMap(k => live(k).filter(x => (x.prio ?? 3) < 3 && !pendTask(x) && !queued(x)).map(x => ({ k, x, d: +(due(x) || far) })));
  return all.sort((a, b) => (a.d === far) - (b.d === far) || a.d - b.d || byPrio(a.x, b.x)).slice(0, 3);
}
const seen = () => { try { return localStorage.getItem('kantor-req') || ''; } catch (e) { return ''; } };
const fresh = () => lastReq && lastReq.status === 'diproses' && seen() !== lastReq.id;
const reqTasks = r => Object.entries(REQ).flatMap(([f, c]) => (r[f] || []).map(id => ({ k: REQK[f], c, x: D[c].find(y => y.id === id) }))).filter(o => o.x);
/* Al-Qur'an baru ditagih setelah Magrib */
const quranTagih = () => today().find(m => m.kind === 'quran' && !did(m) && !(m.batas && new Date() < magrib(m)));
const quranLeft = () => { const m = quranTagih(); return m ? ` Jangan lupa baca Al-Qur'an ${batasTxt(m)}.` : ''; };
function report() {
  if (!ready) return say('luna', 'Sebentar, aku masih mengambil berkasnya.', [{ t: 'Oke', main: 1, f: bye }]);
  if (jawab().length) { const p = jawab()[0], j = String(p.reply || ''); db.doc('perintah/' + p.id).update({ seen: true }).catch(() => {}); return say('luna', `Perintahmu sudah dikerjakan. ${j.length > 170 ? j.slice(0, 160).replace(/\s+\S*$/, '') + '…' : j}`, [{ t: 'Lihat jawabannya', main: 1, f: perintah }, { t: 'Tugas terdekat', f: report }, { t: 'Nanti', f: bye }], 'happy'); }
  if (fresh()) {
    const r = lastReq, L = reqTasks(r).filter(o => !o.x.done).slice(0, 3); try { localStorage.setItem('kantor-req', r.id); } catch (e) {} hud();
    return say('luna', `${hello()}, Bahri. Paket ${when(r.createdAt)} sudah selesai diproses tim.` + (L.length ? ' Ini yang bisa kamu periksa.' : '') + quranLeft(), [...L.map(o => ({ t: o.x.title, small: DESK[o.k].s, task: 1, f: () => detail(o.k, o.c, o.x.id) })), { t: 'Lanjut ke tugas terdekat', main: 1, f: report }, { t: 'Nanti', f: bye }], 'happy');
  }
  const n = pendN(), dec = D.items.filter(i => NEED.includes(i.status)), L = topTasks();
  const head = gagal() ? gagal() : waiting() ? 'Tim sedang mengerjakan paketmu. Sambil menunggu, ini tugas yang paling dekat.' : L.length ? `${hello()}, Bahri. Ini ${L.length} tugas yang paling dekat dari semua daftar.` : `${hello()}, Bahri. ${window.NYAMBUNG() ? 'Tidak ada tugas mendesak hari ini.' : 'Akunmu belum tersambung, jadi daftar tugasnya masih kosong.'}`, qr = quranTagih(), ing = quranLeft();
  say('luna', head + ing, [...L.map(o => ({ t: o.x.title, small: dueTxt(o.x) || DESK[o.k].s, task: 1, f: () => detail(o.k, COL[o.k], o.x.id) })), dec.length && { t: `${dec.length} usulan menunggu keputusan`, f: () => openList('short') }, n && !waiting() && { t: `Proceed (${n})`, main: 1, f: proceed }, qr && { t: "Baca Al-Qur'an", f: quran }, lunaN() > (qr ? 1 : 0) && { t: `Misi harian (${lunaN()})`, f: () => missions() }, { t: 'Beri perintah', f: perintah }, { t: 'Laporan bulanan', f: () => laporan() }, { t: 'Nanti dulu', f: bye }]);
}

/* ---------- Manajer, misi harian, latihan, dan laporan bulanan ---------- */
/* Riwayat selalu bertanggal: misi.log = tanggal selesai, latihan/<tanggal> = isi latihan, riwayat/<tugas> = tugas yang dicentang selesai. */
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], BLNP = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const dkey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }, plus = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return dkey(d); };
const day = () => dkey(new Date()), dow = s => pd(s).getDay(), tgl = s => `${HARI[dow(s)]}, ${pd(s).getDate()} ${BL[pd(s).getMonth()]}`;
const prog = () => D.program.find(p => p.id === 'gym'), monday = s => plus(s, -((dow(s) + 6) % 7));
const weekNo = s => { const p = prog(); return p && p.start && s >= p.start ? Math.floor(Math.round((pd(s) - pd(p.start)) / 864e5) / 7) + 1 : 0; };
const session = s => { const p = prog(); return p && p.start && (s >= p.start || s < START) && p.sessions[dow(s)] ? String(dow(s)) : ''; };
/* hari izin tidak ditagih dan tidak memutus rentetan; lingkup "gym" hanya membebaskan latihan */
const izin = (s, m) => D.izin.find(z => z.date === s && (z.lingkup !== 'gym' || !m || m.kind === 'gym'));
const isDue = (m, s) => !(!m.contoh && izin(s, m)) && s >= (m.since || '9') && !(m.until && s >= m.until) && (m.kind === 'gym' ? !!session(s) : !(m.days && m.days.length) || m.days.includes(dow(s)));
const did = (m, s = day()) => (m.log || []).includes(s);
const active = () => D.misi.filter(m => !m.until).sort(ord), today = () => active().filter(m => isDue(m, day()) || did(m));
/* hari yang tidak dijadwalkan dilewati, jadi hari istirahat tidak memutus rentetan */
function streak(m) { let n = 0, s = did(m) ? day() : plus(day(), -1); for (let i = 0; i < 1500 && s >= (m.since || '9') && !(day() >= START && s < START); i++, s = plus(s, -1)) { if (did(m, s)) n++; else if (isDue(m, s)) break; } return n; }
/* waktu Isya dihitung dari posisi matahari di kota yang tersimpan di misinya */
function isya(s, b) {
  const r = Math.PI / 180, [y, m, d] = s.split('-').map(Number), n = Date.UTC(y, m - 1, d, 12 - b.tz) / 864e5 - 10957.5, g = (357.529 + .98560028 * n) * r, q = 280.459 + .98564736 * n, l = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * r, e = 23.439 * r;
  let ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)) / r / 15, eq = q / 15 - ra; eq -= 24 * Math.round(eq / 24); const dec = Math.asin(Math.sin(e) * Math.sin(l)), H = Math.acos((-Math.sin(b.sudut * r) - Math.sin(b.lat * r) * Math.sin(dec)) / (Math.cos(b.lat * r) * Math.cos(dec))) / r / 15;
  return new Date(Date.UTC(y, m - 1, d) + (12 - b.lng / 15 - eq + H) * 36e5);
}
const jam = d => String(d.getHours()).padStart(2, '0') + '.' + String(d.getMinutes()).padStart(2, '0'), batas = m => m.batas ? isya(day(), m.batas) : null, magrib = m => isya(day(), { ...m.batas, sudut: .833 }), late = (m, s) => (m.telat || []).includes(s);
const batasTxt = m => { const t = batas(m); return t ? `sebelum Isya, ${jam(t)}` : m.jam; };
const misiN = () => today().filter(m => !did(m)).length, ofBara = m => m.kind === 'gym' || m.kind === 'rawat', baraN = () => today().filter(m => ofBara(m) && !did(m)).length, lunaN = () => today().filter(m => !ofBara(m) && !did(m)).length, gymLeft = () => today().some(m => m.kind === 'gym' && !did(m));
const setLog = (m, s, on, more) => db.doc('misi/' + m.id).update({ log: [...(m.log || []).filter(d => d !== s), ...(on ? [s] : [])].sort(), ...more });
const wk = s => { const p = prog(), n = weekNo(s); return !n ? 'percobaan' : n > (p.weeks || 12) ? 'setelah program' : 'minggu ' + n; };
function missions(again) {
  const teg = S.tone === 'tegas', all = today(), M = all.filter(m => !ofBara(m)), L = M.filter(m => !did(m)), n = M.length - L.length, t = day(), nb = baraN(), try0 = t < START ? ' Ini masih percobaan, belum dihitung.' : '';
  const more = [L.some(m => m.kind === 'quran') && { t: "Buka Al-Qur'an", main: 1, f: quran }, nb && { t: `Ke Pak Bara (${nb})`, f: gym }, all.some(m => !did(m)) && { t: 'Izin hari ini', f: () => izinPanel() }, { t: 'Laporan bulanan', f: () => laporan() }, { t: 'Atur misi', f: editMisi }], z = izin(t);
  if (!active().length) return say('luna', 'Belum ada misi harian. Mau mulai dari satu kebiasaan dulu?', [{ t: 'Tambah misi', main: 1, f: editMisi }, { t: 'Laporan bulanan', f: () => laporan() }, { t: 'Nanti', f: bye }]);
  if (!L.length) return say('luna', (!n && z ? `Hari ini kamu izin (${z.alasan.toLowerCase()}). Tidak dihitung bolos, istirahat saja.` : !n ? 'Dariku tidak ada misi hari ini.' : nb ? 'Bagianku sudah beres. Tinggal gym dan perawatan, itu dipegang Pak Bara.' : teg ? `${n} dari ${n}. Bagus. Besok ulangi lagi, jangan kendor.` : 'Semua misi hari ini beres. Istirahat yang cukup, ya.') + try0, [{ t: 'Siap!', main: 1, f: bye }, ...more], 'happy');
  const line = !n ? (M.length === 1 && L[0].kind === 'quran' ? `Bahri, sudah baca Al-Qur'an hari ini? Minimal 3 ayat dengan artinya, ${batasTxt(L[0])}.` : teg ? 'Bahri, misi hari ini mana yang sudah selesai?' : 'Halo, Bahri. Misi harianmu mana yang sudah beres?') : (teg ? `${n} selesai, ${L.length} lagi. Jangan berhenti di tengah jalan.` : `${n} sudah. Tinggal ${L.length} lagi, pelan-pelan saja.`);
  say('luna', line + try0, [...L.map(m => ({ t: m.title, small: [batasTxt(m), streak(m) > 1 && `${streak(m)} hari berturut-turut`].filter(Boolean).join(', ') || 'Tandai', task: 1, f: () => tickMisi(m) })), { t: teg ? 'Belum' : 'Nanti ya', f: bye }, ...more], again ? 'happy' : '');
}
async function tickMisi(m, tepat) {
  const b = batas(m), s = day();
  if (b && new Date() > b && tepat == null) return say('luna', `Isya sudah masuk jam ${jam(b)}. Tadi selesainya sebelum atau sesudah Isya?`, [{ t: 'Sebelum Isya', main: 1, f: () => tickMisi(m, true) }, { t: 'Sesudah Isya', f: () => tickMisi(m, false) }, { t: 'Belum selesai', f: bye }]);
  try { await setLog(m, s, true, { telat: [...(m.telat || []).filter(d => d !== s), ...(tepat === false ? [s] : [])] }); cheer(A.luna); setTimeout(() => { if (who === 'luna') missions(true); }, 60); }
  catch (e) { say('luna', 'Centangnya gagal tersimpan. Coba sekali lagi.', [{ t: 'Coba lagi', main: 1, f: () => tickMisi(m, tepat) }]); }
}
let iz = { date: '', alasan: 'Sakit', lingkup: 'semua' }, izMsg = '';
function izinPanel() { iz.date = day(); izMsg = ''; panel('izin', 'Hari izin', 'Dicatat Luna, tidak dihitung bolos', 'luna', izinBody, editMisi); }
function izinBody() {
  const pick = (k, L) => h('div', { cls: 'days', role: 'group' }, ...L.map(([v, n]) => h('button', { type: 'button', cls: 'btn', 'aria-pressed': String(iz[k] === v), on: () => { iz[k] = v; refresh(); } }, n))), d = h('input', { type: 'date', id: 'zd', min: START && day() >= START ? START : plus(day(), -7) }); d.value = iz.date; d.onchange = () => { iz.date = d.value || day(); };
  const put = f => async () => { try { document.activeElement?.blur?.(); await f(); } catch (e) { izMsg = 'Gagal menyimpan. Coba lagi.'; } refresh(); }, L = D.izin.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 20);
  return h('div', { cls: 'detail' }, h('p', null, 'Untuk sakit, ujian, atau bepergian. Laporan tetap menampilkan jumlah hari izinnya.'), h('label', null, 'Alasan'), pick('alasan', [['Sakit', 'Sakit'], ['Ujian', 'Ujian'], ['Bepergian', 'Bepergian'], ['Lainnya', 'Lainnya']]), h('label', null, 'Yang diizinkan'), pick('lingkup', [['semua', 'Semua misi'], ['gym', 'Gym saja']]), h('label', { for: 'zd' }, 'Tanggal'), d,
    h('div', { cls: 'row' }, h('button', { cls: 'btn main', type: 'button', on: put(async () => { await db.doc('izin/' + iz.date).set({ ...iz }); izMsg = `Izin ${tgl(iz.date)} tercatat.`; }) }, 'Catat izin')), h('p', { cls: 'msg', role: 'status' }, izMsg),
    ...L.map(z => h('div', { cls: 'mrow' }, h('div', null, h('b', null, tgl(z.date)), h('span', null, `${z.alasan}, ${z.lingkup === 'gym' ? 'gym saja' : 'semua misi'}`)), h('button', { cls: 'btn', type: 'button', 'aria-label': 'Batalkan izin ' + tgl(z.date), on: put(() => db.doc('izin/' + z.id).delete()) }, 'Batalkan'))));
}
/* ---------- Al-Qur'an ---------- */
/* catatan bacaan di quran/<tanggal>. Begitu ayat hari ini mencapai target, misinya tercentang sendiri; kalau dibatalkan, centang otomatisnya ikut lepas. */
const misiQ = () => active().find(m => m.kind === 'quran'), ayatMin = () => (misiQ() || {}).min || 3;
const kitab = makeQuran({ h, hari: day, baca: () => D.quran, target: ayatMin, simpan: async (s, c) => {
  const m = misiQ(), lama = D.quran.find(x => x.id === s) || {}, n = kitab.total([c]), b = m && batas(m), cukup = n >= ayatMin(), naik = m && cukup && !did(m, s), turun = m && !cukup && lama.auto && did(m, s);
  if (c.awal) return db.doc('quran/awal').set({ date: c.date, at: c.at, awal: true, r: c.r }); await db.doc('quran/' + s).set({ ...c, n, auto: naik ? true : turun ? false : !!lama.auto });
  if (!m) return; const isi = { ...(m.isi || {}), [s]: kitab.rentang(c.r) }, telat = (m.telat || []).filter(d => d !== s);
  if (naik) { await setLog(m, s, true, { isi, telat: b && new Date() > b ? [...telat, s] : telat }); cheer(A.luna); } else if (turun) await setLog(m, s, false, { isi, telat }); else await db.doc('misi/' + m.id).update({ isi });
} });
function quran() { kitab.awal(); panel('quran', "Al-Qur'an", 'Bacaan dan artinya, dicatat Luna', 'luna', () => kitab.badan()); }
function editMisi() { panel('misi', 'Misi harian', 'Dipegang Luna, dicatat per tanggal', 'luna', misiBody); }
const pickDays = new Set([0, 1, 2, 3, 4, 5, 6]);
function misiBody() {
  const msg = h('p', { cls: 'msg', role: 'status' }), t = h('input', { id: 'mt', maxLength: 80, placeholder: 'Contoh: Baca satu paper' }), j = h('input', { id: 'mj', maxLength: 30, placeholder: 'Contoh: 20.00 atau setelah Subuh' }), now = day(), yes = plus(now, -1), p = prog();
  const safe = f => async () => { try { await f(); } catch (e) { msg.textContent = 'Gagal menyimpan. Coba lagi.'; } };
  const row = m => {
    const g = m.kind === 'gym', due = isDue(m, now), sch = g ? (p && p.start ? Object.keys(p.sessions).sort().map(d => HARI[d]).join(', ') : 'Belum dimulai') : m.days && m.days.length && m.days.length < 7 ? m.days.map(d => HARI[d]).join(', ') : 'Setiap hari';
    const q = m.kind === 'quran' && h('input', { 'aria-label': 'Bacaan hari ini', maxLength: 80, placeholder: 'Bacaan hari ini, contoh: Al-Baqarah 1-3' }), last = m.isi && Object.keys(m.isi).filter(d => d < now).sort().pop(); if (q) { q.value = (m.isi || {})[now] || ''; q.onchange = safe(async () => { await db.doc('misi/' + m.id).update({ isi: { ...(D.misi.find(x => x.id === m.id).isi || {}), [now]: q.value.trim() } }); }); }
    return h('div', { cls: 'mrow' }, h('div', null, h('b', null, m.title), h('span', null, [sch, batasTxt(m) || (g ? '' : 'jam belum diisi'), streak(m) && `${streak(m)} ${g ? 'latihan' : 'hari'} berturut-turut`].filter(Boolean).join(' · ')), m.kind === 'rawat' && h('span', null, 'Dipegang Pak Bara'), late(m, now) && h('span', null, 'Hari ini selesai lewat Isya'), last && h('span', null, `Terakhir dibaca: ${m.isi[last]}`)),
      g || m.kind === 'rawat' ? h('button', { cls: 'btn' + (did(m) ? ' main' : ''), type: 'button', on: g ? latihan : perawatan }, did(m) ? 'Selesai hari ini' : g ? 'Buka latihan' : 'Buka perawatan') : h('button', { cls: 'btn' + (did(m) ? ' main' : ''), type: 'button', on: () => did(m) ? safe(() => setLog(m, now, false, { telat: (m.telat || []).filter(d => d !== now) }))() : tickMisi(m) }, did(m) ? 'Selesai hari ini' : due ? 'Tandai selesai' : 'Tidak dijadwalkan'),
      m.kind === 'quran' && h('button', { cls: 'btn main', type: 'button', on: quran }, "Buka Al-Qur'an"), isDue(m, yes) && !did(m, yes) && !(now === START) && h('button', { cls: 'btn', type: 'button', on: safe(() => setLog(m, yes, true)) }, 'Kemarin juga sudah'),
      h('button', { cls: 'btn', type: 'button', 'aria-label': 'Hentikan ' + m.title, on: safe(() => (m.log || []).length ? db.doc('misi/' + m.id).update({ until: now }) : db.doc('misi/' + m.id).delete()) }, 'Hentikan'), q);
  };
  const days = h('div', { cls: 'days', role: 'group', 'aria-label': 'Hari' }, ...[1, 2, 3, 4, 5, 6, 0].map(d => { const b = h('button', { type: 'button', cls: 'btn', 'aria-pressed': String(pickDays.has(d)), on: () => { pickDays.has(d) ? pickDays.delete(d) : pickDays.add(d); b.setAttribute('aria-pressed', String(pickDays.has(d))); } }, HARI[d].slice(0, 3)); return b; }));
  return h('div', { cls: 'detail' }, h('div', { cls: 'row', style: 'margin:0 0 14px' }, h('button', { cls: 'btn main', type: 'button', on: () => laporan() }, 'Laporan bulanan'), h('button', { cls: 'btn', type: 'button', on: izinPanel }, 'Hari izin')), START && now < START && h('p', { cls: 'warn' }, `Masa percobaan. Yang dihitung di laporan mulai ${tgl(START)} ${START.slice(0, 4)}.`), ...active().map(row),
    h('h3', null, 'Tambah misi atau ganti jam'), h('p', null, 'Tulis nama yang sama untuk mengganti jam misi yang sudah ada.'), h('label', { for: 'mt' }, 'Misi'), t, h('label', { for: 'mj' }, 'Jam atau waktu'), j, h('label', null, 'Hari, untuk misi baru'), days,
    h('div', { cls: 'row' }, h('button', { cls: 'btn main', type: 'button', on: safe(async () => { const n = t.value.trim(); if (!n) { msg.textContent = 'Tulis nama misinya dulu.'; return; } const o = active().find(m => m.title.toLowerCase() === n.toLowerCase()), jam = j.value.trim(); if (!o && !pickDays.size) { msg.textContent = 'Pilih minimal satu hari.'; return; } t.value = j.value = ''; document.activeElement?.blur(); if (o) await db.doc('misi/' + o.id).update({ jam }); else await db.doc('misi/m-' + Date.now()).set({ title: n, jam, order: D.misi.length + 1, days: [...pickDays].sort(), since: day(), log: [] }); }) }, 'Simpan misi')), msg);
}

/* target berikutnya dihitung dari hasil terakhir gerakan yang sama: naik kalau semua set mencapai batas atas dengan sisa tenaga, turun kalau nyeri, gagal dua kali, atau lama libur */
const range = r => { const m = /^(\d+)(?:-(\d+))?/.exec(r || ''); return m ? [+m[1], +(m[2] || m[1])] : [0, 0]; }, unit = r => /detik/.test(r || '') ? ' detik' : /meter/.test(r || '') ? ' m' : ' rep', repsOf = e => (String(e.reps || '').match(/\d+/g) || []).map(Number), round5 = n => Math.round(n * 2) / 2;
/* gerakan rumahan ditandai h, supaya riwayat dan targetnya terpisah dari gerakan gym yang namanya sama */
const histEx = (n, s, rmh) => D.latihan.filter(x => x.date < s).sort((a, b) => b.date.localeCompare(a.date)).flatMap(d => (d.ex || []).filter(e => e.n === n && !!e.h === !!rmh && (repsOf(e).length || e.nyeri)).map(e => ({ ...e, date: d.date })));
function target(q, s, k, light) {
  const [lo, hi] = range(q.r), H = histEx(q.n, s, q.h), l = H[0], S1 = light ? Math.max(1, Math.ceil(q.s / 2)) : q.s, low = k === '2' || k === '6', out = (kg, rep, why, act = '') => ({ kg, rep, sets: S1, why: light && act !== 'nyeri' ? 'Minggu deload: beban sama, set separuh. Biar badan pulih.' : why, act: light && act !== 'nyeri' ? 'deload' : act });
  if (!l) return out(q.kg ?? null, lo, q.h ? 'Pertama kali. Pilih versi yang menyisakan 1-3 repetisi.' : q.kg ? 'Beban awal ini perkiraan. Kalau tersisa lebih dari 3 repetisi, naikkan sedikit.' : q.note ? q.note[0].toUpperCase() + q.note.slice(1) + '.' : 'Cari beban yang menyisakan sekitar 2-3 repetisi.', 'baru');
  const kg = num(l.kg), R = repsOf(l), rir = l.rir == null || l.rir === '' ? null : +l.rir, [llo, lhi] = range(l.r || q.r), full = R.length >= Math.min(q.s, l.sets || q.s), top = full && R.every(v => v >= lhi), fail = R.some(v => v < llo), gap = Math.round((pd(s) - pd(l.date)) / 864e5), inc = low ? (kg >= 60 ? 5 : 2.5) : q.ph || kg < 20 ? 1 : 2.5, bw = !kg, add = bw && /mulai dengan berat badan/.test(q.note || ''), step = /detik/.test(q.r) ? 5 : 1, best = Math.min(...R);
  if (l.nyeri) return out(bw ? null : round5(kg * .85), lo, 'Terakhir kamu mencatat nyeri. Turunkan beban atau ganti gerakannya, dan berhenti kalau nyeri tajam muncul lagi.', 'nyeri');
  if (bw && !/berat badan/.test(q.note || '')) return out(q.kg ?? null, lo, 'Beban terakhir belum tercatat. Isi kg-nya, supaya targetnya bisa mengikuti.', 'baru');
  if (gap > 14) return out(bw ? null : round5(kg * .9), lo, bw ? `Sudah ${gap} hari sejak terakhir. Mulai lagi dari ${lo}${unit(q.r)}.` : `Sudah ${gap} hari sejak terakhir. Mulai lagi 10% lebih ringan.`, 'turun');
  if ((top && rir != null && rir >= 2) || (full && !fail && rir >= 4)) return bw && !add ? out(null, best + step, `Target tercapai dengan sisa ${rir >= 4 ? '4 atau lebih' : rir} repetisi. Tambah${unit(q.r) === ' detik' ? ' 5 detik' : ' 1 repetisi'} per set.`, 'naik') : out(round5((kg || 0) + (bw ? 2.5 : inc)), lo, `Semua set tercapai dengan sisa tenaga. Naik ${idn(bw ? 2.5 : inc)} kg atau langkah terkecil alatmu, repetisi mulai lagi dari ${lo}.`, 'naik');
  if (top) return out(kg, hi, rir == null ? 'Repetisinya sudah penuh. Isi sisa tenaga supaya aku tahu kapan beban boleh naik.' : 'Repetisi penuh, tapi tenaganya hampir habis. Ulangi sampai tersisa sekitar 2 repetisi.', 'tahan');
  if (fail) { const p = H[1], two = p && num(p.kg) === kg && repsOf(p).some(v => v < range(p.r || q.r)[0]); return (two || rir === 0) && !bw ? out(round5(kg * .95), lo, two ? 'Dua kali belum sampai batas bawah. Turunkan sedikit, rapikan gerakannya.' : 'Belum sampai batas bawah dan tenaga habis. Turunkan sedikit.', 'turun') : out(kg, lo, `Beban tetap. Kejar minimal ${lo}${unit(q.r)} di semua set.`, 'tahan'); }
  return out(kg, Math.max(lo, Math.min(hi, best + step)), `${bw ? '' : 'Beban tetap. '}Tambah ${step} ${step > 1 ? 'detik' : 'repetisi'} dari set terlemahmu.`, 'rep');
}
const tTxt = (t, q) => `${t.sets} × ${t.rep}${unit(q.r)}${/per sisi/.test(q.r) ? ' per sisi' : ''}` + (t.kg ? `, ${idn(t.kg)} kg${q.ph ? ' per tangan' : ''}` : '');
const CJ = ['Lari', 'Jalan', 'Sepeda'], cardioOf = d => d.lari && num(d.lari.menit) ? { m: num(d.lari.menit), v: num(d.lari.kmj) || 0, j: d.lari.jenis || 'Lari', enteng: d.lari.enteng } : null;
function cardioTarget(s, seg, jenis) {
  const l = D.latihan.filter(x => x.date < s && cardioOf(x) && cardioOf(x).j === jenis).sort((a, b) => b.date.localeCompare(a.date))[0]; if (!l) return { m: seg[0], v: null, why: 'Pilih kecepatan yang masih bisa sambil ngobrol.' };
  const c = cardioOf(l), v = c.v || null; if (c.enteng === false) return { m: Math.max(10, Math.min(seg[1], c.m)), v: v && round5(Math.max(3, v - .5)), why: 'Terakhir terlalu berat untuk zone 2. Pelankan sedikit.' };
  if (c.m < seg[1]) return { m: Math.min(seg[1], Math.max(seg[0], c.m + (c.enteng ? 5 : 0))), v, why: c.enteng ? 'Terakhir enteng. Tambah waktunya dulu, kecepatan tetap.' : 'Samakan dengan yang terakhir.' };
  return c.enteng ? { m: seg[1], v: v && round5(v + .5), why: 'Waktunya sudah penuh dan masih enteng. Kecepatan naik 0,5 km/jam.' } : { m: seg[1], v, why: 'Pertahankan waktu dan kecepatannya.' };
}

/* menu latihan hari ini: W adalah salinan kerja, supaya isian tidak hilang saat data dari server masuk */
function gym() {
  const p = prog(), t = day(), k = session(t), g = active().find(m => m.kind === 'gym'), ok = g && did(g), pw = p && p.start ? plus(weekFrom(t), -7) : '', wd = pw && weekFrom(t) === t && weekStat(pw).days.length;
  const L = !ready ? 'Sebentar, papannya masih dimuat.' : !p || !g ? 'Program latihan belum ada di sini.' : !p.start ? 'Pilih tanggal mulai. Setelah itu tidak ada alasan.' : ok ? 'Latihan hari ini selesai. Respek.' : izin(t, g) ? 'Hari ini kamu izin. Pulihkan badan dulu.' : k ? `Hari ini ${p.sessions[k].focus}, ${p.sessions[k].ex.length} gerakan. Angkat, catat, ulangi.` : `Hari ini ${(p.easy[dow(t)] || 'istirahat').toLowerCase()}. Otot tumbuh waktu kamu istirahat.`;
  const rw = active().find(m => m.kind === 'rawat'), sisa = rw && ready ? rawatSisa(t) : '';
  say('coach', L + sisa + (wd ? ' Analisis minggu lalu sudah siap.' : '') + (p && k && !ok && t < START ? ' Ini masih percobaan, cari beban yang pas dulu.' : ''), [p && g && { t: ok ? 'Lihat catatan hari ini' : k ? 'Mulai latihan' : 'Cardio, mobilitas, atau susulan', main: 1, f: latihan }, p && g && k && !ok && !izin(t, g) && rumahSes(k) && !(wDoc(t) || {}).rumah && { t: 'Tidak bisa ke gym? Latihan di rumah', f: () => { pindah(true); latihan(); } }, rw && { t: 'Perawatan muka dan badan', main: ok || !k ? 1 : 0, f: perawatan }, p && p.start && { t: 'Analisis mingguan', f: () => mingguan(wd ? pw : undefined) }, { t: 'Nanti', f: bye }], ok ? 'happy' : S.tone === 'tegas' ? 'strict' : '');
}
let W = null, inflight = 0, gymMsg = '';
const wDoc = s => D.latihan.find(x => x.id === s), rumahSes = k => ((prog() || {}).rumah || {}).sessions?.[k], sessEx = (k, rmh) => (rmh ? rumahSes(k) : prog().sessions[k]).ex.map(e => ({ n: e.n, ok: false, kg: '', reps: '', r: e.r, ...(rmh ? { h: 1 } : {}) }));
/* daftar gym dan rumah disimpan berdampingan, jadi isian yang sudah ada tidak hilang waktu pindah */
function pindah(rmh) { const w = workOn(day()); if (!!w.rumah === rmh || !w.sesi || (rmh && !rumahSes(w.sesi))) return; w.rumah = rmh; if (!w.ex.some(e => !!e.h === rmh)) w.ex = [...w.ex, ...sessEx(w.sesi, rmh)]; saveW(); }
function latihan() { panel('gym', 'Latihan hari ini', 'Program 12 minggu, dijaga Pak Bara', 'coach', gymBody); }
function workOn(s) { const d = wDoc(s); if (!W || W.date !== s) W = null; if (!inflight && d) { const { id, ...v } = JSON.parse(JSON.stringify(d)); W = v; } if (!W) { const k = session(s); W = { date: s, sesi: k, ex: k ? sessEx(k) : [], cardio: false, mobi: false, kg: '', note: '' }; } return W; }
async function saveW(extra) {
  const w = W, m = active().find(x => x.kind === 'gym'); inflight++; gymMsg = '';
  try { await db.doc('latihan/' + w.date).set(JSON.parse(JSON.stringify(w))); if (extra != null && m) { await setLog(m, w.date, extra); if (extra) cheer(A.coach); } } catch (e) { gymMsg = 'Gagal menyimpan. Coba lagi.'; }
  inflight--; if (view && view.key === 'gym') refresh();
}
function gymBody() {
  const p = prog(), s = day(); if (!p) return h('p', null, 'Program latihan belum ada di sini.');
  const err = h('p', { cls: 'msg', role: 'status' }, gymMsg), setStart = v => async () => { if (!v()) return; try { document.activeElement?.blur?.(); await db.doc('program/gym').update({ start: v() }); W = null; } catch (e) { err.textContent = 'Gagal menyimpan. Coba lagi.'; } };
  const mon = plus(monday(s), 7), di = h('input', { type: 'date', id: 'gs', min: s }), starter = () => [h('div', { cls: 'row' }, h('button', { cls: 'btn main', type: 'button', on: setStart(() => s) }, `Mulai hari ini (${tgl(s)})`), h('button', { cls: 'btn', type: 'button', on: setStart(() => mon) }, `Mulai ${tgl(mon)}`)), h('label', { for: 'gs' }, 'Atau tanggal lain'), di, h('div', { cls: 'row' }, h('button', { cls: 'btn', type: 'button', on: setStart(() => di.value) }, 'Pakai tanggal ini'))];
  if (!p.start) return h('div', { cls: 'detail' }, h('h3', null, 'Kapan minggu pertama dimulai?'), h('p', null, 'Latihan Senin, Selasa, Kamis, dan Sabtu. Sesi baru dihitung sejak tanggal mulai, jadi hari sebelumnya tidak dianggap bolos.'), ...starter(), err);
  if (s < p.start && !(s < START)) return h('div', { cls: 'detail' }, h('h3', null, `Mulai ${tgl(p.start)}`), h('p', null, 'Sampai hari itu, istirahat dan siapkan jadwalmu.'), fold('gstart', 'Ganti tanggal mulai', starter()), err);
  const w = workOn(s), n = weekNo(s), rmh = !!(w.rumah && w.sesi && rumahSes(w.sesi)), ses = w.sesi && (rmh ? rumahSes(w.sesi) : p.sessions[w.sesi]), EX = w.ex.filter(e => !!e.h === rmh), gm = active().find(m => m.kind === 'gym'), done = gm && did(gm, s), light = (p.deload || []).includes(n), seg = p.cardio.min[Math.max(0, Math.min(2, Math.floor((n - 1) / 4)))], from = weekFrom(s), inWeek = f => D.latihan.filter(x => x.date >= from && x.date < s && x[f]).length + (w[f] ? 1 : 0);
  const field = (o, k, ph, lab, mode) => { const i = h('input', { 'aria-label': lab, placeholder: ph, maxLength: 40, inputMode: mode || 'text' }); i.value = o[k] || ''; i.oninput = () => { o[k] = i.value.trim(); }; i.onchange = () => saveW(); return i; };
  const all = () => EX.length > 0 && EX.every(e => e.ok), pick = (lab, L, cur, f) => h('div', { cls: 'seg', role: 'group', 'aria-label': lab }, h('span', null, lab), ...L.map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(cur === v), on: () => { f(cur === v ? null : v); saveW(); } }, t)));
  const tog = (o, k, a, after) => h('button', { type: 'button', cls: 'tick', 'aria-pressed': String(!!o[k]), 'aria-label': a, on: () => { o[k] = !o[k]; saveW(after && all() && !done ? true : undefined); } }, o[k] ? '✓' : '');
  const ex = EX.map((e, i) => {
    const q = { ...((ses ? ses.ex.find(r => r.n === e.n) : null) || { n: e.n, s: 3, r: e.r || '8-12', ...(rmh ? { note: 'berat badan' } : {}) }), ...(rmh ? { h: 1 } : {}) }, cara = rmh ? (q.note || '').replace(/^berat badan\.? ?/, '') : '', t = target(q, s, w.sesi, light), l = histEx(e.n, s, rmh)[0], cur = (e.reps || '').split(','), box = Array.from({ length: Math.max(t.sets, repsOf(e).length) }, (_, j) => { const b = h('input', { inputMode: 'numeric', maxLength: 4, 'aria-label': `${e.n}, set ${j + 1}`, placeholder: String(t.rep) }); b.value = (cur[j] || '').trim(); b.oninput = () => { const a = Array.from({ length: Math.max(cur.length, j + 1) }, (_, x) => (cur[x] || '').trim()); a[j] = b.value.replace(/\D/g, ''); cur.splice(0, cur.length, ...a); e.reps = a.join(',').replace(/,+$/, ''); e.r = q.r; e.sets = t.sets; if (q.ph) e.ph = true; }; b.onchange = () => saveW(); return b; });
    return h('div', { cls: 'ex' + (e.ok ? ' ok' : '') }, tog(e, 'ok', 'Selesai: ' + e.n, true), h('div', null, h('b', null, `${i + 1}. ${e.n}`), h('strong', { cls: 'tgt ' + t.act }, tTxt(t, q)), rmh && q.ganti && h('span', null, q.ganti === e.n ? 'Sama seperti di gym.' : `Pengganti ${q.ganti}.`), cara && h('span', null, cara + '.'), h('span', null, t.why), l && h('span', null, `Terakhir ${pd(l.date).getDate()} ${BL[pd(l.date).getMonth()]}: ${[num(l.kg) && idn(num(l.kg)) + ' kg', l.reps && l.reps.replace(/,/g, ', ') + unit(q.r)].filter(Boolean).join(' × ')}${l.rir != null ? `, sisa ${l.rir}` : ''}`)),
      h('div', { cls: 'sets' }, !rmh && h('label', null, h('span', null, q.ph ? 'kg/tangan' : 'kg'), field(e, 'kg', t.kg ? idn(t.kg) : '0', 'Beban ' + e.n, 'decimal')), ...box.map((b, j) => h('label', null, h('span', null, unit(q.r) === ' rep' ? `Set ${j + 1}` : `Set ${j + 1},${unit(q.r)}`), b))),
      pick('Sisa tenaga (rep)', [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4+']], e.rir ?? null, v => { e.rir = v; }), h('div', { cls: 'row', style: 'margin:0;flex:1 1 100%' }, (t.kg || num(e.kg) || /berat badan/.test(q.note || '')) && h('button', { cls: 'btn', type: 'button', on: () => { if (t.kg && !num(e.kg)) e.kg = String(t.kg); e.reps = Array(t.sets).fill(t.rep).join(','); e.r = q.r; e.sets = t.sets; if (q.ph) e.ph = true; e.ok = true; saveW(all() && !done ? true : undefined); } }, 'Sesuai target'), h('button', { cls: 'btn' + (e.nyeri ? ' sakit' : ''), type: 'button', 'aria-pressed': String(!!e.nyeri), on: () => { e.nyeri = !e.nyeri; saveW(); } }, e.nyeri ? 'Nyeri tercatat' : 'Ada nyeri')));
  });
  const lr = w.lari || (w.lari = { jenis: 'Lari', menit: '', kmj: '', enteng: null }), ct = cardioTarget(s, seg, lr.jenis), dist = num(lr.menit) && num(lr.kmj) ? num(lr.menit) * num(lr.kmj) / 60 : 0, cf = (k, ph, lab) => { const i = field(lr, k, ph, lab, 'decimal'); i.onchange = () => { if (num(lr.menit)) w.cardio = true; saveW(); }; return i; };
  const wt = field(w, 'kg', 'Contoh: 67', 'Berat badan', 'decimal'), nt = field(w, 'note', 'Contoh: kurang tidur', 'Catatan'), nx = h('input', { id: 'nx', maxLength: 40, placeholder: 'Contoh: Push-up' }), okN = EX.filter(e => e.ok).length;
  return h('div', { cls: 'detail' }, h('h3', null, ses ? ses.focus : p.easy[dow(s)] || 'Istirahat'), h('div', { cls: 'chips' }, chip(!n ? 'Percobaan, belum dihitung' : n > p.weeks ? 'Setelah program' : `Minggu ${n} dari ${p.weeks}`, 'gold'), light && chip('Deload', 'q'), done && chip('Selesai hari ini', 'green')),
    ses && rumahSes(w.sesi) && h('div', { cls: 'seg', role: 'group', 'aria-label': 'Tempat latihan', style: 'margin:0 0 12px' }, h('span', null, 'Tidak bisa ke gym? Pilih di rumah'), ...[[false, 'Di gym'], [true, 'Di rumah']].map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(rmh === v), on: () => pindah(v) }, t))),
    EX.length > 0 && h('div', { cls: 'bar big' }, h('i', null, h('em', { style: `width:${okN / EX.length * 100}%` })), h('span', null, `${okN} dari ${EX.length} gerakan`)),
    rmh ? h('p', { cls: 'hint' }, p.rumah.hint) : ses ? h('p', { cls: 'hint' }, 'Istirahat 2-3 menit untuk gerakan besar, 1-2 menit untuk gerakan kecil. Hentikan gerakan yang menimbulkan nyeri tajam.') : h('p', null, 'Hari ini memang tidak ada jadwal latihan beban, jadi tidak dihitung bolos.'), ...ex,
    fold('exx', 'Tambah gerakan lain', [nx, h('div', { cls: 'row', style: 'margin:8px 0 12px' }, h('button', { cls: 'btn', type: 'button', on: () => { const v = nx.value.trim(); if (!v || EX.some(e => e.n.toLowerCase() === v.toLowerCase())) return; w.ex.push({ n: v, ok: false, kg: '', reps: '', r: '8-12', ...(rmh ? { h: 1 } : {}) }); nx.blur(); saveW(); } }, 'Tambahkan'))]),
    ses && h('div', { cls: 'row' }, h('button', { cls: 'btn' + (done ? '' : ' main'), type: 'button', on: () => saveW(!done) }, done ? 'Batalkan selesai' : 'Latihan selesai'), w.sesi !== session(s) && !done && h('button', { cls: 'btn', type: 'button', on: () => { w.sesi = ''; w.ex = []; w.rumah = false; saveW(); } }, 'Batal susulan')),
    !ses && fold('susul', 'Ada latihan yang terlewat? Kerjakan susulan', Object.keys(p.sessions).map(k => h('button', { cls: 'btn', type: 'button', style: 'margin:0 8px 8px 0', on: () => { w.sesi = k; w.ex = [...sessEx(k), ...w.ex]; saveW(); } }, p.sessions[k].focus))),
    h('h3', null, 'Lari dan cardio'), h('div', { cls: 'ex' + (w.cardio ? ' ok' : '') }, tog(w, 'cardio', 'Cardio selesai'), h('div', null, h('b', null, `Cardio zone 2, minggu ini ${inWeek('cardio')} dari ${p.cardio.n}`), h('strong', { cls: 'tgt' }, `${ct.m} menit` + (ct.v ? `, ${idn(ct.v)} km/jam` : '')), rmh && p.rumah.cardio && h('span', null, p.rumah.cardio), h('span', null, ct.why), dist > 0 && h('span', null, `Hari ini ${idn(dist)} km`)), pick('Jenis', CJ.map(j => [j, j]), lr.jenis, v => { if (v) lr.jenis = v; }),
      h('div', { cls: 'sets' }, h('label', null, h('span', null, 'Menit'), cf('menit', String(ct.m), 'Lama cardio dalam menit')), h('label', null, h('span', null, 'Kecepatan km/jam'), cf('kmj', ct.v ? idn(ct.v) : '7', 'Kecepatan km per jam'))), pick('Masih bisa sambil ngobrol?', [[true, 'Ya'], [false, 'Tidak']], lr.enteng ?? null, v => { lr.enteng = v; })),
    h('div', { cls: 'ex' + (w.mobi ? ' ok' : '') }, tog(w, 'mobi', 'Mobilitas selesai'), h('div', null, h('b', null, 'Mobilitas'), h('span', null, `${p.mobility.min} menit. Minggu ini ${inWeek('mobi')} dari ${p.mobility.n}`))),
    h('label', null, 'Berat badan pagi ini (kg), kalau menimbang'), wt, h('label', null, 'Catatan, kalau ada'), nt, h('p', { cls: 'hint', style: 'margin-top:10px' }, `Target protein ${p.protein[0]}-${p.protein[1]} g per hari.`), h('div', { cls: 'row', style: 'margin:0 0 12px' }, h('button', { cls: 'btn', type: 'button', on: () => mingguan() }, 'Analisis mingguan')), fold('gstart', 'Ganti tanggal mulai', starter()), err);
}

/* perawatan muka dan badan, dari program 12 minggu. rawat/<tanggal> = centang dan ukuran hari itu */
const RAWAT = { pagi: [['p1', 'Sabun muka yang lembut'], ['p2', 'Pelembap'], ['p3', 'Sunscreen SPF 50+']], malam: [['m1', 'Sabun muka yang lembut'], ['m2', 'Pelembap']], postur: [['c1', 'Chin tuck, 2 × 10'], ['c2', 'Wall slide, 2 × 12'], ['c3', 'Tarik belikat ke belakang, 2 × 12'], ['c4', 'Gerak leher pelan-pelan']], POSTUR_N: 3 };
const UKUR = [['pinggang', 'Lingkar pinggang (cm)', 7], ['dada', 'Lingkar dada (cm)', 14], ['lengan', 'Lingkar lengan (cm)', 14], ['foto', 'Foto progres', 28]];
const rDoc = s => D.rawat.find(x => x.id === s) || { ok: {} }, beres = (s, g) => RAWAT[g].every(([i]) => (rDoc(s).ok || {})[i]), berapa = (from, to, f) => D.rawat.filter(x => x.id >= from && x.id <= to && f(x.id)).length;
const rawatSisa = t => { const pg = !beres(t, 'pagi'), ml = !beres(t, 'malam'), j = new Date().getHours(); return pg && j < 15 ? ' Muka pagi belum: sabun, pelembap, sunscreen.' : ml && j >= 18 ? ' Sebelum tidur, cuci muka dan pakai pelembap.' : !pg && !ml ? ' Perawatan muka hari ini beres.' : ''; };
let rawMsg = '';
function perawatan() { panel('rawat', 'Perawatan diri', 'Muka, postur, dan ukuran badan, dijaga Pak Bara', 'coach', rawatBody, gym); }
function rawatBody() {
  const s = day(), d = rDoc(s), ok = d.ok || {}, from = weekFrom(s), p = prog(), m = active().find(x => x.kind === 'rawat');
  const put = async x => { rawMsg = ''; try { const { id, ...o } = rDoc(s), v = { ...o, date: s, ok: { ...(o.ok || {}), ...(x.ok || {}) }, ...x.v }; await db.doc('rawat/' + s).set(v); const full = [...RAWAT.pagi, ...RAWAT.malam].every(([i]) => v.ok[i]); if (m && full !== did(m)) { await setLog(m, s, full); if (full) cheer(A.coach); } } catch (e) { rawMsg = 'Gagal menyimpan. Coba lagi.'; } refresh(); };
  const tick = (i, t, sub) => h('div', { cls: 'ex' + (ok[i] ? ' ok' : '') }, h('button', { cls: 'tick', type: 'button', 'aria-pressed': String(!!ok[i]), 'aria-label': 'Selesai: ' + t, on: () => put({ ok: { [i]: !ok[i] } }) }, ok[i] ? '✓' : ''), h('div', null, h('b', null, t), sub && h('span', null, sub)));
  const sect = (t, g, hint) => { const n = RAWAT[g].filter(([i]) => ok[i]).length; return [h('h3', null, t), hint && h('p', { cls: 'hint' }, hint), ...RAWAT[g].map(([i, x]) => tick(i + '', x)), n < RAWAT[g].length && h('div', { cls: 'row', style: 'margin:8px 0 0' }, h('button', { cls: 'btn', type: 'button', on: () => put({ ok: Object.fromEntries(RAWAT[g].map(([i]) => [i, true])) }) }, 'Centang semua'))]; };
  const last = k => D.rawat.filter(x => x.id < s && x[k]).sort((a, b) => b.id.localeCompare(a.id))[0], uk = UKUR.map(([k, t, n]) => { const l = last(k), due = !l || Math.round((pd(s) - pd(l.id)) / 864e5) >= n, sub = l ? `Terakhir ${tgl(l.id)}${k === 'foto' ? '' : `: ${idn(num(l[k]))} cm`}. ${due ? 'Waktunya lagi.' : `Berikutnya ${tgl(plus(l.id, n))}.`}` : `Tiap ${n / 7 === 1 ? 'minggu' : n / 7 + ' minggu'}.`;
    if (k === 'foto') return h('div', { cls: 'ex' + (d.foto ? ' ok' : '') }, h('button', { cls: 'tick', type: 'button', 'aria-pressed': String(!!d.foto), 'aria-label': 'Selesai: ' + t, on: () => put({ v: { foto: !d.foto } }) }, d.foto ? '✓' : ''), h('div', null, h('b', null, t), h('span', null, sub + ' Cahaya dan posisi yang sama. Fotonya cukup di HP-mu.')));
    const i = h('input', { inputMode: 'decimal', id: 'uk-' + k, maxLength: 6, placeholder: l ? idn(num(l[k])) : 'cm' }); i.value = d[k] || ''; i.onchange = () => { i.blur(); put({ v: { [k]: num(i.value) ? String(num(i.value)) : '' } }); }; return h('div', { cls: 'ukur' }, h('label', { for: 'uk-' + k }, t), h('span', null, sub), i); });
  const pr = p && p.protein ? `${p.protein[0]}-${p.protein[1]} g` : '110-135 g';
  return h('div', { cls: 'detail' }, h('p', { cls: 'hint', style: 'margin-top:0' }, `Minggu ini muka pagi ${berapa(from, s, x => beres(x, 'pagi'))} hari, muka malam ${berapa(from, s, x => beres(x, 'malam'))} hari.`), ...sect('Muka, pagi', 'pagi').filter(Boolean), ...sect('Muka, malam', 'malam').filter(Boolean),
    h('p', { cls: 'hint', style: 'margin-top:10px' }, 'Kalau mau mencoba produk baru, satu per satu. Hentikan kalau kulit perih atau memerah.'),
    ...sect('Postur', 'postur', `Minggu ini ${berapa(from, s, x => beres(x, 'postur'))} dari ${RAWAT.POSTUR_N} kali. Hentikan kalau ada nyeri tajam.`).filter(Boolean),
    h('h3', null, 'Makan dan minum'), tick('protein', `Protein ${pr} tercapai`), tick('minum', 'Minum cukup sepanjang hari'), h('h3', null, 'Ukur badan'), ...uk, h('p', { cls: 'hint' }, 'Berat badan diisi di menu latihan, 3 pagi per minggu.'), h('p', { cls: 'msg', role: 'status' }, rawMsg));
}

/* analisis mingguan */
const weekFrom = s => { const n = weekNo(s); return n ? plus(prog().start, (n - 1) * 7) : monday(s); };
const vol = e => / (detik|m)$/.test(unit(e.r)) ? 0 : (num(e.kg) || 0) * (e.ph ? 2 : 1) * repsOf(e).reduce((a, b) => a + b, 0);
function weekStat(from, src = D.latihan) {
  const p = prog(), n = weekNo(from), to = p.start && !n ? (plus(from, 6) < p.start ? plus(from, 6) : plus(p.start, -1)) : plus(from, 6), days = src.filter(d => d.date >= from && d.date <= to && ((d.ex || []).some(e => e.ok || repsOf(e).length) || d.cardio || d.mobi || num(d.kg))).sort((a, b) => a.date.localeCompare(b.date)), E = days.flatMap(d => (d.ex || []).filter(e => repsOf(e).length || e.nyeri).map(e => ({ ...e, date: d.date }))), g = D.misi.find(m => m.kind === 'gym'), all = Array.from({ length: Math.round((pd(to) - pd(from)) / 864e5) + 1 }, (_, i) => plus(from, i)), R = E.filter(e => e.rir != null).map(e => +e.rir), C1 = days.map(cardioOf).filter(Boolean), kg = days.map(d => num(d.kg)).filter(Boolean), avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  return { from, to, n, days, E, plan: all.filter(s => session(s) && !(g && izin(s, g))).length, sess: g ? all.filter(s => did(g, s)).length : 0, sets: E.reduce((a, e) => a + repsOf(e).length, 0), vol: E.reduce((a, e) => a + vol(e), 0), rir: avg(R), min: C1.reduce((a, c) => a + c.m, 0), km: C1.reduce((a, c) => a + c.m * c.v / 60, 0), cn: days.filter(d => d.cardio).length, mobi: days.filter(d => d.mobi).length, kg: avg(kg), pain: [...new Set(E.filter(e => e.nyeri).map(e => e.n))] };
}
/* skor hanya untuk membandingkan minggu: beban dikali perkiraan kekuatan dari repetisi terbaik (rumus Epley) */
const score = e => { const r = Math.max(0, ...repsOf(e)), k = num(e.kg); return k ? k * (1 + r / 30) : r; };
/* beban naik dengan repetisi tetap di dalam rentang dihitung naik, walau repetisinya berkurang */
const cmp = (b, o) => { const x = num(b.kg) || 0, y = num(o.kg) || 0, t = e => repsOf(e).reduce((a, c) => a + c, 0) / Math.max(1, repsOf(e).length); return x > y && Math.min(...repsOf(b)) >= range(b.r)[0] ? 1 : x === y ? Math.sign(Math.round((t(b) - t(o)) * 10)) : Math.sign(Math.round((score(b) - score(o)) * 10)); };
const bestOf = (E, n, rmh) => E.filter(e => e.n === n && !!e.h === !!rmh && repsOf(e).length).sort((a, b) => score(b) - score(a))[0];
function mingguan(from) { from = from || weekFrom(day()); panel('ming' + from, 'Analisis mingguan', 'Dihitung Pak Bara dari catatan latihanmu', 'coach', () => mingBody(from), latihan); }
function rawLi(from, to) {
  const now = day(), e = to < now ? to : now, n = Math.round((pd(e) - pd(from)) / 864e5) + 1, L = D.rawat.filter(x => x.id >= from && x.id <= e); if (n < 1 || !D.rawat.length) return [];
  const pg = berapa(from, e, x => beres(x, 'pagi')), ml = berapa(from, e, x => beres(x, 'malam')), ps = berapa(from, e, x => beres(x, 'postur')), pt = L.filter(x => (x.ok || {}).protein).length, low = pg <= ml ? 'pagi' : 'malam', uk = UKUR.slice(0, 3).flatMap(([k, t]) => { const a = D.rawat.filter(x => x[k] && x.id <= e).sort((a, b) => a.id.localeCompare(b.id)); return a.length && a[a.length - 1].id >= from ? [h('li', null, `${t.replace(' (cm)', '')} ${idn(num(a[a.length - 1][k]))} cm` + (a.length > 1 ? `, sebelumnya ${idn(num(a[a.length - 2][k]))} cm` : ''))] : []; });
  return [h('h3', null, 'Perawatan'), h('ul', null, h('li', null, `Muka pagi ${pg} dari ${n} hari, malam ${ml} dari ${n} hari`), h('li', null, `Postur ${ps} dari ${RAWAT.POSTUR_N} kali, protein tercapai ${pt} dari ${n} hari`), ...uk), Math.min(pg, ml) < n * .7 && n > 3 && h('p', { cls: 'hint' }, `Yang paling sering terlewat bagian ${low}. Taruh produknya di dekat ${low === 'pagi' ? 'wastafel, pakai sebelum keluar rumah' : 'sikat gigi, pakai setelah menyikat gigi'}.`)].filter(Boolean);
}
function mingBody(from) {
  const p = prog(), w = weekStat(from), prevF = weekFrom(plus(from, -1)), v = weekStat(prevF), now = day(), cur = now >= from && now <= w.to, next = plus(w.to, 1), nn = weekNo(next), T1 = [], light = (p.deload || []).includes(w.n), pv = v.vol ? Math.round((w.vol - v.vol) / v.vol * 100) : null, sg = x => (x > 0 ? '+' : '') + x + '%';
  const rmhW = [...new Set(w.E.filter(e => e.h).map(e => e.date))].length, names = [...new Map(w.E.map(e => [e.n + (e.h ? '|h' : ''), e])).values()], rows = names.map(({ n: m, h: rh }) => { const b = bestOf(w.E, m, rh), old = histEx(m, from, rh).filter(e => repsOf(e).length), o = old.length && bestOf(old.filter(e => e.date === old[0].date), m, rh); return { m, rh, n: m + (rh ? ' (rumah)' : ''), b, o, d: b && o ? cmp(b, o) : null }; });
  if (w.pain.length) T1.push([`Nyeri di ${w.pain.join(', ')}`, 'Target berikutnya kuturunkan. Kalau nyerinya tajam atau tidak hilang, hentikan gerakan itu dan periksakan.']);
  if (!cur && w.sess < w.plan) T1.push([`${w.sess} dari ${w.plan} sesi`, 'Konsistensi dulu, baru beban. Latihan yang terlewat bisa disusul di hari istirahat.']); else if (w.plan && w.sess >= w.plan) T1.push(['Semua sesi selesai', 'Ini yang paling menentukan hasil. Ulangi minggu depan.']);
  if (w.rir != null && !light) T1.push(w.rir < 1 ? ['Intensitas terlalu tinggi', `Rata-rata tersisa ${idn(w.rir)} repetisi. Sasarannya 1-3, jadi berhenti sedikit lebih awal.`] : w.rir > 3 ? ['Intensitas terlalu ringan', `Rata-rata tersisa ${idn(w.rir)} repetisi. Bebannya akan kunaikkan begitu repetisinya tercapai.`] : ['Intensitas pas', `Rata-rata tersisa ${idn(w.rir)} repetisi, di dalam sasaran 1-3.`]);
  if (rmhW) T1.push([`${rmhW} sesi di rumah`, 'Dihitung penuh. Total beban hanya dari gerakan di gym, jadi angkanya bisa lebih kecil.']);
  if (!cur && pv != null && !rmhW && !v.E.some(e => e.h) && !light && !(p.deload || []).includes(v.n) && w.n > 1) { if (pv > 25) T1.push([`Total beban naik ${pv}%`, 'Lonjakan besar. Minggu depan jangan menambah set, cukup ikuti target.']); else if (pv < -20 && w.sess >= v.sess) T1.push([`Total beban turun ${-pv}%`, 'Jumlah sesinya sama tapi hasilnya turun. Cek tidur dan makanmu.']); }
  const up = rows.filter(r => r.d === 1).length, dn = rows.filter(r => r.d === -1); if (up) T1.push([`${up} gerakan meningkat`, rows.filter(r => r.d === 1).map(r => r.n).join(', ') + '.']); if (dn.length && !light) T1.push([`${dn.length} gerakan menurun`, dn.map(r => r.n).join(', ') + '. Sekali turun itu biasa, dua kali baru bebannya kuturunkan.']);
  const flat = rows.filter(r => { const A = histEx(r.m, next, r.rh).filter(e => repsOf(e).length), H = A.filter(e => e.r === A[0].r); return !light && H.length >= 4 && [0, 1, 2].every(i => cmp(H[i], H[3]) <= 0); }).map(r => r.n); if (flat.length) T1.push(['Mandek', `${flat.join(', ')} belum meningkat dalam 4 latihan terakhir. Cek teknik dan waktu istirahat antarset.`]);
  if (w.cn < p.cardio.n && !cur && w.days.length) T1.push([`Cardio ${w.cn} dari ${p.cardio.n}`, 'Taruh di hari Rabu atau Minggu supaya tidak mengganggu hari kaki.']);
  if ((p.deload || []).includes(nn)) T1.push(['Minggu depan deload', 'Set dipotong separuh supaya badan pulih. Bebannya tetap.']);
  const stat = (n, t) => h('div', null, h('b', null, n), h('span', null, t)), e2 = e => `${num(e.kg) ? idn(num(e.kg)) + ' kg × ' : ''}${repsOf(e).join(', ')}${unit(e.r)}`, minD = [START && now < START ? '' : p.start, ...D.latihan.map(d => d.date)].filter(Boolean).sort()[0], nl = (p.deload || []).includes(nn);
  const plan = Object.keys(p.sessions).flatMap(k => [...p.sessions[k].ex, ...(rumahSes(k)?.ex || []).map(q => ({ ...q, h: 1 }))].map(q => ({ k, q, t: target(q, next, k, nl) }))).filter(x => w.E.some(e => e.n === x.q.n && !!e.h === !!x.q.h) && x.t.act !== 'baru');
  return h('div', { cls: 'detail lap' }, h('div', { cls: 'mnav' }, h('button', { cls: 'btn', type: 'button', disabled: !minD || from <= minD, on: () => mingguan(prevF) }, 'Sebelumnya'), h('h3', null, w.n ? w.n > p.weeks ? 'Setelah program' : 'Minggu ' + w.n : 'Percobaan'), h('button', { cls: 'btn', type: 'button', disabled: w.to >= now, on: () => mingguan(next) }, 'Berikutnya')), h('p', { cls: 'hint', style: 'text-align:center' }, `${tgl(from)} sampai ${tgl(w.to)}${cur ? ', masih berjalan' : ''}`),
    !w.days.length ? [h('p', { cls: 'warn' }, 'Belum ada catatan latihan di minggu ini. Isi beban dan repetisi waktu latihan, lalu analisisnya muncul di sini.'), ...rawLi(from, w.to)] : [h('div', { cls: 'stats' }, stat(`${w.sess}/${w.plan}`, 'sesi latihan'), stat(idn(w.vol).replace(/\B(?=(\d{3})+$)/g, '.') + ' kg', 'total beban' + (pv != null && !cur ? `, ${sg(pv)}` : '')), stat(w.rir == null ? '–' : idn(w.rir), 'rata-rata sisa tenaga')),
      h('h3', null, 'Penilaian Pak Bara'), ...(T1.length ? T1.map(([a, b]) => h('div', { cls: 'tip' }, h('b', null, a), h('p', null, b))) : [h('p', { cls: 'none' }, 'Datanya belum cukup. Catat beban, repetisi, dan sisa tenaga di tiap gerakan.')]),
      rows.length > 0 && h('h3', null, 'Perkembangan tiap gerakan'), ...rows.filter(r => r.b).map(r => h('div', { cls: 'grow' }, h('div', null, h('b', null, r.n), h('span', null, e2(r.b) + (r.o ? `, sebelumnya ${e2(r.o)}` : ''))), r.d == null ? chip('Baru') : chip(r.d > 0 ? 'Naik' : r.d < 0 ? 'Turun' : 'Tetap', r.d > 0 ? 'green' : r.d < 0 ? 'red' : 'gold'))),
      h('h3', null, 'Cardio dan badan'), h('ul', null, h('li', null, `Cardio ${w.cn} dari ${p.cardio.n} kali` + (w.min ? `, ${idn(w.min)} menit${w.km ? `, ${idn(w.km)} km, rata-rata ${idn(w.km / w.min * 60)} km/jam` : ''}` : '') + (v.min ? `. Sebelumnya ${idn(v.min)} menit` : '')), h('li', null, `Mobilitas ${w.mobi} dari ${p.mobility.n} kali`), w.kg != null && h('li', null, `Berat badan rata-rata ${idn(w.kg)} kg` + (v.kg != null ? `, sebelumnya ${idn(v.kg)} kg` : ''))), ...rawLi(from, w.to),
      plan.length > 0 && fold('plan' + from, `Target latihan berikutnya (${plan.length})`, plan.map(x => h('div', { cls: 'grow' }, h('div', null, h('b', null, x.q.n), h('span', null, `${(x.q.h ? rumahSes(x.k) : p.sessions[x.k]).focus}. ${x.t.why}`)), h('strong', { cls: 'tgt ' + x.t.act }, tTxt(x.t, x.q)))), true)].flat());
}

/* laporan bulanan */
const ymOf = s => s.slice(0, 7), ymPlus = (ym, n) => { const d = pd(ym + '-01'); d.setMonth(d.getMonth() + n); return ymOf(dkey(d)); }, ymName = ym => `${BLNP[+ym.slice(5) - 1]} ${ym.slice(0, 4)}`;
function monthStats(ym, M, now, demo) {
  const N = new Date(+ym.slice(0, 4), +ym.slice(5), 0).getDate(), days = [], per = M.map(m => ({ m, due: 0, done: 0, best: 0, run: 0, late: 0 })), miss = Array(7).fill(0);
  for (let i = 1; i <= N; i++) {
    const s = `${ym}-${String(i).padStart(2, '0')}`, c = { s, i, due: 0, done: 0, late: 0, fut: s > now, now: s === now, izin: !demo && izin(s) };
    if (!c.fut && (now < START || s >= START || demo)) per.forEach(p => { const y = did(p.m, s), q = isDue(p.m, s); if (y) { p.done++; p.best = Math.max(p.best, ++p.run); if (late(p.m, s)) { p.late++; c.late++; } else c.done++; } else if (q && s < now) { p.run = 0; miss[dow(s)]++; } if (q && (y || s < now)) p.due++; if (q || y) c.due++; });
    days.push(c);
  }
  per.forEach(p => { p.ok = Math.min(p.done, p.due); p.pct = p.due ? Math.round(p.ok / p.due * 100) : null; });
  const due = per.reduce((a, p) => a + p.due, 0), ok = per.reduce((a, p) => a + p.ok, 0), past = days.filter(d => !d.fut && d.due && !(d.now && d.done + d.late < d.due));
  return { days, per: per.filter(p => p.due || p.done), due, ok, pct: due ? Math.round(ok / due * 100) : null, full: past.filter(d => d.done >= d.due).length, past: past.length, miss };
}
/* tugas selesai: dari papan ditambah riwayat, jadi kartu yang sudah dihapus tetap terhitung */
function doneIn(ym) {
  const o = new Map(); D.riwayat.forEach(r => o.set(r.c + ':' + r.task, { c: r.c, t: r.title, at: r.doneAt })); Object.values(COL).forEach(c => D[c].forEach(x => { if (x.done && x.doneAt) o.set(c + ':' + x.id, { c, t: x.title, at: x.doneAt }); }));
  return [...o.values()].filter(x => ymOf(dkey(new Date(x.at))) === ym).sort((a, b) => b.at.localeCompare(a.at));
}
/* contoh isian, hanya untuk preview dan tidak pernah disimpan */
function sample(ym) {
  const N = new Date(+ym.slice(0, 4), +ym.slice(5), 0).getDate(), all = Array.from({ length: N }, (_, i) => `${ym}-${String(i + 1).padStart(2, '0')}`), gd = s => [1, 2, 4, 6].includes(dow(s));
  return { M: [{ contoh: 1, title: "Baca Al-Qur'an", since: all[0], telat: [all[8], all[22]], log: all.filter((s, i) => ![4, 11, 12, 20].includes(i)) }, { contoh: 1, title: 'Latihan gym', days: [1, 2, 4, 6], since: all[0], log: all.filter((s, i) => gd(s) && !(dow(s) === 6 && i % 2)) }],
    L: [{ date: all[1], kg: '67.2', cardio: true, mobi: true, ex: [{ n: 'Bench press', kg: '30' }, { n: 'Leg press', kg: '80' }] }, { date: all[8], cardio: true, mobi: true }, { date: all[16], cardio: true }, { date: all[N - 2], kg: '66.8', cardio: true, mobi: true, ex: [{ n: 'Bench press', kg: '32.5' }, { n: 'Leg press', kg: '85' }] }], now: plus(all[N - 1], 1) };
}
function laporan(ym, demo) {
  if (!ym) { const t = day(), prev = ymPlus(ymOf(t), -1); ym = +t.slice(8) <= 5 && (monthStats(prev, D.misi, t).due || doneIn(prev).length) ? prev : ymOf(t); }
  panel('lap' + ym + (demo ? 'x' : ''), 'Laporan bulanan', demo ? 'Contoh isian, bukan datamu' : 'Disusun Luna dari catatan harian', 'luna', () => lapBody(ym, demo));
}
const num = v => { const n = parseFloat(String(v || '').replace(',', '.')); return isFinite(n) ? n : null; }, idn = n => String(Math.round(n * 10) / 10).replace('.', ',');
function lapBody(ym, demo) {
  const x = demo ? sample(ym) : { M: D.misi, L: D.latihan, now: day() }, s = monthStats(ym, x.M, x.now, demo), b = demo ? { pct: null } : monthStats(ymPlus(ym, -1), x.M, x.now), T = doneIn(ym), teg = S.tone === 'tegas', open = ymOf(x.now) === ym, zi = demo ? [] : D.izin.filter(z => ymOf(z.date) === ym && z.date <= x.now && z.date >= (x.now >= START ? START : '')).sort((p, q) => p.date.localeCompare(q.date));
  const L = x.L.filter(l => ymOf(l.date) === ym).sort((p, q) => p.date.localeCompare(q.date)), worst = s.miss.indexOf(Math.max(...s.miss)), bar = (t, a, n, p) => h('div', { cls: 'lrow' }, h('b', null, t), h('span', null, a), h('div', { cls: 'bar big' }, h('i', null, h('em', { style: `width:${p || 0}%` })), h('span', null, p == null ? n : p + '%')));
  const talk = s.pct == null ? 'Belum ada misi yang bisa dinilai di bulan ini. Mulai centang tiap hari, nanti catatannya terkumpul di sini.' : s.past < 7 ? `Baru ${s.past} hari yang tercatat, jadi belum cukup untuk menilai disiplinmu. Teruskan dulu.` : (s.pct >= 85 ? (teg ? 'Disiplinmu kuat. Pertahankan.' : 'Keren, disiplinmu kuat bulan ini.') : s.pct >= 60 ? (teg ? 'Cukup, tapi belum maksimal.' : 'Sudah lumayan konsisten, tinggal dirapikan.') : (teg ? 'Masih terlalu sering bolong. Perbaiki.' : 'Masih sering bolong, tidak apa-apa, kita mulai lagi dari yang kecil.')) + (s.miss[worst] > 1 ? ` Yang paling sering terlewat hari ${HARI[worst]}.` : '');
  const stat = (n, t) => h('div', null, h('b', null, n), h('span', null, t)), ws = L.map(l => num(l.kg)).filter(v => v), gains = {}; L.forEach(l => (l.ex || []).forEach(e => { const v = num(e.kg); if (v) (gains[e.n] ??= []).push(v); }));
  const up = Object.entries(gains).filter(([, a]) => a.length > 1 && a[a.length - 1] !== a[0]), pad = (pd(ym + '-01').getDay() + 6) % 7;
  const cell = d => { const st = d.fut ? 'fut' : d.izin && !d.done && !d.late && !d.due ? 'izin' : !d.due ? 'off' : d.done >= d.due ? 'full' : d.now && !d.done && !d.late ? 'now' : d.done || d.late ? 'part' : 'zero'; return h('div', { cls: 'cell ' + st, title: tgl(d.s) }, h('b', null, String(d.i)), h('span', null, d.izin && !d.fut && !d.due ? 'izin' : d.fut || !d.due ? '' : `${d.done}/${d.due}`)); };
  return h('div', { cls: 'detail lap' }, h('div', { cls: 'mnav' }, h('button', { cls: 'btn', type: 'button', 'aria-label': 'Bulan sebelumnya', on: () => laporan(ymPlus(ym, -1), demo) }, 'Sebelumnya'), h('h3', null, ymName(ym)), h('button', { cls: 'btn', type: 'button', disabled: ym >= ymOf(day()), 'aria-label': 'Bulan berikutnya', on: () => laporan(ymPlus(ym, 1), demo) }, 'Berikutnya')),
    preview && h('div', { cls: 'row', style: 'margin:0 0 12px' }, h('button', { cls: 'btn', type: 'button', on: () => laporan(ym, !demo) }, demo ? 'Kembali ke dataku' : 'Lihat contoh kalau sudah terisi')), demo && h('p', { cls: 'warn' }, 'Ini contoh isian misi dan latihan, bukan datamu. Jumlah tugas tetap dari papan.'),
    h('div', { cls: 'stats' }, stat(s.pct == null ? '–' : s.pct + '%', 'konsistensi misi' + (b.pct != null ? `, bulan lalu ${b.pct}%` : '')), stat(`${s.full}/${s.past}`, 'hari lengkap'), stat(String(T.length), 'tugas selesai')), h('p', { cls: 'first' }, talk + (open ? ' Bulan ini masih berjalan.' : '') + (!demo && day() < START ? ` Penilaian resmi mulai ${tgl(START)} ${START.slice(0, 4)}, catatan sebelum itu hanya percobaan.` : '')),
    s.per.length > 0 && [h('h3', null, 'Misi harian'), ...s.per.map(p => bar(p.m.title, `${p.done} dari ${p.due} ${p.m.kind === 'gym' || p.m.title === 'Latihan gym' ? 'sesi' : 'hari'} terjadwal, terpanjang ${p.best} berturut-turut${p.late ? `, ${p.late} kali lewat Isya` : ''}`, '–', p.pct)), h('h3', null, 'Kalender disiplin'), h('div', { cls: 'cal' }, ...['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(t => h('small', null, t)), ...Array.from({ length: pad }, () => h('i')), ...s.days.map(cell)), h('p', { cls: 'hint' }, 'Hijau semua misi selesai, kuning sebagian atau lewat Isya, merah terlewat. Hari tanpa jadwal gym dan hari izin tidak dihitung bolos.' + (zi.length ? ` Bulan ini ${zi.length} hari izin: ${zi.map(z => `${pd(z.date).getDate()} (${z.alasan.toLowerCase()})`).join(', ')}.` : ''))].flat(),
    !demo && (B => B.length ? [h('h3', null, "Al-Qur'an"), h('p', null, `${kitab.total(B)} ayat dibaca dalam ${B.length} hari.`)] : [])(D.quran.filter(q => !q.awal && ymOf(q.date) === ym && q.date <= x.now && q.date >= (x.now >= START ? START : '') && (q.r || []).length)),
    L.length > 0 && [h('h3', null, 'Kebugaran'), h('ul', null, h('li', null, `Cardio ${L.filter(l => l.cardio).length} kali, mobilitas ${L.filter(l => l.mobi).length} kali`), ws.length > 0 && h('li', null, ws.length > 1 ? `Berat badan ${idn(ws[0])} kg menjadi ${idn(ws[ws.length - 1])} kg` : `Berat badan ${idn(ws[0])} kg`), ...up.map(([n, a]) => h('li', null, `${n} ${idn(a[0])} kg menjadi ${idn(a[a.length - 1])} kg`)))].flat(),
    !demo && (c => c.inn || c.total ? [h('h3', null, 'Keuangan'), h('p', null, `Masuk ${yen(c.inn)}, keluar ${yen(c.total)}, sisa ${yen(c.room)}.`), h('div', { cls: 'row', style: 'margin:0 0 6px' }, h('button', { cls: 'btn', type: 'button', on: () => analisis(ym) }, 'Lihat analisis Sari'))] : [])(money(ym)),
    h('h3', null, 'Tugas selesai'), ...KEYS.map(k => { const n = T.filter(t => t.c === COL[k]); return n.length ? fold('lt' + ym + k, `${DESK[k].t} (${n.length})`, n.map(t => h('p', null, `${when(t.at).split(' ').slice(0, 2).join(' ')}: ${t.t}`))) : h('p', { cls: 'none' }, `${DESK[k].t}: belum ada`); }));
}

/* ---------- Akuntan: catatan uang dalam yen ---------- */
/* uang/<id> = catatan harian; tetap/<id> = pemasukan atau tagihan bulanan, jumlah kosong berarti tergantung pemakaian; bulan["2027-01"] = jumlah tagihan bulan itu */
const KAT = { 'Makan dan minum': /makan|minum|sarapan|siang|malam|kopi|teh|jajan|snack|konbini|combini|seven|7-?11|famima|family ?mart|lawson|ramen|sushi|udon|nasi|ayam|roti|kafe|cafe|resto|kantin|starbucks/i, 'Belanja dapur': /belanja|sayur|buah|beras|telur|daging|ikan|susu|halal|aeon|gyomu|supermarket|super|valor|max ?valu|bumbu|minyak/i, 'Transportasi': /kereta|subway|metro|bus|taksi|taxi|bensin|suica|manaka|pasmo|tiket|shinkansen|parkir|sepeda|grab|gojek/i, 'Rumah dan tagihan': /sewa|apartemen|apartment|listrik|air|gas|sewage|internet|wifi|simcard|sim card|pulsa|kuota|laundry|sabun|tisu|deterjen/i, 'Kuliah': /kuliah|buku|print|fotokopi|kampus|jurnal|seminar|konferensi|alat tulis|pulpen/i, 'Kesehatan dan gym': /gym|obat|dokter|klinik|rumah sakit|vitamin|protein|whey|creatine|skincare|sunscreen|cukur|potong rambut/i, 'Keluarga': /ibu|bapak|adik|kakak|keluarga|kirim uang|orang tua/i, 'Sedekah': /sedekah|infak|infaq|zakat|donasi|masjid/i, 'Hiburan dan langganan': /game|steam|film|bioskop|netflix|spotify|youtube|langganan|claude|jalan-jalan|wisata|karaoke|konser/i, 'Tabungan': /nabung|tabung|investasi|saham|reksa/i, 'Lainnya': null };
const KATS = Object.keys(KAT), katOf = t => KATS.find(k => KAT[k] && new RegExp('(?:^|[^a-z])(?:' + KAT[k].source + ')', 'i').test(t)) || 'Lainnya';
const yen = n => (n < 0 ? '-¥' : '¥') + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+$)/g, '.');
function amount(num, unit) {
  let s = num.replace(/[.,]$/, ''); s = /^\d{1,3}([.,]\d{3})+$/.test(s) && !(unit && /^(jt|juta)$/i.test(unit)) ? s.replace(/[.,]/g, '') : s.replace(',', '.'); const n = parseFloat(s) * (/^(rb|ribu|k)$/i.test(unit || '') ? 1e3 : /^(jt|juta)$/i.test(unit || '') ? 1e6 : /^man$/i.test(unit || '') ? 1e4 : 1); return isFinite(n) ? Math.round(n) : 0;
}
/* "makan siang 800, kopi 150" menjadi dua catatan */
function parseMoney(t) {
  return t.split(/[\n;]+|,\s+(?=\D)/).map(x => x.trim()).filter(Boolean).map(l => {
    const all = [...l.matchAll(/(¥|￥)?\s*(?<![\w.,])(\d[\d.,]*)\s*(rb|ribu|k|jt|juta|man|yen|円)?(?![\w\d])/gi)], m = all.filter(a => a[1] || a[3]).pop() || all.pop(), n = m ? amount(m[2], m[3]) : 0;
    const ket = m ? (l.slice(0, m.index) + ' ' + l.slice(m.index + m[0].length)).replace(/\s+/g, ' ').replace(/^[\s:=,-]+|[\s:=,-]+$/g, '') : l; return { l, n, ket, kat: katOf(ket) };
  });
}
const NAMA = ym => BLNP[+ym.slice(5) - 1], startYm = () => START && day() < START ? START.slice(0, 7) : ymOf(day());
const rutin = ym => D.tetap.filter(x => ym >= x.since && !(x.until && ym >= x.until)).sort(ord);
const billOf = (x, ym) => { const b = (x.bulan || {})[ym]; if (b != null) return { n: b, sure: true }; if (x.jumlah != null) return { n: x.jumlah, sure: true, plan: true }; const p = Object.keys(x.bulan || {}).filter(k => k < ym).sort().slice(-3).map(k => x.bulan[k]); return p.length ? { n: p.reduce((a, c) => a + c, 0) / p.length, est: true } : { n: 0, none: true }; };
function money(ym) {
  const L = D.uang.filter(u => ymOf(u.date) === ym), sum = a => a.reduce((s, u) => s + u.jumlah, 0), R = rutin(ym).map(x => ({ x, ...billOf(x, ym) })), rin = R.filter(r => r.x.jenis === 'masuk'), rout = R.filter(r => r.x.jenis !== 'masuk'), add = a => a.reduce((s, r) => s + r.n, 0);
  const out = L.filter(u => u.jenis !== 'masuk' && u.kat !== 'Tabungan'), save = sum(L.filter(u => u.jenis !== 'masuk' && u.kat === 'Tabungan')), inn = sum(L.filter(u => u.jenis === 'masuk')) + add(rin), fix = add(rout), spent = sum(out), cat = {};
  out.forEach(u => { cat[u.kat] = (cat[u.kat] || 0) + u.jumlah; }); const N = new Date(+ym.slice(0, 4), +ym.slice(5), 0).getDate(), now = day(), cur = ymOf(now) === ym, passed = cur ? +now.slice(8) : ym < ymOf(now) ? N : 0, today0 = sum(out.filter(u => u.date === now));
  const rest = N - passed + (cur ? 1 : 0), room = inn - fix - save - spent; return { ym, L, out, inn, fix, spent, save, cat, rout, rin, N, cur, passed, rest, room, today0, total: fix + spent, perDay: rest > 0 ? (room + (cur ? today0 : 0)) / rest : null, none: rout.filter(r => r.none).map(r => r.x.nama), est: rout.filter(r => r.est).map(r => r.x.nama) };
}
/* dana yang masuk sekaligus untuk beberapa bulan: batas harian dihitung sampai dananya selesai, bukan per bulan */
function fund(ym = startYm()) {
  const f = D.tetap.find(x => x.total && ym >= x.since && ym < x.until); if (!f) return null; const end = plus(f.until + '-01', -1), now = day(), a = f.since + '-01', t = now < a ? a : now; let left = f.total, spent = 0, today0 = 0; const none = new Set();
  for (let y = f.since; y < f.until; y = ymPlus(y, 1)) { const m = money(y); left += m.inn - f.jumlah - m.fix - m.save - m.spent; spent += m.spent; today0 += m.today0; m.none.forEach(n => none.add(n)); }
  const days = Math.round((pd(end) - pd(t)) / 864e5) + 1, gone = Math.round((pd(t) - pd(a)) / 864e5) + (now >= a ? 1 : 0); if (days < 1) return null; const avg = gone ? spent / gone : 0;
  return { f, end, left, days, perDay: (left + today0) / days, avg, gone, none: [...none], out: avg && left > 0 ? plus(t, Math.floor(left / avg)) : '', bulan: NAMA(ymOf(end)) };
}
/* saran dihitung dari catatan, tiap saran menyebut angkanya */
function advice(m) {
  const A1 = [], p = money(ymPlus(m.ym, -1)), pct = (a, b) => Math.round(a / b * 100), top = Object.entries(m.cat).sort((a, b) => b[1] - a[1]);
  const F = m.ym === startYm() ? fund(m.ym) : null;
  if (F) {
    A1.push(F.left > 0 ? [`Batas aman ${yen(F.perDay)} per hari`, `Dana ${yen(F.f.total)} harus cukup sampai ${tgl(F.end)}. Setelah tagihan rutin dan belanja yang sudah tercatat, tersedia ${yen(F.left)} untuk ${F.days} hari.` + (m.cur && m.today0 ? ` Hari ini terpakai ${yen(m.today0)}.` : '')] : [`Dana sampai ${F.bulan} sudah habis terhitung`, `Kurang ${yen(-F.left)} kalau semua tagihan rutin dibayar. Tahan belanja yang bisa ditunda.`]);
    if (F.gone >= 5 && F.avg && F.left > 0) A1.push(F.out < F.end ? [`Terlalu cepat, dana habis sekitar ${tgl(F.out)}`, `Rata-rata belanjamu ${yen(F.avg)} per hari. Turunkan ke ${yen(F.perDay)} supaya cukup sampai akhir ${F.bulan}.`] : [`Lajunya aman sampai akhir ${F.bulan}`, `Rata-rata ${yen(F.avg)} per hari, jadi kira-kira tersisa ${yen(F.left - F.avg * F.days)}. Itu bisa jadi tabungan untuk bulan berikutnya.`]);
  } else if (m.inn && m.perDay != null) A1.push(m.perDay > 0 ? ['Batas aman harian', `${yen(m.perDay)} per hari${m.cur ? ' sampai akhir bulan' : ''}, setelah ${yen(m.fix)} tagihan rutin${m.save ? ` dan ${yen(m.save)} tabungan` : ''}.` + (m.cur && m.today0 ? ` Hari ini terpakai ${yen(m.today0)}.` : '')] : ['Uang bulan ini sudah habis terpakai', `Pengeluaran melewati pemasukan sebesar ${yen(-m.room)}. Tahan dulu belanja yang bisa ditunda.`]);
  if (m.none.length) A1.push(['Tagihan yang belum terlihat', `${m.none.join(', ')} belum ada angkanya, jadi batas di atas masih terlalu longgar. Isi begitu tagihannya datang.`]);
  if (!F && m.cur && m.passed >= 7 && m.inn && m.spent) { const proj = m.spent / m.passed * m.N + m.fix; A1.push(proj > m.inn - m.save ? ['Dengan laju sekarang, bulan ini minus', `Perkiraan total ${yen(proj)}, lebih ${yen(proj - m.inn + m.save)} dari yang tersedia. Turunkan belanja harian ke sekitar ${yen(Math.max(0, m.perDay))}.`] : ['Dengan laju sekarang, masih ada sisa', `Perkiraan total ${yen(proj)}, jadi sekitar ${yen(m.inn - m.save - proj)} bisa ditabung.`]); }
  if (!m.cur && m.passed && m.inn) { const r = pct(m.inn - m.total, m.inn); A1.push(r < 0 ? ['Bulan ini minus', `Keluar ${yen(m.total)} dari pemasukan ${yen(m.inn)}.`] : [`Sisa ${r}% dari pemasukan`, r < 10 ? 'Tipis. Coba sisihkan tabungan di awal bulan, sebelum belanja harian.' : `${yen(m.inn - m.total)} tersisa. Pindahkan ke tabungan supaya tidak ikut terpakai.`]); }
  if (m.inn && m.fix / m.inn > .5) A1.push(['Tagihan rutin terlalu besar', `${pct(m.fix, m.inn)}% dari pemasukan. Cari yang bisa diturunkan dulu di sini, karena berulang tiap bulan.`]);
  if (m.spent && m.out.length >= 5) { const [k, v] = top[0]; A1.push([`Paling banyak ke ${k.toLowerCase()}`, `${yen(v)}, ${pct(v, m.spent)}% dari belanja harian. Kalau dikurangi seperlima, hemat ${yen(v / 5)}.`]); }
  const rep = {}; m.out.forEach(u => { const k = (u.ket || '').toLowerCase().trim(); if (k) (rep[k] ??= []).push(u.jumlah); }); const r = Object.entries(rep).filter(([, a]) => a.length >= 4 && a.reduce((x, y) => x + y, 0) / a.length < 1000).map(([k, a]) => [k, a.length, a.reduce((x, y) => x + y, 0)]).sort((a, b) => b[2] - a[2])[0];
  if (r) A1.push([`${r[0][0].toUpperCase() + r[0].slice(1)} ${r[1]} kali`, `Totalnya ${yen(r[2])}. Kecil tiap kali, tapi kalau separuhnya dilewati, hemat ${yen(r[2] / 2)}.`]);
  if (!m.cur && m.passed && p.out.length >= 5) { const g = top.map(([k, v]) => [k, v, p.cat[k] || 0]).filter(([, v, b]) => b && v > b * 1.25).sort((a, b) => b[1] - b[2] - a[1] + a[2])[0]; if (g) A1.push([`${g[0]} naik`, `Dari ${yen(g[2])} di ${NAMA(p.ym)} menjadi ${yen(g[1])}.`]); }
  if (m.cur && m.L.length) { const from = START && ymOf(START) === m.ym ? START : m.ym + '-01', days = new Set(m.L.map(u => u.date)); let miss = 0; for (let s = from; s < day(); s = plus(s, 1)) if (!days.has(s)) miss++; if (miss >= 3) A1.push([`${miss} hari tanpa catatan`, 'Analisisku hanya sebaik catatannya. Kalau memang tidak belanja, tidak apa-apa.']); }
  return A1;
}
function uang() {
  if (!ready) return say('sari', 'Sebentar, bukunya masih kubuka.', [{ t: 'Oke', main: 1, f: bye }]);
  const m = money(startYm()), F = fund(), lim = F ? F.perDay : m.inn ? m.perDay : 0, line = m.cur ? (m.today0 ? `Hari ini tercatat keluar ${yen(m.today0)}. Ada lagi?` : 'Hari ini keluar uang untuk apa saja?') + (lim > 0 ? ` Batas aman hari ini ${yen(lim)}.` : '') : `Pembukuan resmi mulai ${NAMA(m.ym)}. Sebelum itu, silakan coba-coba menulis di sini.`;
  say('sari', line, [{ t: 'Tulis pengeluaran', main: 1, f: () => buku('keluar') }, { t: 'Tulis pemasukan', f: () => buku('masuk') }, { t: 'Tagihan rutin', f: () => tagihan() }, { t: 'Analisis', f: () => analisis() }, { t: 'Nanti', f: bye }]);
}
let nota = { t: '', d: '', j: 'keluar' }, notaMsg = '';
function buku(j) { if (j) nota.j = j; nota.d = nota.d || day(); panel('buku', 'Catatan uang', 'Dipegang Sari, dalam yen', 'sari', bukuBody); if (j) $('nt').focus({ preventScroll: true }); }
const tabs = () => h('div', { cls: 'row', style: 'margin:0 0 12px' }, ...[['buku', 'Catatan', () => buku()], ['tagih', 'Tagihan rutin', () => tagihan()], ['anal', 'Analisis', () => analisis()]].map(([k, t, f]) => h('button', { cls: 'btn tab', type: 'button', 'aria-pressed': String(view.key.startsWith(k)), on: f }, t)));
function uRow(u) {
  const s = h('select', { 'aria-label': 'Kelompok ' + u.ket }, ...KATS.map(k => h('option', { value: k, selected: k === u.kat }, k))); s.onchange = () => db.doc('uang/' + u.id).update({ kat: s.value }).catch(() => { notaMsg = 'Gagal menyimpan. Coba lagi.'; refresh(); });
  return h('div', { cls: 'urow' }, h('div', null, h('b', null, u.ket || (u.jenis === 'masuk' ? 'Pemasukan' : 'Tanpa keterangan')), u.jenis === 'masuk' ? h('span', null, 'Pemasukan') : s), h('strong', { cls: u.jenis === 'masuk' ? 'in' : '' }, (u.jenis === 'masuk' ? '+' : '') + yen(u.jumlah)), h('button', { cls: 'btn', type: 'button', 'aria-label': `Hapus ${u.ket} ${yen(u.jumlah)}`, on: () => db.doc('uang/' + u.id).delete().catch(() => { notaMsg = 'Gagal menghapus. Coba lagi.'; refresh(); }) }, 'Hapus'));
}
function bukuBody() {
  const m = money(startYm()), F = fund(), msg = h('p', { cls: 'msg', role: 'status' }, notaMsg), t = h('textarea', { id: 'nt', rows: 3, placeholder: nota.j === 'masuk' ? 'Contoh: kerja paruh waktu 12000' : 'Contoh:\nmakan siang 800\nkopi 150' }), pv = h('div', { cls: 'pv' }), d = h('input', { type: 'date', id: 'nd', 'aria-label': 'Tanggal' }); t.value = nota.t; d.value = nota.d; d.onchange = () => { nota.d = d.value || day(); d.blur(); refresh(); };
  const show = () => { nota.t = t.value; const P = parseMoney(t.value); pv.replaceChildren(...P.map(p => h('div', null, h('span', null, (p.ket || p.l) + (p.n && nota.j !== 'masuk' ? ' · ' + p.kat : '')), h('b', null, p.n ? yen(p.n) : 'belum ada jumlahnya')))); }; t.oninput = show; show();
  const save = async () => {
    const P = parseMoney(t.value), ok = P.filter(p => p.n > 0), bad = P.filter(p => !(p.n > 0)); if (!ok.length) { msg.textContent = 'Tulis minimal satu baris dengan jumlahnya, misalnya kopi 150.'; return; }
    const j = nota.j, dt = nota.d, at = Date.now(); let i = 0; nota.t = bad.map(p => p.l).join('\n'); notaMsg = `${ok.length} catatan tersimpan` + (bad.length ? `. ${bad.length} baris belum ada jumlahnya, jadi kubiarkan di kolom.` : '.'); document.activeElement?.blur?.();
    try { for (; i < ok.length; i++) await db.doc('uang/u-' + at + '-' + i).set({ date: dt, jenis: j, jumlah: ok[i].n, ket: ok[i].ket, kat: j === 'masuk' ? 'Pemasukan' : ok[i].kat, at: new Date().toISOString() }); cheer(A.sari); }
    catch (e) { nota.t = [...ok.slice(i), ...bad].map(p => p.l).join('\n'); notaMsg = 'Sebagian gagal tersimpan. Yang belum masuk masih ada di kolom, coba lagi.'; }
    refresh();
  };
  const of = s => D.uang.filter(u => u.date === s).sort((a, b) => String(b.at).localeCompare(String(a.at))), L = of(nota.d), older = [...new Set(D.uang.map(u => u.date))].filter(s => s !== nota.d).sort().reverse().slice(0, 31), kel = a => a.filter(u => u.jenis !== 'masuk').reduce((s, u) => s + u.jumlah, 0);
  return h('div', { cls: 'detail' }, tabs(), m.cur ? h('div', { cls: 'stats' }, h('div', null, h('b', null, yen(m.today0)), h('span', null, 'keluar hari ini')), h('div', null, h('b', null, yen(m.total)), h('span', null, 'keluar bulan ini, termasuk tagihan')), h('div', null, h('b', null, F || m.inn ? yen(Math.max(0, F ? F.perDay : m.perDay)) : '–'), h('span', null, 'batas aman per hari' + (F ? ` sampai ${F.bulan}` : '')))) : h('p', { cls: 'warn' }, `Masa percobaan. Pembukuan resmi mulai ${tgl(START)} ${START.slice(0, 4)}.`),
    h('div', { cls: 'ans' }, h('div', { cls: 'days', role: 'group', 'aria-label': 'Jenis' }, ...[['keluar', 'Pengeluaran'], ['masuk', 'Pemasukan']].map(([k, n]) => h('button', { type: 'button', cls: 'btn', 'aria-pressed': String(nota.j === k), on: () => { nota.j = k; refresh(); } }, n))), h('label', { for: 'nt' }, nota.j === 'masuk' ? 'Uang masuk dari mana?' : 'Uangnya keluar untuk apa?'), h('p', { cls: 'hint' }, 'Satu baris satu catatan: nama lalu jumlahnya.'), t, pv, h('label', { for: 'nd' }, 'Tanggal'), d, h('div', { cls: 'row' }, h('button', { cls: 'btn main', type: 'button', on: save }, 'Simpan catatan')), msg),
    h('h3', null, `${tgl(nota.d)} (${yen(kel(L))})`), ...(L.length ? L.map(uRow) : [h('p', { cls: 'none' }, 'Belum ada catatan di tanggal ini.')]), older.length > 0 && h('h3', null, 'Hari lain'), ...older.map(s => fold('uh' + s, `${tgl(s)}: ${yen(kel(of(s)))}`, of(s).map(uRow))));
}
const mnav = (ym, f, max) => h('div', { cls: 'mnav' }, h('button', { cls: 'btn', type: 'button', on: () => f(ymPlus(ym, -1)) }, 'Sebelumnya'), h('h3', null, ymName(ym)), h('button', { cls: 'btn', type: 'button', disabled: ym >= max, on: () => f(ymPlus(ym, 1)) }, 'Berikutnya'));
let tMsg = '', tJ = 'keluar';
function tagihan(ym = startYm()) { panel('tagih' + ym, 'Tagihan rutin', 'Dipegang Sari, dalam yen', 'sari', () => tagihBody(ym)); }
function tagihBody(ym) {
  const L = rutin(ym), msg = h('p', { cls: 'msg', role: 'status' }, tMsg), safe = f => async () => { tMsg = ''; try { await f(); } catch (e) { tMsg = 'Gagal menyimpan. Coba lagi.'; } refresh(); };
  const row = x => {
    const b = billOf(x, ym), i = h('input', { inputMode: 'numeric', 'aria-label': `${x.nama}, ${ymName(ym)}`, placeholder: b.est ? 'kira-kira ' + yen(b.n) : 'belum ada' }); i.value = b.sure ? String(b.n) : '';
    i.onchange = safe(async () => { const v = i.value.trim(), all = { ...(D.tetap.find(y => y.id === x.id).bulan || {}) }; if (!v) delete all[ym]; else { const n = amount(...(/^¥?\s*([\d.,]+)\s*([a-z]*)/i.exec(v) || [0, '0', '']).slice(1)); all[ym] = n; } await db.doc('tetap/' + x.id).update({ bulan: all }); });
    return h('div', { cls: 'urow' }, h('div', null, h('b', null, x.nama), h('span', null, x.note || (x.total ? `Masuk sekaligus ${yen(x.total)}, dibagi rata sampai ${NAMA(ymPlus(x.until, -1))}` : x.jumlah != null ? `Tetap ${yen(x.jumlah)} per bulan` : 'Tergantung pemakaian, isi saat tagihan datang'))), i, h('button', { cls: 'btn', type: 'button', 'aria-label': 'Hentikan ' + x.nama, on: safe(() => ym <= x.since ? db.doc('tetap/' + x.id).delete() : db.doc('tetap/' + x.id).update({ until: ym })) }, 'Hentikan'));
  };
  const nm = h('input', { id: 'tn', maxLength: 60, placeholder: 'Contoh: Asuransi kesehatan' }), jm = h('input', { id: 'tj', inputMode: 'numeric', maxLength: 12, placeholder: 'Kosongkan kalau berubah-ubah' }), m = money(ym), cat = a => L.filter(x => (x.jenis === 'masuk') === a);
  return h('div', { cls: 'detail' }, tabs(), mnav(ym, tagihan, ymPlus(ymOf(day()) > startYm() ? ymOf(day()) : startYm(), 1)), h('p', { cls: 'hint' }, 'Tagihan di sini sudah dihitung otomatis, jadi tidak perlu ditulis lagi di catatan harian.'),
    h('h3', null, `Pengeluaran rutin (${yen(m.fix)})`), ...(cat(false).length ? cat(false).map(row) : [h('p', { cls: 'none' }, 'Belum ada untuk bulan ini.')]), h('h3', null, 'Pemasukan rutin'), ...(cat(true).length ? cat(true).map(row) : [h('p', { cls: 'none' }, 'Belum ada untuk bulan ini.')]),
    h('div', { cls: 'ans' }, h('h3', null, 'Tambah yang rutin'), h('div', { cls: 'days', role: 'group', 'aria-label': 'Jenis' }, ...[['keluar', 'Pengeluaran'], ['masuk', 'Pemasukan']].map(([k, n]) => h('button', { type: 'button', cls: 'btn', 'aria-pressed': String(tJ === k), on: () => { tJ = k; refresh(); } }, n))), h('label', { for: 'tn' }, 'Nama'), nm, h('label', { for: 'tj' }, 'Jumlah per bulan'), jm,
      h('div', { cls: 'row' }, h('button', { cls: 'btn main', type: 'button', on: async () => { const n = nm.value.trim(), v = jm.value.trim(), q = v ? amount(...(/^¥?\s*([\d.,]+)\s*([a-z]*)/i.exec(v) || [0, '0', '']).slice(1)) : null; if (!n) { msg.textContent = 'Tulis namanya dulu.'; return; } if (v && !q) { msg.textContent = 'Jumlahnya belum terbaca. Contoh: 5000 atau 5k.'; return; } document.activeElement?.blur?.(); await safe(async () => { await db.doc('tetap/t-' + Date.now()).set({ nama: n, jenis: tJ, jumlah: q, order: D.tetap.length + 1, since: ym, bulan: {} }); tMsg = `${n} ditambahkan.`; nm.value = jm.value = ''; })(); } }, 'Tambahkan')), msg));
}
function analisis(ym = startYm()) { panel('anal' + ym, 'Analisis uang', 'Dihitung Sari dari catatanmu', 'sari', () => analBody(ym)); }
function analBody(ym) {
  const m = money(ym), A1 = advice(m), top = Object.entries(m.cat).sort((a, b) => b[1] - a[1]), stat = (n, t) => h('div', null, h('b', null, n), h('span', null, t));
  const line = (t, v, tot, x) => h('div', { cls: 'lrow' }, h('b', null, t), x && h('span', null, x), h('div', { cls: 'bar big' }, h('i', null, h('em', { style: `width:${tot ? Math.min(100, v / tot * 100) : 0}%` })), h('span', null, yen(v))));
  return h('div', { cls: 'detail lap' }, tabs(), mnav(ym, analisis, startYm()), h('div', { cls: 'stats' }, stat(yen(m.inn), fund(ym) ? 'jatah bulan ini' : 'masuk'), stat(yen(m.total), `keluar${m.passed ? '' : ' yang sudah pasti'}`), stat(yen(m.room), m.cur || !m.passed ? 'masih tersedia' : 'sisa')),
    h('h3', null, 'Saran Sari'), ...(A1.length ? A1.map(([a, b]) => h('div', { cls: 'tip' }, h('b', null, a), h('p', null, b))) : [h('p', { cls: 'none' }, 'Belum ada catatan di bulan ini, jadi belum ada yang bisa dianalisis.')]),
    m.total > 0 && h('h3', null, 'Ke mana uangnya pergi'), m.fix > 0 && line('Tagihan rutin', m.fix, m.total, m.rout.filter(r => r.n).map(r => `${r.x.nama} ${yen(r.n)}${r.est ? ' (perkiraan)' : ''}`).join(', ')), ...top.map(([k, v]) => line(k, v, m.total)), m.save > 0 && line('Tabungan', m.save, m.inn || m.save, 'Tidak dihitung sebagai pengeluaran'),
    m.passed > 0 && m.out.length < 5 && h('p', { cls: 'hint' }, 'Saran per kelompok muncul setelah ada minimal lima catatan.'));
}

/* ---------- Jendela daftar ---------- */
let view = null, flash = '';
const openD = new Set();
/* details yang ingat keadaan buka/tutupnya saat data berubah */
const fold = (id, sum, kids, open) => { const d = h('details', null, h('summary', null, sum), ...kids); if (openD.has(id) || (open && !openD.has('-' + id))) d.open = true; d.addEventListener('toggle', () => { d.open ? (openD.add(id), openD.delete('-' + id)) : (openD.delete(id), openD.add('-' + id)); }); return d; };
function panel(key, title, sub, id, body, back) {
  $('dialog').hidden = true; who = ''; typing = false; const same = view && view.key === key; view = { key, title, sub, id, body, back, flash: same ? flash : '' }; flash = ''; focus = id;
  $('ptitle').textContent = title; $('psub').textContent = sub; $('back').hidden = !back; $('back').onclick = back || null; $('panel').className = id ? A[id].k ? DESK[A[id].k].cls : id : '';
  const c = $('phead').getContext('2d'); c.clearRect(0, 0, 40, 36); if (id) c.drawImage(sprite(id, 'down', 0, '', { mood: 'happy' }), 0, id === 'coach' || id === 'luna' ? 0 : -2);
  const y = $('pbody').scrollTop; $('pbody').replaceChildren(body()); $('panel').hidden = false; $('pbody').scrollTop = same ? y : 0; signs(); if (!same) $('close').focus({ preventScroll: true });
}
/* jangan gambar ulang saat jari masih menekan, supaya ketukan setelah mengisi kolom tidak hilang */
let down = false, wait = false;
addEventListener('pointerdown', () => { down = true; }, true);
['pointerup', 'pointercancel'].forEach(e => addEventListener(e, () => setTimeout(() => { down = false; if (wait) { wait = false; refresh(); } }, 80), true));
const refresh = () => { if (!view || $('panel').hidden) return; if (down) { wait = true; return; } flash = view.flash; const f = document.activeElement; if (f && /^(TEXTAREA|INPUT)$/.test(f.tagName) && $('pbody').contains(f)) return; panel(view.key, view.title, view.sub, view.id, view.body, view.back); };
const shut = () => { $('panel').hidden = true; view = null; focus = null; signs(); };
$('close').onclick = shut;
const chip = (t, c) => t ? h('span', { cls: 'chip ' + (c || '') }, t) : null;
const qChip = x => pendTask(x) || pendItem(x) ? chip('Siap di-Proceed', 'q') : queued(x) && waiting() ? chip('Sedang dikerjakan tim', 'w') : null;
function card(k, c, x) {
  const st = c === 'human' ? state(x) : ['now', ''], u = upds(x)[0], next = st[1] || x.firstStep || (x.steps || [])[0] || x.summary || '';
  return h('button', { cls: 'card' + (x.done ? ' fin' : ''), type: 'button', on: () => detail(k, c, x.id) }, h('b', null, x.title), h('span', { cls: 'chips' }, c === 'items' ? chip(ST[x.status] || x.status, NEED.includes(x.status) ? 'red' : '') : null, !x.done && chip(dueTxt(x), 'red'), !x.done && x.prio === 1 && chip('Penting', 'gold'), qChip(x), u && chip('Hasil tim ' + (u.at ? when(u.at).split(' ').slice(0, 2).join(' ') : ''), 'green')), !x.done && next && h('span', { cls: 'next' }, next));
}
const sec = (t, L, empty) => [h('h3', null, `${t} (${L.length})`), ...(L.length ? L : [h('p', { cls: 'none' }, empty)])];
function openList(k) { const o = DESK[k]; panel('list-' + k, o.t, `Dipegang ${o.name}. ${o.sub}`, o.who, () => listBody(k)); }
function listBody(k) {
  const c = COL[k], w = h('div', { cls: 'list' }), cards = (a, cc = c) => a.map(x => card(k, cc, x)), dn = D[c].filter(x => x.done).sort(ord);
  if (k === 'short') {
    const I = s => D.items.filter(i => s.includes(i.status)).sort(ord), H = D.human.filter(x => !x.done).sort(byPrio), now = H.filter(x => state(x)[0] === 'now'), wt = H.filter(x => state(x)[0] === 'wait');
    if (I(NEED).length) w.append(...sec('Perlu keputusanmu', cards(I(NEED), 'items')));
    w.append(...sec('Bisa kamu kerjakan sekarang', cards(now), 'Tidak ada. Santai dulu.'), fold('wait', `Menunggu tim atau keputusan (${wt.length})`, cards(wt)), fold('jobs', `Alur pekerjaan tim (${I(['disetujui', 'dikerjakan', 'revisi', 'jalan']).length})`, cards(I(['dikerjakan', 'revisi', 'disetujui', 'jalan']), 'items')), fold('dead', `Dicoret dan ditolak (${I(DEAD).length})`, cards(I(DEAD), 'items')));
  } else if (k === 'long') {
    D.goals.slice().sort(ord).forEach(G2 => {
      const L = D.ltsteps.filter(x => x.goal === G2.id).sort(ord), d = L.filter(x => x.done).length, nx = L.find(x => !x.done);
      w.append(h('h3', { cls: 'goal' }, G2.title), h('p', null, G2.summary || ''), h('div', { cls: 'bar big' }, h('i', null, h('em', { style: `width:${L.length ? d / L.length * 100 : 0}%` })), h('span', null, `${d} dari ${L.length} langkah`)));
      if (nx) w.append(h('h3', null, 'Langkah berikutnya'), card(k, c, nx));
      [...new Set(L.map(x => x.phase))].sort((a, b) => a - b).forEach(p => { const P = L.filter(x => x.phase === p); w.append(fold('ph' + G2.id + p, `Fase ${p}: ${P[0].phaseName} (${P.filter(x => x.done).length}/${P.length})`, cards(P))); });
      if (G2.principle || G2.budget) w.append(fold('g' + G2.id, 'Prinsip dan anggaran', [G2.principle && h('p', null, G2.principle), G2.budget && h('p', null, G2.budget)].filter(Boolean)));
    });
    return w;
  } else { const o = D[c].filter(x => !x.done).sort((a, b) => (a.prio ?? 3) - (b.prio ?? 3) || (due(a) || 9e15) - (due(b) || 9e15) || ord(a, b)); w.append(...sec('Belum selesai', cards(o), 'Semua tugas selesai.')); }
  if (dn.length) w.append(fold('done' + k, `Sudah selesai (${dn.length})`, cards(dn))); return w;
}
const ul = (a, t = 'ul') => Array.isArray(a) && a.length ? h(t, null, ...a.map(x => h('li', null, String(x)))) : null;
const files = a => { const L = (Array.isArray(a) ? a : []).map(x => link(x.t, x.u)).filter(Boolean); return L.length ? h('div', { cls: 'files' }, ...L) : null; };
const part = (t, ...k) => { const L = k.flat().filter(Boolean); return L.length ? [h('h4', null, t), ...L] : []; };
function updates(x) {
  const U = upds(x), one = u => h('article', null, h('b', null, u.title || 'Perkembangan'), u.at && h('time', null, when(u.at)), u.text && h('p', { cls: 'pre' }, u.text), files(u.links)); if (!U.length) return [];
  return [h('div', { cls: 'upd' }, h('h4', null, 'Hasil terbaru dari tim'), one(U[0]), U.length > 1 && fold('u' + x.id, `${U.length - 1} hasil sebelumnya`, U.slice(1).map(one)))];
}
function detail(k, c, id) { const o = DESK[k]; panel('d-' + c + id, o.t, `Dipegang ${o.name}`, o.who, () => c === 'items' ? itemBody(id) : taskBody(k, c, id), () => openList(k)); }
const keepDone = (c, x, at) => { const d = db.doc('riwayat/' + c + '-' + x.id); return (at ? d.set({ c, task: x.id, title: x.title, doneAt: at }) : d.delete()).catch(() => {}); };
const setDone = async (c, x, v) => { const at = v ? new Date().toISOString() : null; await db.doc(c + '/' + x.id).update({ done: v, doneAt: at }); keepDone(c, x, at); };
function taskBody(k, c, id) {
  const x = D[c].find(y => y.id === id); if (!x) return h('p', null, 'Tugas ini sudah tidak ada di papan.');
  const st = c === 'human' ? state(x) : ['now', ''], it = itemOf(x), key = c + ':' + id, msg = h('p', { cls: 'msg', role: 'status' }, view.flash);
  const fin = h('button', { cls: 'btn', type: 'button', disabled: st[0] === 'wait' && !x.done, on: async () => { try { await setDone(c, x, !x.done); if (!x.done) cheer(A[DESK[k].who]); } catch (e) { msg.textContent = 'Gagal menyimpan. Coba lagi.'; } } }, x.done ? 'Batalkan selesai' : 'Tandai selesai');
  let form = [];
  if (!x.noAnswer && (st[0] !== 'wait' || x.done)) {
    const d = drafts[key] || {}, a = h('textarea', { id: 'ans', rows: 3, placeholder: x.answerHint || 'Jawaban singkat' }), l = h('input', { id: 'lnk', type: 'url', placeholder: 'https://…' }); a.value = d.a ?? x.answer ?? ''; l.value = d.l ?? x.answerLink ?? '';
    const keep = () => { drafts[key] = { a: a.value, l: l.value }; window.claude?.hot?.snapshot?.(() => ({ drafts })); }; a.oninput = l.oninput = keep;
    const save = mark => async () => {
      const A1 = a.value.trim(), L1 = l.value.trim(); if (L1 && !https(L1)) { msg.textContent = 'Tautan harus diawali https://'; return; } if (!A1 && !L1) { msg.textContent = 'Isi jawaban atau tautan dulu.'; return; }
      const now = new Date().toISOString(); msg.textContent = 'Menyimpan…';
      try { document.activeElement?.blur?.(); view.flash = 'Tersimpan. Tekan Proceed kalau semua jawaban sudah siap.'; await db.doc(c + '/' + id).update({ answer: A1, answerLink: L1, answeredAt: now, ...(mark ? { done: true, doneAt: now } : {}) }); if (mark) keepDone(c, x, now); delete drafts[key]; cheer(A[DESK[k].who]); refresh(); } catch (e) { if (view) view.flash = ''; msg.textContent = 'Gagal menyimpan. Coba lagi.'; }
    };
    form = [h('div', { cls: 'ans' }, h('label', { for: 'ans' }, 'Jawabanmu untuk tim'), x.answerHint && h('p', { cls: 'hint' }, x.answerHint), a, h('label', { for: 'lnk' }, 'Tautan, kalau ada'), l, h('div', { cls: 'row' }, h('button', { cls: 'btn main', type: 'button', on: save(false) }, 'Simpan jawaban'), !x.done && h('button', { cls: 'btn', type: 'button', on: save(true) }, 'Simpan dan selesai')), msg)];
  }
  return h('div', { cls: 'detail' }, h('h3', null, x.title), h('div', { cls: 'chips' }, x.done && chip('Selesai', 'green'), !x.done && chip(dueTxt(x) && 'Tenggat ' + dueTxt(x), 'red'), !x.done && chip(PR[x.prio], x.prio === 1 ? 'gold' : ''), x.time && chip(x.time), x.cost && chip('Biaya: ' + x.cost), x.repeat && chip('Berulang ' + x.repeat), qChip(x)), st[1] && h('p', { cls: 'warn' }, st[1]), it && h('p', { cls: 'hint' }, 'Untuk: ' + it.title),
    !x.done && x.firstStep && h('div', { cls: 'first' }, h('b', null, 'Langkah berikutnya'), h('p', null, x.firstStep)), h('div', { cls: 'row' }, fin), ...updates(x), files(x.files), https(x.link) && h('p', null, link('Buka halaman tugas', x.link)), ...form, !form.length && msg,
    fold('s' + id, 'Semua langkah dan rincian', [ul(x.steps, 'ol') || (x.detail && h('p', null, x.detail)), ...part('Siapkan', x.prep && h('p', null, x.prep)), ...part('Selesai kalau', x.finish && h('p', null, x.finish)), ...part('Tim bisa bantu', x.help && h('p', null, x.help))].filter(Boolean)));
}
function itemBody(id) {
  const i = D.items.find(y => y.id === id); if (!i) return h('p', null, 'Usulan ini sudah tidak ada di papan.');
  const need = NEED.includes(i.status), msg = h('p', { cls: 'msg', role: 'status' }), hs = D.human.filter(x => x.item === id && !x.done), note = h('textarea', { id: 'cat', rows: 2, placeholder: 'Arahan untuk tim, kalau ada' }); note.value = drafts['i:' + id] ?? ''; note.oninput = () => { drafts['i:' + id] = note.value; window.claude?.hot?.snapshot?.(() => ({ drafts })); };
  const dec = (t, s, m) => h('button', { cls: 'btn' + (m ? ' main' : ''), type: 'button', on: async () => { const p = { status: s, decidedAt: new Date().toISOString() }; if (note.value.trim()) p.note = note.value.trim(); document.activeElement?.blur?.(); try { await db.doc('items/' + id).update(p); delete drafts['i:' + id]; cheer(A.data); } catch (e) { msg.textContent = 'Gagal menyimpan. Coba lagi.'; } } }, t);
  const src = (Array.isArray(i.sources) ? i.sources : []).map(s => link(s.t, s.u) || s.t).filter(Boolean);
  return h('div', { cls: 'detail' }, h('h3', null, i.title), h('div', { cls: 'chips' }, chip(ST[i.status] || i.status, need ? 'red' : ''), chip(i.track), qChip(i)), h('p', null, i.summary || ''),
    need && h('div', { cls: 'ans' }, h('label', { for: 'cat' }, 'Keputusanmu'), hs.length ? h('p', { cls: 'hint' }, `Kalau disetujui, ${hs.length} tugas baru muncul untukmu.`) : null, note, h('div', { cls: 'row' }, ...(i.status === 'usulan' ? [dec('Setujui', 'disetujui', 1), dec('Minta revisi', 'revisi'), dec('Tolak', 'ditolak')] : [dec('Terima hasil', 'jalan', 1), dec('Minta revisi', 'revisi')]))), msg,
    ...updates(i), ...part('Hasil', i.result && h('p', null, i.result), link('Buka hasil', i.resultUrl)), ...part('Catatanmu', i.note && h('p', null, i.note)), h('dl', null, ...[['Perkiraan hasil', i.income], ['Uang pertama', i.time], ['Modal', i.cost]].flatMap(([a, b]) => b ? [h('dt', null, a), h('dd', null, b)] : [])),
    fold('i' + id, 'Rincian, rencana tim, dan sumber', [...part('Dasar usulan', ul(i.evidence)), ...part('Yang dikerjakan tim', ul(i.plan, 'ol')), ...part('Hasil yang kamu terima', i.deliverable && h('p', null, i.deliverable)), ...part('Risiko', i.risk && h('p', null, i.risk)), ...(src.length ? part('Sumber', h('ul', null, ...src.map(s => h('li', null, s)))) : [])]));
}

/* ---------- Proceed ---------- */
function proceed() {
  if (!db) return say('luna', 'Papan belum tersambung ke akun Claude, jadi paket belum bisa dikirim. Muat ulang halaman ini.', [{ t: 'Oke', main: 1, f: bye }]);
  const p = pending(), L = Object.entries(p).flatMap(([f, a]) => a.map(x => f === 'perintah' ? { t: x.text.length > 70 ? x.text.slice(0, 66).trimEnd() + '…' : x.text, small: 'Perintah untuk Luna', f: perintah } : { t: x.title, small: DESK[REQK[f]].s, f: () => detail(REQK[f], REQ[f], x.id) })).reverse();
  if (!L.length) return say('luna', gagal() ? gagal() : waiting() ? 'Paket terakhir masih dikerjakan tim. Belum ada perubahan baru untuk dikirim.' : 'Paketnya masih kosong. Simpan jawaban, centang tugas, atau beri aku perintah dulu, lalu kembali ke sini.', [{ t: 'Lihat tugas terdekat', main: 1, f: report }, { t: 'Nanti', f: bye }]);
  say('luna', `Ada ${L.length} hal siap dikirim ke tim. Kirim sekarang?`, [...L.slice(0, 4).map(o => ({ ...o, task: 1 })), { t: 'Kirim ke tim', main: 1, f: () => send(p, L.length) }, { t: 'Belum', f: bye }]);
}
let sending = false;
async function send(p, n) {
  if (sending) return; sending = true; sendErr = ''; say('luna', 'Paket sedang dikirim ke meja tim…');
  const now = new Date().toISOString(), rid = 'r-' + now.replace(/[^0-9]/g, '').slice(0, 14);
  try {
    for (const [f, a] of Object.entries(p)) for (const x of a) await db.doc((REQ[f] || f) + '/' + x.id).update({ queuedAt: now });
    await db.doc('requests/' + rid).set({ createdAt: now, status: 'menunggu', count: n, ...Object.fromEntries(Object.entries(p).map(([f, a]) => [f, a.map(x => x.id)])) });
    if (preview) { bye(); setTimeout(() => finishPreview(rid, p), 14000); }
    else if (window.HPDB) say('luna', 'Paket terkirim. Tim dipanggil otomatis begitu paketnya sampai, dan aku lapor saat hasilnya masuk.', [{ t: 'Oke', main: 1, f: bye }], 'happy');
    else if (await notify(rid, n)) say('luna', 'Terkirim, dan tim sudah diberi tahu. Begitu hasilnya masuk, aku lapor.', [{ t: 'Oke', main: 1, f: bye }], 'happy');
    else say('luna', 'Paket sudah masuk antrean, tapi tim belum bisa diberi tahu dari sini. Kirim kata proceed di chat Claude, ya.', [{ t: 'Oke', main: 1, f: bye }]);
  } catch (e) { say('luna', `Paket gagal dikirim (${e && e.message || 'tanpa keterangan'}). Coba lagi, atau ketik proceed di chat.`, [{ t: 'Coba lagi', main: 1, f: proceed }, { t: 'Nanti', f: bye }]); }
  sending = false; hud();
}
/* hanya di preview: tim aslinya tidak dipanggil, jadi paket ditutup sendiri */
async function finishPreview(rid, p) { try { const now = new Date().toISOString(); for (const [f, a] of Object.entries(p)) for (const x of a) await db.doc((REQ[f] || f) + '/' + x.id).update({ processedAt: now }); await db.doc('requests/' + rid).update({ status: 'diproses', summary: 'Simulasi preview' }); } catch (e) {} }
let cm = null;
const notify = (rid, n) => kabari(`Proceed dari meja kerja: paket ${rid} berisi ${n} perubahan. Tolong proses paket ini dan perbarui kartunya.`);
async function kabari(text) {
  try {
    cm = cm || await window.claude?.use?.('comments'); if (!cm || await cm.canSendToClaude() !== 'available') return false;
    let tid = null;
    try { const m = await db.doc('meta/proceed').get(); tid = m.exists ? m.data().threadId : null; } catch (e) {}
    if (tid) { try { await cm.sendToClaude({ threadId: tid, text }); return true; } catch (e) { if (!['not_found', 'reply_limit'].includes(e && e.code)) return false; } }
    const r = await cm.sendToClaude({ anchor: await cm.anchorFor($('slots').lastElementChild), text }); try { await db.doc('meta/proceed').set({ threadId: r.threadId, at: new Date().toISOString() }); } catch (e) {} return true;
  } catch (e) { return false; }
}
/* ---------- Perintah untuk Luna ---------- */
/* perintah/<id> { text, at, status: 'menunggu' | 'dikerjakan' | 'selesai', terkirim, reply, links: [{t,u}], doneAt, seen }. Tim menulis status, reply, links, dan doneAt. */
const jawab = () => D.perintah.filter(p => p.status === 'selesai' && !p.seen).sort((a, b) => String(b.doneAt || b.at).localeCompare(String(a.doneAt || a.at)));
let pmsg = '', kirim1 = false;
function perintah() { pmsg = ''; panel('perintah', 'Perintah untuk Luna', 'Kirim ke tim lewat Proceed. Luna melapor kalau sudah selesai', 'luna', perintahBody); jawab().forEach(p => db.doc('perintah/' + p.id).update({ seen: true }).catch(() => {})); }
async function kirimPerintah(id, text) {
  const ok = !preview && await kabari(`Perintah untuk Luna dari Bahri's World (perintah/${id}): ${text}`); await db.doc('perintah/' + id).update({ terkirim: ok });
  pmsg = ok ? 'Terkirim. Luna melapor kalau sudah selesai.' : preview ? 'Tersimpan. Ini preview, jadi tim tidak dipanggil.' : 'Tersimpan. Tekan Proceed supaya masuk paket untuk tim.';
}
function perintahBody() {
  const t = h('textarea', { id: 'cmd', rows: 4, maxLength: 1500, placeholder: 'Contoh: Susun jadwalku besok, atau cari 3 lowongan magang yang cocok' }), L = D.perintah.slice().sort((a, b) => String(b.at).localeCompare(String(a.at))); t.value = drafts.cmd || ''; t.oninput = () => { drafts.cmd = t.value; window.claude?.hot?.snapshot?.(() => ({ drafts })); };
  const jalan = f => async () => { if (kirim1) return; kirim1 = true; document.activeElement?.blur?.(); pmsg = 'Mengirim…'; refresh(); try { await f(); } catch (e) { pmsg = 'Gagal mengirim. Tulisanmu masih ada, coba lagi.'; } kirim1 = false; refresh(); };
  const baru = jalan(async () => { const x = t.value.trim(); if (!x) { pmsg = 'Tulis perintahnya dulu.'; return; } const now = new Date().toISOString(), id = 'p-' + now.replace(/[^0-9]/g, '').slice(0, 17); await db.doc('perintah/' + id).set({ text: x, at: now, status: 'menunggu', terkirim: false }); delete drafts.cmd; window.claude?.hot?.snapshot?.(() => ({ drafts })); await kirimPerintah(id, x); });
  const ST2 = { menunggu: ['Menunggu', 'w'], dikerjakan: ['Sedang dikerjakan', 'q'], selesai: ['Selesai', 'green'] };
  return h('div', { cls: 'detail' }, h('label', { for: 'cmd' }, 'Apa yang perlu dikerjakan?'), t, h('div', { cls: 'row' }, h('button', { cls: 'btn main', type: 'button', disabled: kirim1 || !db, on: baru }, 'Kirim perintah')), h('p', { cls: 'msg', role: 'status' }, pmsg), L.length > 0 && h('h3', null, 'Perintah sebelumnya'),
    ...L.map(p => h('div', { cls: 'cmd' }, h('p', { cls: 'pre' }, p.text), h('div', { cls: 'chips' }, chip(...(cmdBaru(p) && !p.terkirim ? ['Belum di-Proceed', 'q'] : ST2[p.status] || ST2.menunggu)), chip(when(p.at))), p.reply && h('div', { cls: 'jwb' }, h('p', { cls: 'pre' }, p.reply), files(p.links)), h('div', { cls: 'row' }, cmdBaru(p) && !p.terkirim && !kirim1 && h('button', { cls: 'btn', type: 'button', on: proceed }, 'Proceed'), p.status === 'selesai' && h('button', { cls: 'btn', type: 'button', on: () => db.doc('perintah/' + p.id).delete().catch(() => {}) }, 'Hapus')))));
}
/* saat status paket berubah jadi diproses, pemegang daftar bersorak lalu mengantar berkas ke Luna */
function onRequest(r) {
  const old = lastReq; lastReq = r;
  if (old && r && old.id === r.id && old.status === 'menunggu' && r.status === 'diproses') {
    const L = KEYS.filter(k => Object.keys(REQK).some(f => REQK[f] === k && (r[f] || []).length)); L.forEach(k => cheer(A[DESK[k].who], 1.6));
    const a = L[0] && A[DESK[L[0]].who], tell = () => { if (!who && $('panel').hidden) report(); };
    if (a && !calm) setTimeout(() => { quit(a); a.next = 1e9; go(a, 330, 200, () => { a.dir = 'left'; a.next = T + 3; tell(); }); }, 1700); else tell();
  }
}

/* ---------- Gaya, papan nama, HUD ---------- */
const LOOKS = { rambut: { hair: 'bob', hc: C.chest, tc: C.teal }, hijab: { hair: 'hijab', hc: C.teal, tc: C.navy } };
const copy = im => { const c = h('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); return c; };
const dress = () => { Object.assign(CAST.sari, LOOKS[S.look] || LOOKS.rambut); lastFace = ''; };
function styleBody() {
  const sari = v => { Object.assign(CAST.sari, LOOKS[v]); const c = copy(portrait('sari', 'happy')); dress(); return c; };
  const group = (t, key, L) => [h('h3', null, t), h('div', { cls: 'pick' }, ...L.map(([v, n, im]) => h('button', { type: 'button', 'aria-pressed': String(S[key] === v), on: () => { S = { ...S, [key]: v }; dress(); hud(); refresh(); db?.doc('meta/gaya').set({ look: S.look, tone: S.tone }).catch(() => {}); } }, im, h('span', null, n))))];
  return h('div', null, ...group('Sari', 'look', [['rambut', 'Rambut pendek', sari('rambut')], ['hijab', 'Berhijab', sari('hijab')]]), ...group('Sikap Luna dan Pak Bara', 'tone', [['santai', 'Santai', copy(portrait('luna', 'happy'))], ['tegas', 'Tegas', copy(portrait('coach', 'strict'))]]));
}
$('misi').onclick = () => missions();
$('kitab').onclick = () => quran(); $('kitab').append(copy(rehal())); $('perintah').onclick = () => perintah();
$('gaya').onclick = () => panel('gaya', 'Pilih gaya', 'Penampilan Sari dan cara bicara tim', 'sari', styleBody);
function signs() {
  const off = !$('dialog').hidden; $('signs').hidden = off; $('gaya').hidden = $('kitab').hidden = $('perintah').hidden = off || !$('panel').hidden; if (off) return;
  const mk = (x, y, t, s, n, cls, f) => h('button', { type: 'button', cls: 'sign ' + cls, 'data-x': String(x), 'data-y': String(y), on: f, 'aria-label': n == null ? t : `${t}, ${n} belum selesai` }, h('span', { cls: 'lg' }, t), h('span', { cls: 'sm' }, s), n == null ? null : h('u', null, String(n)));
  $('signs').replaceChildren(...KEYS.map(k => { const [x, y] = SEATS[SEAT[k]], o = DESK[k]; return mk(x, y + 9, o.t, o.s, count(k), o.cls + (view && view.id === o.who ? ' on' : ''), () => openList(k)); }), h('button', { type: 'button', cls: 'tikar', 'aria-label': "Al-Qur'an", 'data-x': '64', 'data-y': '146', 'data-w': '76', 'data-h': '48', on: quran }));
}
const head = id => { const c = h('canvas'); c.width = 32; c.height = 28; c.getContext('2d').drawImage(sprite(id, 'down', 0), -4, id === 'coach' || id === 'luna' ? -3 : -6); return c; };
const mail = new Px(32, 28).layer(q => { q.rect(4, 7, 24, 16, '#fff8e6'); q.line(4, 7, 15, 16, C.gold.d); q.line(27, 7, 16, 16, C.gold.d); q.rect(4, 21, 24, 2, C.gold.l); q.ell(16, 16, 3.6, 3.6, C.red.m); q.put(15, 14, C.red.h); }).canvas();
function hud() {
  const b = (im, t, n, f, cls) => h('button', { type: 'button', cls: cls || '', on: f }, im, h('span', null, t), n ? h('u', null, String(n)) : null), M = today().length, m = today().filter(x => did(x)).length;
  $('slots').replaceChildren(b(head('luna'), 'Luna', fresh() || jawab().length ? '!' : lunaN(), report), ...KEYS.map(k => b(head(DESK[k].who), DESK[k].s, count(k), () => openList(k), DESK[k].cls)), b(head('sari'), 'Uang', 0, uang), b(head('coach'), 'Bara', baraN(), gym), b(copy(mail), 'Proceed', pendN(), proceed, 'go'));
  $('mbar').style.width = (M ? m / M * 100 : 0) + '%'; $('mnum').textContent = m + '/' + M;
  $('last').textContent = !lastReq ? 'Belum ada paket.' : waiting() ? 'Tim sedang mengerjakan paketmu.' : `Paket terakhir ${when(lastReq.createdAt)}, sudah diproses.`;
}
const redraw = () => { hud(); signs(); refresh(); };
let lastMin = -1, lastDay = day();
function sky() {
  const d = new Date(), m = d.getHours() * 60 + d.getMinutes(); if (m === lastMin) return; lastMin = m; if (lastDay !== day()) { lastDay = day(); redraw(); }
  $('clock').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const c = $('sky').getContext('2d'), t = m / 60, night = t < 5.5 || t >= 18.5, dusk = !night && (t < 7 || t >= 17), band = night ? ['#17173f', '#252a63', '#3a4488'] : dusk ? ['#f0785a', '#ffa25e', '#ffd28a'] : ['#3f8fe0', '#6db8f2', '#a9e0fb'];
  band.forEach((k, i) => { c.fillStyle = k; c.fillRect(0, i * 12, 96, 12); });
  const p = night ? ((t + 5.5) % 24) / 11 : (t - 5.5) / 13, x = 10 + p * 76, y = 22 - Math.sin(p * Math.PI) * 13, s = new Px(96, 34);
  if (night) { s.ell(x, y, 6, 6, '#fff6cf'); s.ell(x + 3, y - 2, 5, 5, null, ['#fff6cf']); for (let i = 0; i < 12; i++) s.put((i * 37) % 94, (i * 13) % 22, '#ffffff'); }
  else { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; s.line(x + Math.cos(a) * 8, y + Math.sin(a) * 8, x + Math.cos(a) * 10, y + Math.sin(a) * 10, '#ffb02e'); } s.ell(x, y, 6.5, 6.5, '#ffb02e'); s.ell(x - 1, y - 1, 4.5, 4.5, '#ffe37a'); }
  [[14, 30, 14], [40, 32, 16], [70, 31, 18], [90, 29, 10]].forEach(([a, b, r]) => s.ell(a, b, r, 6, night ? '#56619f' : '#ffffff')); c.drawImage(s.canvas(), 0, 0);
}

/* klik karakter atau mejanya langsung di dunia */
const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * dpr / Z - ox, (e.clientY - r.top) * dpr / Z - oy]; }, catAt = e => { const [x, y] = at(e); return CATL.find(c => Math.abs(c.x - x) < 15 && y < c.y + 4 && y > c.y - 24); };
const hitAt = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * dpr / Z - ox, y = (e.clientY - r.top) * dpr / Z - oy; const a = Object.values(A).filter(a => Math.abs(a.x - x) < 16 && y < a.y + 4 && y > a.y - 46).sort((p, q) => q.y - p.y)[0]; if (a) return a.id; const k = KEYS.find(k => { const [sx, sy] = SEATS[SEAT[k]]; return Math.abs(sx - x) < 28 && y > sy - 14 && y < sy + 22; }); return k ? DESK[k].who : ''; };
let dx0 = null, slid = 0;
cv.addEventListener('pointerdown', e => { dx0 = [e.clientX, drag, e.clientY, dragY]; slid = 0; });
cv.addEventListener('pointermove', e => { if (!dx0 || !e.buttons) return; const d = e.clientX - dx0[0], v = e.clientY - dx0[2], m = Math.max(0, (WW - cv.width / Z) / 2), q = Math.max(0, (WH - cv.height / Z) / 2); slid = Math.max(slid, Math.abs(d), Math.abs(v)); if (q && slid > 8) dragY = Math.max(-q - 28, Math.min(q - 28, dx0[3] - v * dpr / Z)); if (m && slid > 8) drag = Math.max(-m - 86, Math.min(m - 86, dx0[1] - d * dpr / Z)); });
cv.addEventListener('click', e => { if (slid > 8) return; const id = hitAt(e), c = !id && !who && catAt(e); if (c) return petCat(c); if (id === 'luna') report(); else if (id === 'sari') uang(); else if (id === 'coach') gym(); else if (id) openList(A[id].k); else if (who) bye(); });
cv.addEventListener('mousemove', e => { cv.style.cursor = hitAt(e) || catAt(e) ? 'pointer' : 'default'; });
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('panel').hidden) shut(); else bye(); } });

let prevNow = performance.now();
function loop(now) {
  const dt = Math.min(.05, Math.max(0, now - prevNow) / 1000); prevNow = now; step(dt);
  if (typing) { shown = Math.min(full.length, shown + dt * 60); $('line').textContent = full.slice(0, Math.ceil(shown)); if (shown >= full.length) typing = false; }
  if (who) { const t = typing && Math.floor(T * 9) % 2; faceDraw(t ? 'talk' : typing && mood0 === 'happy' ? '' : mood0, (T % 4) < .14 && mood0 !== 'happy' && !t); }
  sky(); draw(); requestAnimationFrame(loop);
}
const boot = d => { if (d && d.drafts) drafts = d.drafts; };
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
hud(); signs(); requestAnimationFrame(loop);

window.MK = { perintah, panel, refresh, shut, bye, say, h, gym, perawatan, missions, uang, quran, report, NAMES, magrib: () => { const m = misiQ(); return m && m.batas ? magrib(m) : null; }, terbuka: () => !$('panel').hidden ? 'panel' : who ? 'dialog' : '' };
(async () => {
  const slow = setTimeout(() => { if (!ready) $('note').textContent = 'Bahri\'s World belum termuat. Muat ulang halaman ini.'; }, 10000);
  db = await window.claude?.use?.('db');
  if (!db) { clearTimeout(slow); $('note').textContent = 'Masuk ke akun Claude untuk membuka Bahri\'s World.'; return; }
  const fail = () => { clearTimeout(slow); $('note').hidden = false; $('note').textContent = 'Sebagian Bahri\'s World gagal dimuat. Muat ulang halaman ini.'; }, got = new Set(), need = ['items', 'human', 'ltsteps', 'goals', 'kuliah', 'spesial', 'misi', 'program', 'latihan', 'riwayat', 'uang', 'tetap', 'izin', 'rawat', 'quran', 'perintah', 'requests', 'mode'];
  const mark = n => { got.add(n); if (!ready && need.every(x => got.has(x))) { ready = true; clearTimeout(slow); $('note').hidden = !preview; $('note').textContent = 'Preview: salinan papan, tim asli tidak dipanggil'; redraw(); window.MK.siap(); } else if (ready) redraw(); };
  Object.keys(D).forEach(c => db.collection(c).onSnapshot(s => { D[c] = s.docs.map(d => ({ ...d.data(), id: d.id })); mark(c); }, fail));
  db.collection('requests').orderBy('createdAt', 'desc').limit(1).onSnapshot(s => { onRequest(s.docs[0] ? { ...s.docs[0].data(), id: s.docs[0].id } : null); mark('requests'); }, fail);
  db.collection('meta').onSnapshot(s => { const m = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); preview = !!(m.mode && m.mode.preview); START = (m.mulai && m.mulai.date) || ''; if (m.gaya) { S = { look: m.gaya.look === 'hijab' ? 'hijab' : 'rambut', tone: m.gaya.tone === 'tegas' ? 'tegas' : 'santai' }; dress(); } mark('mode'); }, fail);
})();
}
