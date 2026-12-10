/* Peta interaktif 25 KEK (Leaflet). Data dari window.KEK_DATA (_data/kek.yml). */
(function () {
  var el = document.getElementById('kek-map');
  if (!el || !window.L || !window.KEK_DATA) return;

  var lang = function () { return document.documentElement.getAttribute('data-lang') === 'id' ? 'id' : 'en'; };
  var T = {
    en: { ind: 'Industry', jasa: 'Services / tourism', inv: 'Cumulative investment (Dec 2025)', noinv: 'Investment figure not reported separately', map: 'Map', sat: 'Satellite' },
    id: { ind: 'Industri', jasa: 'Jasa / pariwisata', inv: 'Investasi kumulatif (Des 2025)', noinv: 'Angka investasi tidak dilaporkan terpisah', map: 'Peta', sat: 'Satelit' }
  };

  var bounds = L.latLngBounds([-11.5, 94.5], [6.5, 141.5]);
  var map = L.map(el, {
    zoomSnap: 0.5, minZoom: 4, maxZoom: 18,
    maxBounds: bounds.pad(0.25), maxBoundsViscosity: 0.8,
    scrollWheelZoom: false, attributionControl: true
  });
  map.fitBounds(bounds);
  // aktifkan scroll-zoom setelah peta diklik, supaya halaman tetap bisa di-scroll
  map.on('focus click', function () { map.scrollWheelZoom.enable(); });
  map.on('blur mouseout', function () { map.scrollWheelZoom.disable(); });

  var darkBase = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
    maxNativeZoom: 16, maxZoom: 18, attribution: 'Tiles &copy; Esri, HERE, Garmin, &copy; OpenStreetMap contributors'
  });
  var darkRef = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 16, maxZoom: 18 });
  var dark = L.layerGroup([darkBase, darkRef]).addTo(map);
  var sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxNativeZoom: 18, maxZoom: 18, attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics'
  });

  var layers = {};
  var ctl = null;
  function addControl() {
    if (ctl) map.removeControl(ctl);
    var t = T[lang()], o = {};
    o[t.map] = dark; o[t.sat] = sat;
    ctl = L.control.layers(o, null, { position: 'topright' }).addTo(map);
  }
  addControl();

  var markers = [];
  function popup(d) {
    var t = T[lang()];
    return '<strong>KEK ' + d.name + '</strong><br>' +
      '<span class="kp-place">' + d.place + '</span><br>' +
      '<span class="kp-tag kp-' + d.sector + '">' + t[d.sector] + '</span>' +
      (d.inv ? '<br>' + t.inv + ': <b>' + d.inv + '</b>' : '<br><span class="kp-muted">' + t.noinv + '</span>');
  }

  window.KEK_DATA.forEach(function (d) {
    var hi = !!d.highlight;
    var color = hi ? '#5fd4d0' : (d.sector === 'industri' ? '#f4a259' : '#b892ff');
    var m = L.circleMarker([d.lat, d.lon], {
      radius: hi ? 9 : 6.5, color: '#ffffff', weight: hi ? 2.5 : 1.5,
      fillColor: color, fillOpacity: 0.95
    }).addTo(map);
    m.bindTooltip('KEK ' + d.name, { direction: 'top', offset: [0, -6] });
    m.bindPopup(function () { return popup(d); });
    if (hi) m.bindTooltip('KEK ' + d.name, { permanent: true, direction: 'right', offset: [10, 0], className: 'kek-label-hi' });
    markers.push(m);
  });

  // klik titik: perbesar ke lokasinya
  markers.forEach(function (m) {
    m.on('click', function () {
      if (map.getZoom() < 9) map.flyTo(m.getLatLng(), 11, { duration: 1.2 });
    });
  });

  // tombol kembali ke seluruh Indonesia
  var Home = L.Control.extend({
    options: { position: 'topleft' },
    onAdd: function () {
      var b = L.DomUtil.create('button', 'kek-home');
      b.type = 'button'; b.innerHTML = '⌂'; b.title = 'Indonesia';
      L.DomEvent.on(b, 'click', function (e) { L.DomEvent.stop(e); map.closePopup(); map.flyToBounds(bounds, { duration: 1 }); });
      return b;
    }
  });
  map.addControl(new Home());

  document.addEventListener('langchange', addControl);
})();
