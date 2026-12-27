/* Peta pembuka web app konvergensi: geser 2013 vs 2025 di atas tiga pilihan peta dasar (Leaflet).
   Tile cahaya malam: assets/tiles/ntl/{tahun}/{z}/{x}/{y}.webp, dibuat oleh assets/tiles/ntl/make_tiles.py
   dari raster bulanan NTL_ID (~460 m), nilai tahunan = median 12 bulan. */
(function () {
  const box = document.getElementById('cv-heromap');
  if (!box || !window.L) return;
  const T = (en, id) => document.documentElement.getAttribute('data-lang') === 'id' ? id : en;
  let mode = 'dark';
  const base = box.dataset.base, B = [[-11.5, 94.5], [6.5, 141.5]];
  const map = L.map(box, { minZoom: 4, maxZoom: 12, zoomSnap: 0.25, maxBounds: [[-16, 88], [11, 148]], attributionControl: true, scrollWheelZoom: false, zoomControl: false })
    .fitBounds(B, { padding: [4, 4] });
  map.attributionControl.setPrefix(false);
  L.control.zoom({ position: 'bottomleft' }).addTo(map);
  window.cvHeroMap = map;
  box.addEventListener('click', () => map.scrollWheelZoom.enable(), { once: true });

  const bases = {
    dark: null,
    street: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Map &copy; Esri, HERE, Garmin, OpenStreetMap contributors' }),
    sat: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics' })
  };
  const labels = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, pane: 'labels' });
  ['y2013', 'y2025', 'lines', 'labels'].forEach((p, k) => { map.createPane(p).style.zIndex = 410 + k * 10; });
  map.getPane('labels').style.pointerEvents = 'none';
  // On the light street map the orange-to-white glow vanishes into the pale background, so there the
  // tiles are recoloured in the browser to a yellow-red-purple heat ramp (brightness read from the green channel).
  const G = [140, 165, 195, 220, 240, 255], HOT = [[255, 214, 90, 105], [250, 160, 40, 145], [232, 89, 30, 170], [196, 30, 45, 190], [140, 10, 70, 205], [80, 0, 80, 215]];
  const LUT = new Uint8ClampedArray(256 * 4);
  for (let g = 0; g < 256; g++) {
    let k = 0; while (k < 4 && g > G[k + 1]) k++;
    const f = Math.min(1, Math.max(0, (g - G[k]) / (G[k + 1] - G[k])));
    for (let c = 0; c < 4; c++) LUT[g * 4 + c] = HOT[k][c] + (HOT[k + 1][c] - HOT[k][c]) * f;
  }
  function paint(cv) {
    const cx = cv.getContext('2d'); cx.clearRect(0, 0, 256, 256); cx.drawImage(cv._img, 0, 0);
    if (mode !== 'street') return;
    const d = cx.getImageData(0, 0, 256, 256), p = d.data;
    for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { const g = p[i + 1] * 4, a = p[i + 3] / 255; p[i] = LUT[g]; p[i + 1] = LUT[g + 1]; p[i + 2] = LUT[g + 2]; p[i + 3] = LUT[g + 3] * Math.min(1, a * 1.4); }
    cx.putImageData(d, 0, 0);
  }
  const NtlLayer = L.TileLayer.extend({
    createTile(coords, done) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 256;
      const img = new Image();
      img.onload = () => { cv._img = img; paint(cv); done(null, cv); };
      img.onerror = () => done(null, cv);
      img.src = this.getTileUrl(coords);
      return cv;
    },
    repaint() { Object.values(this._tiles).forEach(t => t.el._img && paint(t.el)); }
  });
  const ntl = y => new NtlLayer(`${base}${y}/{z}/{x}/{y}.webp`, { pane: y === 2025 ? 'y2025' : 'y2013', minZoom: 4, maxNativeZoom: 9, maxZoom: 12, bounds: B, attribution: y === 2025 ? 'Night lights: Cheng et al. 2026, doi:10.25442/hku.31321315' : '' });
  let L13 = ntl(2013).addTo(map); const L25 = ntl(2025).addTo(map);
  // Left-side year: VIIRS 2013, or a DMSP-era year (VIIRS-like reconstruction) when its tiles are listed in data-dmsp.
  const dmsp = (box.dataset.dmsp || '').split(',').filter(Boolean).map(Number);
  const tagL = box.querySelector('.cv-hero-l');
  function setLeft(y) {
    map.removeLayer(L13); L13 = ntl(y).addTo(map);
    L13.setOpacity(mode === 'dark' ? 1 : +op.value);
    tagL.textContent = y;
    document.querySelectorAll('[data-hy]').forEach(b => b.classList.toggle('on', +b.dataset.hy === y || (b.dataset.hy === 'dmsp' && y < 2012)));
    const sel = document.getElementById('cv-hl-year'); if (sel) sel.parentElement.hidden = y >= 2012;
  }
  if (dmsp.length) {
    document.querySelectorAll('.cv-hl-src').forEach(e => e.hidden = false);
    const sel = document.getElementById('cv-hl-year');
    sel.innerHTML = dmsp.map(y => `<option>${y}</option>`).join('');
    sel.addEventListener('change', () => setLeft(+sel.value));
    document.querySelectorAll('[data-hy]').forEach(b => b.addEventListener('click', () => setLeft(b.dataset.hy === 'dmsp' ? +sel.value : +b.dataset.hy)));
  }

  let lines = null;
  fetch(box.dataset.lines).then(r => r.json()).then(g => {
    lines = L.geoJSON(g, { pane: 'lines', style: () => lineStyle(), onEachFeature: (f, l) => {
      l.bindTooltip(() => `${f.properties.n}<br><small>${f.properties.p} · ${T('click to analyse', 'klik untuk menganalisis')}</small>`, { sticky: true });
      l.on('mouseover', () => l.setStyle({ weight: 2, color: '#f4a259' })).on('mouseout', () => l.setStyle(lineStyle()));
      l.on('click', () => document.dispatchEvent(new CustomEvent('cv-pick', { detail: f.properties.i })));
    } });
    if (document.getElementById('cv-hl-lines').checked) lines.addTo(map);
  });
  const lineStyle = () => ({ color: mode === 'dark' ? '#4b6478' : mode === 'sat' ? '#ffffff' : '#56606b', weight: mode === 'dark' ? 0.5 : 0.8, opacity: mode === 'sat' ? 0.55 : 0.8, fill: true, fillOpacity: 0 });

  // ---- swipe line ----
  let cut = 0.5;
  const handle = document.getElementById('cv-swipe');
  function clip() {
    const s = map.getSize(), nw = map.containerPointToLayerPoint([0, 0]), se = map.containerPointToLayerPoint(s), x = map.containerPointToLayerPoint([cut * s.x, 0]).x;
    map.getPane('y2013').style.clip = `rect(${nw.y}px, ${x}px, ${se.y}px, ${nw.x}px)`;
    map.getPane('y2025').style.clip = `rect(${nw.y}px, ${se.x}px, ${se.y}px, ${x}px)`;
    handle.style.left = (cut * 100) + '%';
  }
  map.on('move zoom resize viewreset zoomend', clip); clip();
  L.DomEvent.disableClickPropagation(handle);
  handle.addEventListener('pointerdown', e => {
    e.preventDefault(); handle.setPointerCapture(e.pointerId); map.dragging.disable();
    const mv = ev => { const r = box.getBoundingClientRect(); cut = Math.min(0.98, Math.max(0.02, (ev.clientX - r.left) / r.width)); clip(); };
    const up = () => { handle.removeEventListener('pointermove', mv); handle.removeEventListener('pointerup', up); map.dragging.enable(); };
    handle.addEventListener('pointermove', mv); handle.addEventListener('pointerup', up);
  });
  handle.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { cut = Math.min(0.98, Math.max(0.02, cut + (e.key === 'ArrowLeft' ? -0.03 : 0.03))); clip(); } });

  // ---- layer choice ----
  const op = document.getElementById('cv-hl-op');
  function setMode(m) {
    const recolor = (m === 'street') !== (mode === 'street');
    mode = m;
    if (recolor) { L13.repaint(); L25.repaint(); }
    Object.values(bases).forEach(b => b && map.removeLayer(b));
    if (bases[m]) bases[m].addTo(map);
    m === 'sat' ? labels.addTo(map) : map.removeLayer(labels);
    box.classList.toggle('is-dark', m === 'dark');
    document.querySelectorAll('[data-hl]').forEach(b => b.classList.toggle('on', b.dataset.hl === m));
    op.parentElement.hidden = m === 'dark';
    const o = m === 'dark' ? 1 : +op.value; L13.setOpacity(o); L25.setOpacity(o);
    if (lines) lines.setStyle(lineStyle());
  }
  document.querySelectorAll('[data-hl]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.hl)));
  op.addEventListener('input', () => { L13.setOpacity(+op.value); L25.setOpacity(+op.value); });
  document.getElementById('cv-hl-lines').addEventListener('change', e => { if (lines) e.target.checked ? lines.addTo(map) : map.removeLayer(lines); });
  setMode('dark');
})();
