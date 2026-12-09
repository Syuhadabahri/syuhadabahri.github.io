/* Globe cahaya malam: tekstur tahunan (equirectangular 4096x2048) digambar
   ke globe ortografis di <canvas>, satu tahun per detik. */
(function () {
  var root = document.getElementById('ntl-globe');
  if (!root) return;
  var BASE = root.getAttribute('data-base');
  var WORLD = root.getAttribute('data-world');
  var canvas = root.querySelector('.ntl-canvas');
  var ctx = canvas.getContext('2d');
  var stage = root.querySelector('.ntl-stage');
  var yearEl = root.querySelector('.ntl-year-num');
  var seriesEl = root.querySelector('.ntl-series');
  var slider = root.querySelector('.ntl-slider');
  var playBtn = root.querySelector('.ntl-play');
  var loading = root.querySelector('.ntl-loading');
  var svg = root.querySelector('.ntl-svg');

  var HOME = [-118, 2];                 // rotasi awal: pusat di Indonesia
  var rot = HOME.slice(), k = 1;        // zoom awal: seluruh globe terlihat
  var TW = 0, TH = 0;                   // ukuran tekstur
  var years = [], series = [], index = [];
  var cur = 0, playing = true, speed = 1000, timer = null;
  var tex = {};                         // tahun -> Uint8ClampedArray (RGBA)
  var pending = {};
  var borders = null;
  var size = 0, dpr = 1, img = null, lookup = null, shade = null;

  function lang() { return document.documentElement.getAttribute('data-lang') === 'id' ? 'id' : 'en'; }
  function seriesLabel(s) {
    if (s === 'viirs') return 'VIIRS';
    return lang() === 'id' ? 'DMSP, disimulasikan ke skala VIIRS' : 'DMSP, simulated to VIIRS scale';
  }

  /* ---------- muat tekstur ---------- */
  var decodeCanvas = document.createElement('canvas');
  var dctx = decodeCanvas.getContext('2d', { willReadFrequently: true });
  function load(y) {
    if (tex[y] || pending[y]) return pending[y] || Promise.resolve(tex[y]);
    pending[y] = new Promise(function (resolve, reject) {
      var im = new Image();
      im.onload = function () {
        TW = im.naturalWidth; TH = im.naturalHeight;
        decodeCanvas.width = TW; decodeCanvas.height = TH;
        dctx.drawImage(im, 0, 0);
        tex[y] = dctx.getImageData(0, 0, TW, TH).data;
        delete pending[y];
        // simpan paling banyak 3 tahun di memori
        var keep = [years[cur], years[(cur + 1) % years.length], y];
        Object.keys(tex).forEach(function (t) { if (keep.indexOf(+t) < 0) delete tex[t]; });
        resolve(tex[y]);
      };
      im.onerror = reject;
      im.src = BASE + 'ntl_' + y + '.webp';
    });
    return pending[y];
  }

  /* ---------- ukuran kanvas ---------- */
  function resize() {
    var w = stage.clientWidth;
    dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    size = Math.round(Math.min(w, 620) * dpr);
    canvas.width = size; canvas.height = size;
    canvas.style.width = (size / dpr) + 'px'; canvas.style.height = (size / dpr) + 'px';
    img = ctx.createImageData(size, size);
    buildLookup();
  }

  /* ---------- proyeksi ortografis terbalik: piksel -> indeks tekstur ---------- */
  function buildLookup() {
    if (!TW) return;
    var n = size * size;
    if (!lookup || lookup.length !== n) { lookup = new Int32Array(n); shade = new Float32Array(n); }
    var R = size / 2 * 0.92 * k, cx = size / 2, cy = size / 2;
    var lam0 = -rot[0] * Math.PI / 180, phi0 = -rot[1] * Math.PI / 180;
    var sp0 = Math.sin(phi0), cp0 = Math.cos(phi0);
    for (var py = 0; py < size; py++) {
      var y = (cy - py - 0.5) / R;
      for (var px = 0; px < size; px++) {
        var x = (px + 0.5 - cx) / R;
        var i = py * size + px;
        var rr = x * x + y * y;
        if (rr >= 1) { lookup[i] = -1; continue; }
        var rho = Math.sqrt(rr), c = Math.asin(rho), sc = Math.sin(c), cc = Math.cos(c);
        var lat = rho === 0 ? phi0 : Math.asin(cc * sp0 + y * sc * cp0 / rho);
        var lon = lam0 + Math.atan2(x * sc, rho * cc * cp0 - y * sc * sp0);
        lon = ((lon + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
        var tx = Math.min(TW - 1, Math.floor((lon + Math.PI) / (2 * Math.PI) * TW));
        var ty = Math.min(TH - 1, Math.floor((Math.PI / 2 - lat) / Math.PI * TH));
        lookup[i] = (ty * TW + tx) * 4;
        shade[i] = 0.55 + 0.45 * Math.sqrt(1 - rr);     // tepi globe lebih gelap
      }
    }
  }

  /* ---------- gambar ---------- */
  var projection = d3.geoOrthographic().clipAngle(90);
  var path = d3.geoPath(projection, ctx);
  function render() {
    var t = tex[years[cur]];
    if (!t || !lookup) return;
    var d = img.data, n = size * size;
    for (var i = 0; i < n; i++) {
      var j = lookup[i], o = i * 4;
      if (j < 0) { d[o + 3] = 0; continue; }
      var s = shade[i];
      d[o] = t[j] * s; d[o + 1] = t[j + 1] * s; d[o + 2] = t[j + 2] * s; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    // garis lintang-bujur, batas negara, tepi globe
    projection.scale(size / 2 * 0.92 * k).translate([size / 2, size / 2]).rotate(rot);
    ctx.lineWidth = 0.6 * dpr;
    ctx.strokeStyle = 'rgba(143,196,214,0.10)';
    ctx.beginPath(); path(d3.geoGraticule10()); ctx.stroke();
    if (borders) {
      ctx.strokeStyle = 'rgba(160,205,220,0.28)';
      ctx.beginPath(); path(borders); ctx.stroke();
    }
    ctx.lineWidth = 1.2 * dpr;
    ctx.strokeStyle = 'rgba(95,212,208,0.45)';
    ctx.beginPath(); path({ type: 'Sphere' }); ctx.stroke();
  }

  var raf = 0;
  function redraw(rebuild) {
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = 0; if (rebuild) buildLookup(); render(); });
  }

  /* ---------- tahun ---------- */
  function show(i) {
    cur = (i + years.length) % years.length;
    var y = years[cur];
    load(y).then(function () {
      if (years[cur] !== y) return;
      yearEl.textContent = y;
      seriesEl.textContent = seriesLabel(series[cur]);
      slider.value = y;
      redraw(false);
      updateChart();
      load(years[(cur + 1) % years.length]);      // siapkan tahun berikutnya
    });
  }
  function tick() { show(cur + 1); }
  function setPlaying(p) {
    playing = p;
    playBtn.textContent = p ? '❚❚' : '▶';
    clearInterval(timer);
    if (p) timer = setInterval(tick, speed);
  }
  playBtn.addEventListener('click', function () { setPlaying(!playing); });
  slider.addEventListener('input', function () { setPlaying(false); show(years.indexOf(+slider.value)); });
  root.querySelectorAll('[data-speed]').forEach(function (b) {
    b.addEventListener('click', function () {
      root.querySelectorAll('[data-speed]').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active'); speed = +b.getAttribute('data-speed'); setPlaying(true);
    });
  });
  document.addEventListener('langchange', function () { seriesEl.textContent = seriesLabel(series[cur]); });

  /* ---------- putar & zoom ---------- */
  var drag = null;
  canvas.addEventListener('pointerdown', function (e) {
    drag = { x: e.clientX, y: e.clientY, r: rot.slice() };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!drag || pinch) return;
    var f = 180 / (size / dpr * 0.92 * k * Math.PI / 2);
    rot[0] = drag.r[0] + (e.clientX - drag.x) * f * 0.9;
    rot[1] = Math.max(-80, Math.min(80, drag.r[1] - (e.clientY - drag.y) * f * 0.9));
    redraw(true);
  });
  ['pointerup', 'pointercancel'].forEach(function (ev) { canvas.addEventListener(ev, function () { drag = null; }); });
  function zoomTo(z) { k = Math.max(0.8, Math.min(4, z)); redraw(true); }   // tekstur ±10 km/piksel, jadi zoom dibatasi 4x
  canvas.addEventListener('wheel', function (e) { e.preventDefault(); zoomTo(k * Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
  var pinch = null;
  canvas.addEventListener('touchstart', function (e) {
    if (e.touches.length === 2) pinch = { d: dist(e.touches), k: k };
  }, { passive: true });
  canvas.addEventListener('touchmove', function (e) {
    if (pinch && e.touches.length === 2) { e.preventDefault(); zoomTo(pinch.k * dist(e.touches) / pinch.d); }
  }, { passive: false });
  canvas.addEventListener('touchend', function () { pinch = null; });
  function dist(t) { var dx = t[0].clientX - t[1].clientX, dy = t[0].clientY - t[1].clientY; return Math.sqrt(dx * dx + dy * dy); }
  root.querySelector('[data-ntl="in"]').addEventListener('click', function () { zoomTo(k * 1.6); });
  root.querySelector('[data-ntl="out"]').addEventListener('click', function () { zoomTo(k / 1.6); });
  root.querySelector('[data-ntl="home"]').addEventListener('click', function () { rot = HOME.slice(); zoomTo(1); });

  /* ---------- grafik ---------- */
  var chart = null;
  function drawChart() {
    var W = 640, H = 150, m = { l: 44, r: 12, t: 12, b: 22 };
    var x = d3.scaleLinear().domain([years[0], years[years.length - 1]]).range([m.l, W - m.r]);
    var y = d3.scaleLinear().domain([0, d3.max(index) * 1.08]).nice().range([H - m.b, m.t]);
    var s = d3.select(svg); s.selectAll('*').remove();
    s.append('g').attr('class', 'ax').attr('transform', 'translate(0,' + (H - m.b) + ')')
      .call(d3.axisBottom(x).ticks(8).tickFormat(d3.format('d')).tickSizeOuter(0));
    s.append('g').attr('class', 'ax').attr('transform', 'translate(' + m.l + ',0)')
      .call(d3.axisLeft(y).ticks(4).tickFormat(d3.format('~s')).tickSizeOuter(0));
    var brk = years[series.indexOf('viirs')];
    if (brk) s.append('line').attr('class', 'brk').attr('x1', x(brk - 0.5)).attr('x2', x(brk - 0.5)).attr('y1', m.t).attr('y2', H - m.b);
    var pts = years.map(function (yr, i) { return [x(yr), y(index[i])]; });
    s.append('path').attr('class', 'area').attr('d', d3.area().x(function (p) { return p[0]; }).y0(H - m.b).y1(function (p) { return p[1]; })(pts));
    s.append('path').attr('class', 'line').attr('d', d3.line()(pts));
    var mk = s.append('g').attr('class', 'mk');
    mk.append('line').attr('y1', m.t).attr('y2', H - m.b);
    mk.append('circle').attr('r', 4.5);
    var lab = mk.append('text').attr('y', -8);
    chart = { x: x, y: y, mk: mk, lab: lab, W: W, m: m };
  }
  function updateChart() {
    if (!chart) return;
    var X = chart.x(years[cur]), Y = chart.y(index[cur]);
    chart.mk.select('line').attr('x1', X).attr('x2', X);
    chart.mk.select('circle').attr('cx', X).attr('cy', Y);
    chart.lab.attr('x', Math.min(X, chart.W - chart.m.r - 40)).attr('y', Math.max(Y - 10, 12))
      .attr('text-anchor', X > chart.W - 80 ? 'end' : 'middle').text(d3.format(',')(index[cur]));
  }

  /* ---------- mulai ---------- */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  fetch(BASE + 'summary.json').then(function (r) { return r.json(); }).then(function (s) {
    years = s.years; series = s.series; index = s.index;
    slider.min = years[0]; slider.max = years[years.length - 1];
    drawChart();
    return load(years[0]);
  }).then(function () {
    loading.remove();
    resize();
    show(0);
    setPlaying(!reduce);
    window.addEventListener('resize', function () { resize(); render(); });
  }).catch(function (e) {
    if (window.console) console.error(e);
    loading.textContent = 'The globe could not load. / Globe gagal dimuat.';
  });
  var loadWorld = window.__ntlWorld || function () {
    return d3.json(WORLD).then(function (t) { return topojson.mesh(t, t.objects.countries); });
  };
  loadWorld().then(function (m) { borders = m; render(); }).catch(function () {});
})();
