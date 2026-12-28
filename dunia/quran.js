/* Pembaca Al-Qur'an. Berdiri sendiri supaya bisa dipakai papan web dan aplikasi Android.
   makeQuran({ h, hari, baca, simpan, tutup, target, src })
   - h(tag, props, ...anak)  pembuat elemen
   - hari()                  tanggal hari ini, "2027-01-01"
   - baca()                  semua catatan: [{ id: tanggal, date, r: [[surah, dari, sampai], ...], at }]
   - simpan(tanggal, catatan) menyimpan catatan satu hari (Promise)
   - target()                jumlah ayat minimal per hari
   Selain catatan harian ada satu dokumen "awal" { awal: true, r } untuk bacaan sebelum halaman ini dipakai: masuk total, tidak masuk hitungan harian.
   Catatan ini adalah satu-satunya sumber: terakhir baca dan jumlah ayat dihitung darinya. */
window.makeQuran = function (o) {
  const { h } = o, ANGKA = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  let Q = null, muat = null, gagal = '', V = { mode: 'awal', s: 1, dari: 1 }, cari = '', pesan = '', batal = null, sibuk = false, akar = null, tuju = 0, besar = 0, pilih = 0;
  try { besar = Math.max(-2, Math.min(4, +localStorage.getItem('quran-besar') || 0)); } catch (e) {}
  const sha = async L => { if (!window.crypto?.subtle) return null; const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(L.join('\n\n'))); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); };
  /* teks dimuat sekali, saat pertama dibuka. Kalau isinya berubah satu huruf saja dari yang sudah diperiksa, tidak ditampilkan */
  function load() {
    return muat ??= new Promise((ok, no) => { if (window.QURAN) return ok(); const s = document.createElement('script'); s.src = o.src || 'quran-data.js'; s.onload = ok; s.onerror = () => { s.remove(); no(Error('Teks Al-Qur\'an gagal dimuat. Periksa internet, lalu coba lagi.')); }; document.head.append(s); })
      .then(async () => { const q = window.QURAN; for (const [i, L] of [q.ar, q.id].entries()) { const x = await sha(L); if (x && x !== q.sha[i]) throw Error('Teks Al-Qur\'an tidak sama dengan yang sudah diperiksa, jadi tidak ditampilkan.'); } Q = { ...q, ar: q.ar.map(t => t.split('\n')), id: q.id.map(t => t.split('\n')) }; gagal = ''; })
      .catch(e => { muat = null; gagal = e.message; }).then(gambar);
  }
  const N = 6236, nama = s => Q.surah[s - 1][0], jml = s => Q.surah[s - 1][2], semua = () => o.baca().slice().sort((a, b) => a.date.localeCompare(b.date));
  const himpun = L => { const S = new Set(); L.forEach(d => (d.r || []).forEach(([s, a, b]) => { for (let i = a; i <= b; i++) S.add(s * 1000 + i); })); return S; };
  const hariIni = () => o.baca().find(d => !d.awal && d.date === o.hari()), nHari = () => himpun([hariIni() || {}]).size;
  const akhir = () => { const L = semua().filter(d => (d.r || []).length), d = L.filter(x => !x.awal).pop() || L.pop(); if (!d) return null; const [s, , a] = d.r[d.r.length - 1]; return { s, a, catat: d.awal && d.at ? lokal(d.at) : d.date }; };
  const lokal = t => { const d = new Date(t); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
  const lanjut = () => { const t = akhir(); return !t ? { s: 1, a: 1 } : t.a < jml(t.s) ? { s: t.s, a: t.a + 1 } : { s: t.s % 114 + 1, a: 1 }; };
  const juz = (s, a) => { let n = 1; Q.juz.forEach(([x, y], i) => { if (s > x || (s === x && a >= y)) n = i + 1; }); return n; };
  const rentang = ([s, a, b]) => `${nama(s)} ${a}${b > a ? '-' + b : ''}`, tanggal = s => { const [y, m, d] = s.split('-').map(Number); return s === o.hari() ? 'hari ini' : `${d} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][m - 1]} ${y}`; };
  const tombol = (t, f, cls = '', more) => h('button', { type: 'button', cls: 'btn ' + cls, on: f, ...more }, t);
  const buka = (s, a = 1) => { V = { mode: 'baca', s, dari: a }; pesan = ''; batal = null; tuju = a; pilih = 0; gambar(); };
  async function tulis(r) { const d = o.hari(); await o.simpan(d, { date: d, r, at: new Date().toISOString() }); }
  /* ketuk ayat untuk memilih, lalu tekan tombolnya: tercatat dari ayat tempat mulai membaca sampai ayat itu */
  const simpanAwal = (d, r) => o.simpan('awal', { ...d, r, awal: true });
  async function kerja(f, salah) { if (sibuk) return; sibuk = true; try { await f(); } catch (e) { pesan = salah; } sibuk = false; gambar(); }
  const tandai = a => kerja(async () => {
    const dari = a >= V.dari ? V.dari : a, s = V.s, lama = ((hariIni() || {}).r || []).map(x => [...x]), r = lama.map(x => [...x]), z = r[r.length - 1], tgl = o.hari(), dari0 = V.dari;
    if (z && z[0] === s && z[2] + 1 === dari) z[2] = a; else r.push([s, dari, a]);
    await tulis(r); V.dari = a + 1; pilih = a; pesan = `Ditandai sampai ayat ${a}`;
    batal = () => kerja(async () => { if (o.hari() !== tgl) { pesan = 'Hari sudah berganti, jadi tidak bisa dibatalkan'; batal = null; return; } await tulis(lama); V.dari = dari0; pesan = ''; batal = null; }, 'Gagal membatalkan. Coba lagi.');
  }, 'Gagal menyimpan. Coba tekan sekali lagi.');
  /* bacaan sebelum memakai halaman ini disimpan terpisah di "awal", supaya tidak terhitung sebagai bacaan hari ini */
  const bolong = (s, a) => { const S = himpun(semua()); for (let i = 1; i <= s; i++) for (let k = 1; k <= (i < s ? jml(i) : a); k++) if (!S.has(i * 1000 + k)) return true; return false; };
  const semuaSebelum = (s, a) => kerja(async () => { const d = o.baca().find(x => x.awal) || { date: o.hari(), at: new Date().toISOString() }, r = [...(d.r || [])]; for (let i = 1; i <= s; i++) r.push([i, 1, i < s ? jml(i) : a]); r.sort((x, y) => x[0] - y[0] || x[1] - y[1]); await simpanAwal(d, r.filter((x, i) => !r.some((y, k) => k !== i && y[0] === x[0] && y[1] <= x[1] && y[2] >= x[2] && (y[1] < x[1] || y[2] > x[2] || k < i)))); pesan = `Semua ayat sampai ${nama(s)} ${a} tercatat sudah dibaca`;
    const sblm = d.r || []; batal = () => kerja(async () => { await simpanAwal(d, sblm); pesan = 'Ayat sebelumnya tidak jadi dicatat'; batal = null; }, 'Gagal membatalkan. Coba lagi.'); }, 'Gagal menyimpan. Coba tekan sekali lagi.');
  const ukuran = () => akar.style.setProperty('--ar', `calc(${matchMedia('(max-width:700px)').matches ? 27 : 30}px + ${besar * 4}px)`);
  const ubah = n => { besar = Math.max(-2, Math.min(4, besar + n)); try { localStorage.setItem('quran-besar', besar); } catch (e) {} ukuran(); };
  /* tanda waqaf dan nomor ayat tidak boleh pindah baris sendirian: kata dan tandanya dibungkus bersama, teksnya tidak diubah */
  const arab = (t, a) => { const K = []; for (const w of t.split(' ')) { if (K.length && /^[\u06d6-\u06dc\u06e9]+$/.test(w)) K[K.length - 1] += ' ' + w; else K.push(w); } K[K.length - 1] += '\u00a0\u06dd' + ANGKA(a); return K.flatMap((w, i) => [i ? ' ' : null, / |\u00a0/.test(w) ? h('span', null, w) : w]); };
  const bar = p => h('div', { cls: 'qbar', 'aria-hidden': 'true' }, h('i', { style: `width:${p}%` }));
  const persen = n => !n ? '0%' : (n / N * 100).toFixed(n && n < N / 10 ? 2 : 1).replace('.', ',') + '%';

  function awal() {
    const t = akhir(), l = lanjut(), S = himpun(semua()), n = nHari(), per = new Map(); S.forEach(k => { const s = Math.floor(k / 1000); per.set(s, (per.get(s) || 0) + 1); });
    const daftar = h('div'), isi = () => { const q = cari.toLowerCase().replace(/[^a-z0-9]/g, ''), L = Q.surah.map((x, i) => [x, i + 1]).filter(([x, i]) => !q || String(i) === q || x[0].toLowerCase().replace(/[^a-z0-9]/g, '').includes(q)); daftar.replaceChildren(...(L.length ? L.map(([x, i]) => { const p = per.get(i) || 0; return h('button', { type: 'button', cls: 'qs', on: () => buka(i, t && t.s === i && t.a < x[2] ? t.a + 1 : 1) }, h('em', null, String(i)), h('span', null, h('b', null, x[0]), h('small', null, `${x[2]} ayat` + (p ? p === x[2] ? ', sudah selesai' : `, sudah ${p}` : '')), p ? bar(p / x[2] * 100) : null), h('i', { lang: 'ar' }, x[1])); }) : [h('p', { cls: 'none' }, 'Surah tidak ditemukan.')])); };
    const c = h('input', { id: 'qcari', type: 'search', placeholder: 'Cari surah atau nomornya', 'aria-label': 'Cari surah' }); c.value = cari; c.oninput = () => { cari = c.value; isi(); };
    const j = h('select', { 'aria-label': 'Buka juz' }, h('option', { value: '' }, 'Juz'), ...Q.juz.map((_, i) => h('option', { value: String(i + 1) }, 'Juz ' + (i + 1)))); j.onchange = () => { const x = Q.juz[j.value - 1]; if (x) buka(x[0], x[1]); }; isi();
    return [h('div', { cls: 'qlast' }, h('b', null, t ? `Terakhir baca: ${nama(t.s)} ayat ${t.a}` : 'Belum ada bacaan yang tercatat'), h('p', null, t ? `Dicatat ${tanggal(t.catat)}. Lanjutannya ${nama(l.s)} ayat ${l.a}.` : 'Mulai dari Al-Fatihah, atau pilih surah di bawah.'), tombol(t ? 'Lanjut baca' : 'Mulai baca', () => buka(l.s, l.a), 'main')),
      h('div', { cls: 'qsum' }, ...[[n, `ayat hari ini, target ${o.target()}`], [S.size.toLocaleString('id'), `dari ${N.toLocaleString('id')} ayat`], [persen(S.size), 'Al-Qur\'an sudah dibaca']].map(([a, b]) => h('div', null, h('b', null, String(a)), h('span', null, b)))), bar(S.size / N * 100),
      h('div', { cls: 'qfind' }, c, j), daftar,
      h('p', { cls: 'qsumber' }, 'Teks Arab rasm Utsmani, riwayat Hafs, dari Quranic Universal Library (qul.tarteel.ai). Hurufnya sudah dicocokkan pada 6.236 ayat dengan teks Mushaf Madinah (King Fahd Complex) dan teks Tanzil Project (tanzil.net). Terjemahan: Kementerian Agama RI, dari file yang kamu kirim. Pembagian juz mengikuti Mushaf Madinah.')];
  }
  /* halaman baca: hanya teks. Tombol baru muncul di ayat yang diketuk */
  function halaman() {
    const { s, dari } = V, n = jml(s), t = akhir(), L = [];
    const j = h('select', { 'aria-label': 'Pindah ke ayat' }, h('option', { value: '' }, 'Ayat'), ...Array.from({ length: n }, (_, i) => h('option', { value: String(i + 1) }, String(i + 1)))); j.onchange = () => { if (j.value) buka(s, +j.value); };
    L.push(h('div', { cls: 'qtop' }, h('div', null, h('h3', null, `${s}. ${nama(s)}`), h('p', null, 'Ketuk ayat terakhir yang kamu baca untuk menandainya.')), tombol('A−', () => ubah(-1), '', { 'aria-label': 'Perkecil huruf Arab' }), tombol('A+', () => ubah(1), '', { 'aria-label': 'Perbesar huruf Arab' }), h('div', { style: 'flex:0 0 92px' }, j), tombol('Daftar surah', () => { V.mode = 'awal'; pesan = ''; tuju = -1; gambar(); })));
    if (s !== 1 && s !== 9) L.push(h('p', { cls: 'ar bsm', lang: 'ar' }, Q.ar[0][0]));
    for (let a = 1; a <= n; a++) {
      const tanda = !!t && t.s === s && t.a === a, buka1 = pilih === a, ketuk = () => { if (String(getSelection())) return; pilih = pilih === a ? 0 : a; pesan = ''; batal = null; gambar(); };
      const e = h('div', { cls: 'ay' + (tanda ? ' tanda' : ''), 'data-ay': String(a), role: 'button', tabindex: '0', 'aria-expanded': String(buka1), on: ketuk }, tanda && h('span', { cls: 'pita' }, 'Terakhir baca'), h('p', { cls: 'ar', lang: 'ar' }, arab(Q.ar[s - 1][a - 1], a)), h('p', { cls: 'art' }, `${a}. ${Q.id[s - 1][a - 1]}`)); e.onkeydown = v => { if (v.target === e && (v.key === 'Enter' || v.key === ' ')) { v.preventDefault(); ketuk(); } }; L.push(e);
      if (buka1) L.push(h('div', { cls: 'pilih', role: 'status' }, pesan && h('b', null, pesan), ...(batal ? [bolong(s, a) && tombol('Ayat sebelumnya juga sudah', () => semuaSebelum(s, a)), tombol('Batalkan', () => batal())] : [tombol(`Tandai sampai ayat ${a}`, () => tandai(a), 'main', { 'data-a': String(a) })])));
    }
    L.push(h('div', { cls: 'row' }, tombol(s < 114 ? `Lanjut ke ${nama(s + 1)}` : 'Kembali ke Al-Fatihah', () => buka(s % 114 + 1, 1), 'main'))); return L;
  }
  function gambar() {
    if (!akar) return; const kotak = akar.parentElement, y = kotak ? kotak.scrollTop : 0;
    akar.replaceChildren(...(gagal ? [h('p', { cls: 'warn' }, gagal), tombol('Coba lagi', () => { gagal = ''; gambar(); load(); }, 'main')] : !Q ? [h('p', { cls: 'none' }, 'Membuka Al-Qur\'an…')] : V.mode === 'awal' ? awal() : halaman()).filter(Boolean)); ukuran();
    if (!kotak || !Q) return; if (tuju === -1) { kotak.scrollTop = 0; tuju = 0; } else if (tuju && V.mode === 'baca') { const e = tuju > 1 && akar.querySelector(`[data-ay="${tuju}"]`); kotak.scrollTop = e ? e.getBoundingClientRect().top - kotak.getBoundingClientRect().top + kotak.scrollTop - 6 : 0; tuju = 0; } else kotak.scrollTop = y; akar.querySelector('.pilih')?.scrollIntoView({ block: 'nearest' });
  }
  return {
    /* elemen yang sama dipakai terus, jadi posisi gulir tidak hilang saat data berubah */
    badan() { akar ??= h('div', { cls: 'quran' }); load(); const f = document.activeElement; if (!(f && akar.contains(f) && /^(INPUT|SELECT)$/.test(f.tagName))) queueMicrotask(gambar); return akar; },
    awal() { V.mode = 'awal'; pesan = ''; batal = null; tuju = -1; },
    ringkas() { return { hari: nHari(), total: himpun(semua()).size }; },
    total: L => himpun(L).size, rentang: r => Q ? (r || []).map(rentang).join(', ') : ''
  };
};
