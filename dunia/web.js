/* Tombol akun khusus versi web */
{
const { panel, bye, say, h, report } = window.MK; let msg = '';
const btn = (t, on, main) => h('button', { type: 'button', cls: 'btn' + (main ? ' main' : ''), on }, t);
function badan() {
  const a = h('input', { id: 'pb', type: 'password', inputMode: 'numeric', maxLength: 6, autocomplete: 'off' }), st = h('p', { cls: 'msg', role: 'status' }, msg);
  return h('div', { cls: 'detail akun' }, h('div', { cls: 'row' }, btn('Kunci sekarang', async () => { try { await AWAN.rpc('kunci_lagi'); } catch (e) {} location.reload(); }, 1), btn('Keluar dari akun', () => AWAN.keluar())),
    h('h3', null, 'Ganti PIN'), h('p', null, 'Setelah PIN berganti, aplikasi di HP perlu login lagi dengan PIN baru.'), h('label', { for: 'pb' }, 'PIN baru, 6 angka'), a, h('div', { cls: 'row' }, btn('Ganti PIN', async () => { if (!/^\d{6}$/.test(a.value)) { st.textContent = 'PIN-nya harus 6 angka.'; return; } try { const r = await AWAN.rpc('ganti_pin', { baru: a.value }); st.textContent = r.ok ? 'PIN sudah berganti.' : 'PIN belum berganti. Kunci lalu buka lagi.'; } catch (e) { st.textContent = 'Gagal. Periksa internet, lalu coba lagi.'; } a.value = ''; })), st);
}
const b = document.getElementById('gaya').cloneNode(false); b.id = 'ingat'; b.textContent = 'Akun'; b.onclick = () => { msg = ''; panel('akun', 'Akun', 'Bahri\'s World pribadi', 'luna', badan); }; document.getElementById('stage').append(b);
const g = document.getElementById('gaya'), ikut = () => { b.hidden = g.hidden; }; new MutationObserver(ikut).observe(g, { attributes: true, attributeFilter: ['hidden'] }); ikut();
window.MK.siap = report;
}
