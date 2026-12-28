/* Versi web pribadi: login, PIN, dan data langsung dari Supabase. Tidak ada catatan yang disimpan di browser, hanya sesi login untuk tab itu. */
if (top !== self) { document.documentElement.textContent = ''; throw Error('Tidak boleh dibuka di dalam halaman lain'); }
window.NYAMBUNG = () => true;
window.AWAN = (() => {
  const U = 'https://lytquoeplsrrlmulnyhy.supabase.co', K = 'sb_publishable_d_srFMP1WilArQK2LMjg5Q_o4wC2Ikf', S = 'dunia-sesi';
  const sesi = () => { try { return JSON.parse(sessionStorage.getItem(S)); } catch (e) { return null; } };
  const galat = (sebab, pesan) => Object.assign(Error(pesan || sebab), { sebab });
  async function minta(cara, jalur, isi, token) {
    let r; try { r = await fetch(U + jalur, { method: cara, cache: 'no-store', referrerPolicy: 'no-referrer', headers: { apikey: K, ...(token && { Authorization: 'Bearer ' + token }), ...(isi && { 'Content-Type': 'application/json' }) }, body: isi && JSON.stringify(isi) }); } catch (e) { throw galat('internet', 'Tidak ada internet.'); }
    const t = await r.text(); if (!r.ok) throw galat(String(r.status), t); return t ? JSON.parse(t) : null;
  }
  /* per tab, supaya halaman lain di situs yang sama tidak bisa membacanya */
  const simpan = o => sessionStorage.setItem(S, JSON.stringify({ t: o.access_token, r: o.refresh_token, habis: Date.now() + o.expires_in * 1000 }));
  const kunci = f => navigator.locks ? navigator.locks.request(S, f) : f();
  async function token() {
    const s = sesi(); if (!s) throw galat('login'); if (s.habis - 90e3 > Date.now()) return s.t;
    return kunci(async () => { const n = sesi(); if (!n) throw galat('login'); if (n.habis - 90e3 > Date.now()) return n.t;
      try { simpan(await minta('POST', '/auth/v1/token?grant_type=refresh_token', { refresh_token: n.r })); } catch (e) { if (/^40[013]$/.test(e.sebab)) { sessionStorage.removeItem(S); throw galat('login'); } throw e; } return sesi().t; });
  }
  const rpc = async (f, isi) => minta('POST', '/rest/v1/rpc/' + f, isi || {}, await token());
  /* halaman ditinggalkan: PIN langsung tidak berlaku lagi */
  addEventListener('pagehide', () => { const s = sesi(); if (s) fetch(U + '/rest/v1/rpc/kunci_lagi', { method: 'POST', keepalive: true, referrerPolicy: 'no-referrer', headers: { apikey: K, Authorization: 'Bearer ' + s.t, 'Content-Type': 'application/json' }, body: '{}' }).catch(() => {}); });
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  return { minta, token, rpc, sesi, masuk: async (email, password) => simpan(await minta('POST', '/auth/v1/token?grant_type=password', { email, password })),
    keluar: async () => { try { await minta('POST', '/auth/v1/logout?scope=local', {}, await token()); } catch (e) {} sessionStorage.removeItem(S); location.reload(); } };
})();
window.HPDB = (() => {
  const DB = {}, subs = []; let kursor = 0, jalan = null;
  const pisah = p => { const i = p.indexOf('/'); return [p.slice(0, i), p.slice(i + 1)]; }, copy = v => JSON.parse(JSON.stringify(v));
  const snap = (c, id) => ({ id, exists: !!(DB[c] || {})[id], data: () => copy(DB[c][id]) }), fire = c => subs.filter(s => s.c === c).forEach(s => setTimeout(() => s.f(s.q()), 0));
  const pasang = o => { const [c, id] = pisah(o.path); if (o.hapus) delete (DB[c] || {})[id]; else (DB[c] ??= {})[id] = o.isi; return c; };
  const coll = (c, o = {}) => ({ orderBy: (k, d) => coll(c, { ...o, k, d }), limit: n => coll(c, { ...o, n }), onSnapshot: f => {
    const q = () => { let L = Object.keys(DB[c] || {}).map(i => snap(c, i)); if (o.k) L.sort((a, b) => String(a.data()[o.k]).localeCompare(String(b.data()[o.k])) * (o.d === 'desc' ? -1 : 1)); return { docs: o.n ? L.slice(0, o.n) : L }; };
    const s = { c, f, q }; subs.push(s); setTimeout(() => f(q()), 0); return () => subs.splice(subs.indexOf(s), 1); } });
  async function kirim(x) {
    let J; try { J = await AWAN.rpc('dorong', { p: [x], asal: 'web' }); } catch (e) { if (['login', '401', '403'].includes(e.sebab)) { setTimeout(() => location.reload(), 1500); throw Error('sesi habis, masuk lagi'); } throw Error(e.sebab === 'internet' ? 'tidak ada internet' : 'server ' + e.sebab); }
    J.forEach(o => fire(pasang(o)));
  }
  const doc = p => { const [c, id] = pisah(p), ada = () => (DB[c] || {})[id]; return { get: async () => snap(c, id),
    set: async d => { const v = copy(d); await kirim({ path: p, set: v, buang: Object.keys(ada() || {}).filter(k => !(k in v)) }); },
    update: async d => { if (!ada()) throw Error('Catatan tidak ditemukan'); await kirim({ path: p, set: copy(d) }); }, delete: async () => kirim({ path: p, hapus: true }) }; };
  /* server mengirim daftar kosong kalau PIN sudah tidak berlaku, jadi statusnya diperiksa dulu */
  async function tarik() {
    const s = await AWAN.rpc('status_pin'); if (!s.terbuka) throw Object.assign(Error('pin'), { sebab: 'pin' }); const ubah = new Set();
    for (;;) { const L = await AWAN.minta('GET', '/rest/v1/dok?select=path,isi,hapus,srv&order=srv&limit=300&srv=gt.' + kursor, null, await AWAN.token()); L.forEach(o => { const [c, id] = pisah(o.path), l = (DB[c] || {})[id]; if (o.hapus ? l : JSON.stringify(l) !== JSON.stringify(o.isi)) { pasang(o); ubah.add(c); } kursor = o.srv; }); if (L.length < 300) break; }
    ubah.forEach(fire);
  }
  const muat = () => jalan ??= tarik().finally(() => { jalan = null; });
  return { api: { collection: c => coll(c), doc }, muat };
})();
{
  const el = (t, p, ...k) => { const e = document.createElement(t); Object.assign(e, p); e.append(...k.filter(Boolean)); return e; };
  let buka; const TERBUKA = new Promise(r => { buka = r; });
  window.claude = { use: async n => { await TERBUKA; return n === 'db' ? HPDB.api : null; } };
  const lapis = el('div', { id: 'pintu' }), isi = (judul, ket, kolom, tombol, f, bawah) => {
    const msg = el('p', { className: 'msg' }), b = el('button', { type: 'submit', className: 'btn main', textContent: tombol }), I = kolom.map(([label, o]) => [el('label', { textContent: label, htmlFor: o.id }), el('input', { required: true, ...o })]); msg.setAttribute('role', 'status');
    const rahasia = I.map(x => x[1]).filter(i => i.type === 'password'), cek = el('input', { type: 'checkbox', id: 'lihat', onchange: () => rahasia.forEach(i => { i.type = cek.checked ? 'text' : 'password'; }) }), lihat = rahasia.length ? el('label', { className: 'lihat', htmlFor: 'lihat' }, cek, 'Tampilkan yang diketik') : null;
    const form = el('form', { onsubmit: async e => { e.preventDefault(); if (b.disabled) return; b.disabled = true; msg.textContent = 'Sebentar…'; try { await f(...I.map(x => x[1].value)); } catch (x) { msg.textContent = x.message; if (I.length) I[I.length - 1][1].value = ""; } b.disabled = false; } }, el('h1', { textContent: judul }), el('p', { textContent: ket }), ...I.flat(), lihat, msg, b, bawah);
    lapis.replaceChildren(form); I[0]?.[1].focus(); };
  const PIN = { type: 'password', inputMode: 'numeric', maxLength: 6, pattern: '[0-9]{6}', autocomplete: 'off' };
  function login() {
    isi("Bahri's World", 'Halaman pribadi. Masuk dengan akunmu.', [['Email', { id: 'e', type: 'email', autocomplete: 'username' }], ['Kata sandi', { id: 's', type: 'password', autocomplete: 'current-password' }]], 'Masuk', async (e, s) => {
      try { await AWAN.masuk(e.trim().toLowerCase(), s); } catch (x) { throw Error(x.sebab === 'internet' ? x.message : x.sebab === '429' ? 'Terlalu sering mencoba. Tunggu beberapa menit.' : 'Email atau kata sandinya salah.'); } await pin(); });
  }
  async function pin() {
    let s; try { s = await AWAN.rpc('status_pin'); } catch (e) { if (e.sebab === 'login' || e.sebab === '401') return login(); throw e; }
    if (!s.ok) { await AWAN.keluar(); return; }
    const lain = el('button', { type: 'button', className: 'btn', textContent: 'Pakai akun lain', onclick: () => AWAN.keluar() });
    isi(s.ada ? 'Masukkan PIN' : 'Buat PIN', s.ada ? 'PIN yang sama dengan aplikasi di HP.' : 'Enam angka, dipakai di web dan di HP.', [['PIN 6 angka', { id: 'p', ...PIN }], ...(s.ada ? [] : [['Ulangi PIN', { id: 'q', ...PIN }]])], 'Buka', async (p, q) => {
      if (!s.ada && p !== q) throw Error('PIN-nya tidak sama.'); const r = await AWAN.rpc('buka_pin', { pin: p, jam: 12 });
      if (!r.ok) throw Error(r.sebab === 'jeda' ? `PIN dikunci sementara. Coba lagi dalam ${Math.ceil(r.detik / 60)} menit.` : r.sebab === 'salah' ? `PIN salah. Sisa ${r.sisa} kali coba.` : 'PIN-nya harus 6 angka.');
      await HPDB.muat(); lapis.remove(); buka(); setInterval(() => { if (!document.hidden) segar(); }, 20000); document.addEventListener('visibilitychange', () => { if (!document.hidden) segar(); }); }, lain);
  }
  const segar = () => HPDB.muat().catch(e => { if (['pin', 'login', '401', '403'].includes(e.sebab)) location.reload(); });
  addEventListener('DOMContentLoaded', async () => {
    document.body.append(lapis); if (!AWAN.sesi()) return login();
    /* PIN diminta setiap kali halaman dibuka */
    try { await AWAN.rpc('kunci_lagi'); await pin(); } catch (e) { if (e.sebab === 'login' || e.sebab === '401') login(); else isi("Bahri's World", 'Belum bisa tersambung ke server.', [], 'Coba lagi', async () => location.reload()); }
  });
}
