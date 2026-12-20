/* Langit malam di footer "Terima kasih sudah mampir".
   Bintang berkelip, planet tidak. Bintang emas membuka gerbang kode
   (TOTP 6 angka, dicek oleh Supabase Edge Function "gerbang"). */
(function () {
  var box = document.querySelector('.thanks');
  var cv = box && box.querySelector('.thanks-sky');
  if (!cv) return;
  var ctx = cv.getContext('2d');
  var diam = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* acak dengan benih tetap, supaya susunan bintang sama tiap kunjungan */
  var s = 20261220;
  function rnd() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }

  var bintang = [];
  for (var i = 0; i < 260; i++) {
    var r = rnd();
    bintang.push({
      x: rnd(), y: Math.pow(rnd(), 1.25),            /* lebih rapat di atas */
      r: r < 0.86 ? 0.4 + rnd() * 0.7 : 1.1 + rnd() * 0.8,
      a: 0.35 + rnd() * 0.6,
      f: 0.6 + rnd() * 2.2, p: rnd() * 6.283,          /* kecepatan dan fase kelip */
      w: rnd() < 0.12 ? '#cfe3ff' : (rnd() < 0.1 ? '#ffe9c4' : '#ffffff')
    });
  }
  /* planet: warna tetap, cahaya stabil, sedikit halo */
  var planet = [
    { x: 0.58, y: 0.20, r: 2.6, c: '#ff7b5c', h: 'rgba(255,110,80,.35)' },   /* merah, seperti Mars */
    { x: 0.90, y: 0.62, r: 2.3, c: '#7fb6ff', h: 'rgba(110,170,255,.35)' },  /* biru */
    { x: 0.44, y: 0.36, r: 3.0, c: '#f3dcb0', h: 'rgba(243,220,176,.30)' },  /* krem, seperti Jupiter */
    { x: 0.70, y: 0.78, r: 1.9, c: '#b7f0d8', h: 'rgba(160,240,210,.28)' }   /* hijau pucat */
  ];

  var W = 0, H = 0, dpr = 1;
  function ukur() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = box.clientWidth; H = box.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gambar(performance.now());
  }

  function gambar(t) {
    ctx.clearRect(0, 0, W, H);
    var k = t / 1000;
    for (var i = 0; i < bintang.length; i++) {
      var b = bintang[i];
      var a = diam ? b.a : b.a * (0.55 + 0.45 * Math.sin(k * b.f + b.p));
      ctx.globalAlpha = Math.max(0.08, a);
      ctx.fillStyle = b.w;
      ctx.beginPath(); ctx.arc(b.x * W, b.y * H, b.r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (var j = 0; j < planet.length; j++) {
      var p = planet[j], x = p.x * W, y = p.y * H;
      var g = ctx.createRadialGradient(x, y, 0, x, y, p.r * 5);
      g.addColorStop(0, p.h); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, p.r * 5, 0, 6.283); ctx.fill();
      ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.283); ctx.fill();
    }
  }

  var jalan = false;
  function putar(t) { if (!jalan) return; gambar(t); requestAnimationFrame(putar); }
  if ('IntersectionObserver' in window && !diam) {
    new IntersectionObserver(function (e) {
      var terlihat = e[0].isIntersecting;
      if (terlihat && !jalan) { jalan = true; requestAnimationFrame(putar); }
      else if (!terlihat) jalan = false;
    }).observe(box);
  }
  window.addEventListener('resize', ukur);
  ukur();

  /* ---------- Gerbang ---------- */
  var emas = box.querySelector('.star-gold');
  var dlg = document.getElementById('gerbang');
  if (!emas || !dlg) return;
  var form = dlg.querySelector('form');
  var input = dlg.querySelector('input');
  var pesan = dlg.querySelector('.gerbang-msg');
  var tombol = dlg.querySelector('button[type=submit]');
  var URL_FN = emas.getAttribute('data-fn');
  var KEY = emas.getAttribute('data-key');
  var id = function () { return document.documentElement.getAttribute('data-lang') === 'id'; };

  function buka() {
    pesan.textContent = ''; input.value = '';
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    setTimeout(function () { input.focus(); }, 30);
  }
  emas.addEventListener('click', buka);
  dlg.querySelector('.gerbang-x').addEventListener('click', function () { dlg.close ? dlg.close() : dlg.removeAttribute('open'); });
  input.addEventListener('input', function () {
    input.value = input.value.replace(/\D/g, '').slice(0, 6);
    if (input.value.length === 6) form.requestSubmit ? form.requestSubmit() : form.submit();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (input.value.length !== 6 || tombol.disabled) return;
    tombol.disabled = true;
    pesan.textContent = id() ? 'Memeriksa…' : 'Checking…';
    var h = { 'Content-Type': 'application/json', apikey: KEY };
    if (/^eyJ/.test(KEY)) h.Authorization = 'Bearer ' + KEY;
    fetch(URL_FN, { method: 'POST', headers: h, body: JSON.stringify({ code: input.value }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (o) {
        if (o.s === 200 && o.j.url && /^https:\/\/claude\.ai\//.test(o.j.url)) {
          pesan.textContent = id() ? 'Terbuka. Mengarahkan…' : 'Unlocked. Redirecting…';
          window.location.href = o.j.url;
          return;
        }
        pesan.textContent = o.s === 429
          ? (id() ? 'Gerbang dikunci sementara. Coba lagi nanti.' : 'Gate locked for now. Try again later.')
          : o.s === 401
            ? (id() ? 'Kode salah atau sudah dipakai.' : 'Wrong or already used code.')
            : (id() ? 'Gerbang sedang tidak tersedia.' : 'Gate unavailable.');
        input.value = ''; input.focus();
      })
      .catch(function () { pesan.textContent = id() ? 'Gerbang tidak bisa dihubungi.' : 'Gate unreachable.'; })
      .then(function () { tombol.disabled = false; });
  });
})();
