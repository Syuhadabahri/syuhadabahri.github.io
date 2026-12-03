/* Peta dunia: globe dan peta datar, data dari _data/places.yml
   - Zoom normal  : satu titik per negara
   - Setelah zoom : titik per kota + nama kota                       */
(function () {
  var WORLD_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';
  var CITY_ZOOM = 2.2;                   // mulai level zoom ini, titik kota tampil
  var places = window.PLACES || {};
  var EDIT = /[?&]edit\b/.test(location.search);

  var ALIAS = {
    'usa': 'united states of america', 'united states': 'united states of america', 'us': 'united states of america',
    'uk': 'united kingdom', 'england': 'united kingdom', 'korea': 'south korea', 'republic of korea': 'south korea',
    'czech republic': 'czechia', 'turkiye': 'turkey', 'türkiye': 'turkey', 'viet nam': 'vietnam',
    'east timor': 'timor-leste', 'holland': 'netherlands', 'uae': 'united arab emirates',
    'dr congo': 'dem. rep. congo', 'bosnia and herzegovina': 'bosnia and herz.', 'north macedonia': 'macedonia'
  };
  /* Teks antarmuka dalam dua bahasa */
  var TXT = {
    en: { visited: 'Visited', wishlist: 'On the wishlist', home: 'Home base', none: 'Not yet',
          place: ' place', places: ' places', zoom: ' · click to zoom in', empty: 'Nothing yet.',
          photo: ' photo', photos: ' photos', open: ' · click to open the album' },
    id: { visited: 'Sudah dikunjungi', wishlist: 'Ingin dikunjungi', home: 'Tempat tinggal', none: 'Belum',
          place: ' tempat', places: ' tempat', zoom: ' · klik untuk memperbesar', empty: 'Belum ada.',
          photo: ' foto', photos: ' foto', open: ' · klik untuk membuka album' }
  };
  // Nama negara versi Indonesia (yang tidak ada di sini tetap tampil dalam bahasa Inggris)
  var NAMA = {
    'japan': 'Jepang', 'thailand': 'Thailand', 'malaysia': 'Malaysia', 'singapore': 'Singapura', 'philippines': 'Filipina',
    'vietnam': 'Vietnam', 'cambodia': 'Kamboja', 'laos': 'Laos', 'myanmar': 'Myanmar', 'brunei': 'Brunei',
    'timor-leste': 'Timor Leste', 'papua new guinea': 'Papua Nugini', 'australia': 'Australia', 'new zealand': 'Selandia Baru',
    'china': 'Tiongkok', 'taiwan': 'Taiwan', 'south korea': 'Korea Selatan', 'north korea': 'Korea Utara', 'mongolia': 'Mongolia',
    'india': 'India', 'pakistan': 'Pakistan', 'bangladesh': 'Bangladesh', 'sri lanka': 'Sri Lanka', 'nepal': 'Nepal',
    'saudi arabia': 'Arab Saudi', 'united arab emirates': 'Uni Emirat Arab', 'qatar': 'Qatar', 'turkey': 'Turki', 'egypt': 'Mesir',
    'iran': 'Iran', 'jordan': 'Yordania', 'israel': 'Israel', 'morocco': 'Maroko', 'south africa': 'Afrika Selatan',
    'united kingdom': 'Inggris', 'france': 'Prancis', 'germany': 'Jerman', 'netherlands': 'Belanda', 'belgium': 'Belgia',
    'spain': 'Spanyol', 'portugal': 'Portugal', 'italy': 'Italia', 'switzerland': 'Swiss', 'austria': 'Austria',
    'norway': 'Norwegia', 'sweden': 'Swedia', 'finland': 'Finlandia', 'denmark': 'Denmark', 'iceland': 'Islandia',
    'greece': 'Yunani', 'poland': 'Polandia', 'czechia': 'Ceko', 'russia': 'Rusia', 'ireland': 'Irlandia',
    'united states of america': 'Amerika Serikat', 'canada': 'Kanada', 'mexico': 'Meksiko', 'brazil': 'Brasil',
    'argentina': 'Argentina', 'chile': 'Chili', 'peru': 'Peru', 'bolivia': 'Bolivia', 'colombia': 'Kolombia'
  };
  function cname(n) { return lang() === 'id' ? (NAMA[key(n)] || n) : n; }

  function lang() { return document.documentElement.getAttribute('data-lang') === 'id' ? 'id' : 'en'; }
  function T(x) { return TXT[lang()][x]; }

  function key(n) { n = String(n || '').trim().toLowerCase(); return ALIAS[n] || n; }

  var status = {}, names = {};
  (places.visited || []).forEach(function (n) { status[key(n)] = 'visited'; names[key(n)] = n; });
  (places.wishlist || []).forEach(function (n) { if (!status[key(n)]) { status[key(n)] = 'wishlist'; names[key(n)] = n; } });
  var pins = (places.pins || []).filter(function (p) { return p && isFinite(p.lat) && isFinite(p.lon); })
    .map(function (p) { return { name: p.name, lat: +p.lat, lon: +p.lon, status: p.status || 'visited', note: p.note || '', note_id: p.note_id || '', country: p.country }; });
  var groups = [];

  /* Album foto: folder assets/photos/<nama-kota>/ */
  var albumCount = {};
  (window.ALBUM_FILES || []).forEach(function (a) { albumCount[a] = (albumCount[a] || 0) + 1; });
  function slug(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  pins.forEach(function (p, i) {
    var raw = (places.pins || []).filter(function (q) { return q && isFinite(q.lat) && isFinite(q.lon); })[i] || {};
    p.album = raw.album ? slug(raw.album) : slug(p.name);
    p.photos = albumCount[p.album] || 0;
  });
  function cityNote(d) {
    var n = noteOf(d);
    if (d.photos) n = (n ? n + '<br>' : '') + '📷 ' + d.photos + (d.photos > 1 ? T('photos') : T('photo')) + T('open');
    return n;
  }
  function openAlbum(d) { location.href = (window.PHOTO_URL || '/photography/') + '#' + d.album; }                       // titik negara (gabungan kota)

  var stage = document.getElementById('map-stage');
  var svg = d3.select('#world');
  var tip = document.getElementById('map-tip');
  var hint = document.getElementById('zoom-hint');
  var view = 'globe';
  var features = [];
  var projection, path, baseScale = 1, timer, autoSpin = true;
  var rotation = [-120, -5, 0];
  var k = 1;                             // level zoom saat ini
  var lastT = d3.zoomIdentity;

  var gRoot = svg.append('g');
  var defs = svg.append('defs');
  var glow = defs.append('radialGradient').attr('id', 'ocean-globe').attr('cx', '38%').attr('cy', '32%');
  glow.append('stop').attr('offset', '0%').attr('stop-color', '#1b5e78');
  glow.append('stop').attr('offset', '60%').attr('stop-color', '#0d3550');
  glow.append('stop').attr('offset', '100%').attr('stop-color', '#061d30');
  var halo = defs.append('radialGradient').attr('id', 'halo');
  halo.append('stop').attr('offset', '70%').attr('stop-color', 'rgba(95,212,208,0.25)');
  halo.append('stop').attr('offset', '100%').attr('stop-color', 'rgba(95,212,208,0)');

  /* ---------- Kelompokkan kota per negara ---------- */
  function rank(st) { return st === 'home' ? 3 : st === 'visited' ? 2 : 1; }
  function countryAt(lon, lat) {
    function hit(x, y) {
      for (var i = 0; i < features.length; i++) {
        if (d3.geoContains(features[i], [x, y])) return features[i].properties.name;
      }
      return null;
    }
    var c = hit(lon, lat);
    // kota di pulau kecil (mis. Penang, Miyajima) bisa jatuh di luar garis pantai peta: cari di sekitarnya
    for (var r = 0.25; !c && r <= 0.75; r += 0.25) {
      for (var a = 0; a < 360 && !c; a += 45) {
        c = hit(lon + r * Math.cos(a * Math.PI / 180), lat + r * Math.sin(a * Math.PI / 180));
      }
    }
    return c;
  }
  function buildGroups() {
    var byCountry = {};
    pins.forEach(function (p) {
      var c = p.country;
      if (!c) c = countryAt(p.lon, p.lat);
      c = c || p.name;                   // negara kecil (mis. Singapore) jadi kelompok sendiri
      p.countryName = c;
      (byCountry[c] = byCountry[c] || []).push(p);
    });
    groups = Object.keys(byCountry).map(function (c) {
      var list = byCountry[c];
      // titik negara = kota berstatus "home" pertama, kalau tidak ada: kota pertama
      var rep = list.filter(function (p) { return p.status === 'home'; })[0] || list[0];
      var st = list.reduce(function (a, p) { return rank(p.status) > rank(a) ? p.status : a; }, 'wishlist');
      return { country: c, lat: rep.lat, lon: rep.lon, status: st, cities: list };
    });
  }

  /* ---------- Proyeksi ---------- */
  function size() {
    var w = stage.clientWidth;
    var h = Math.max(320, Math.min(w * (view === 'globe' ? 0.78 : 0.56), 640));
    return [w, h];
  }
  function setupProjection() {
    var s = size(), w = s[0], h = s[1];
    svg.attr('viewBox', '0 0 ' + w + ' ' + h).attr('width', w).attr('height', h);
    if (view === 'globe') {
      baseScale = Math.min(w, h) / 2 - 18;
      projection = d3.geoOrthographic().scale(baseScale * k).translate([w / 2, h / 2]).rotate(rotation).clipAngle(90);
    } else {
      projection = d3.geoNaturalEarth1().fitExtent([[10, 10], [w - 10, h - 10]], { type: 'Sphere' });
    }
    path = d3.geoPath(projection);
  }

  /* ---------- Titik: ukuran tetap kecil di layar ---------- */
  var R_COUNTRY = 4.5, R_RING = 8, R_CITY = 3.2;
  function px(r) { return view === 'flat' ? r / k : r; }     // peta datar ikut di-scale, jadi dibagi k
  function visible(lon, lat) {
    if (view !== 'globe') return true;
    var r = projection.rotate();
    return d3.geoDistance([lon, lat], [-r[0], -r[1]]) < Math.PI / 2 - 0.02;
  }
  function pointPath(lon, lat, r) {
    if (!visible(lon, lat)) return null;
    var p = projection([lon, lat]);
    if (!p) return null;
    r = px(r);
    return 'M' + (p[0] - r) + ',' + p[1] + 'a' + r + ',' + r + ' 0 1,0 ' + (2 * r) + ',0a' + r + ',' + r + ' 0 1,0 ' + (-2 * r) + ',0Z';
  }

  function cls(f) {
    var st = status[key(f.properties.name)];
    return 'country' + (st ? ' ' + st : '');
  }

  /* ---------- Gambar ---------- */
  var gCountries, gGroups, gCities;
  function draw() {
    setupProjection();
    gRoot.selectAll('*').remove();
    gRoot.attr('transform', view === 'flat' ? lastT : null);
    var s = size();
    if (view === 'globe') {
      gRoot.append('circle').attr('class', 'halo').attr('cx', s[0] / 2).attr('cy', s[1] / 2).attr('r', projection.scale() + 16).attr('fill', 'url(#halo)');
    }
    gRoot.append('path').datum({ type: 'Sphere' }).attr('class', 'sphere')
      .attr('fill', view === 'globe' ? 'url(#ocean-globe)' : '#0b2a40').attr('d', path);
    gRoot.append('path').datum(d3.geoGraticule10()).attr('class', 'graticule').attr('d', path);

    gCountries = gRoot.append('g');
    gCountries.selectAll('path').data(features).join('path')
      .attr('class', cls).attr('d', path)
      .on('mousemove', function (e, f) { showTip(e, cname(f.properties.name), status[key(f.properties.name)]); })
      .on('mouseleave', hideTip)
      .on('click', function (e, f) {
        if (EDIT) { cycle(f.properties.name); d3.select(this).attr('class', cls(f)); }
        else showTip(e, cname(f.properties.name), status[key(f.properties.name)]);
      });

    // titik negara
    gGroups = gRoot.append('g').attr('class', 'groups');
    var gg = gGroups.selectAll('g').data(groups).join('g').attr('class', function (d) { return 'grp ' + d.status; });
    gg.append('path').attr('class', 'pin-ring');
    gg.append('path').attr('class', 'pin')
      .on('mousemove', function (e, d) {
        showTip(e, cname(d.country), d.status, d.cities.length + (d.cities.length > 1 ? T('places') : T('place')) + T('zoom'));
      })
      .on('mouseleave', hideTip)
      .on('click', function (e, d) { e.stopPropagation(); hideTip(); flyTo(d); });

    // titik kota + nama
    gCities = gRoot.append('g').attr('class', 'cities');
    var gc = gCities.selectAll('g').data(pins).join('g').attr('class', function (d) { return 'city ' + d.status; });
    gc.attr('class', function (d) { return 'city ' + d.status + (d.photos ? ' has-album' : ''); });
    gc.append('path').attr('class', 'pin-ring album-ring');
    gc.append('path').attr('class', 'pin')
      .on('mousemove', function (e, d) { showTip(e, d.name, d.status, cityNote(d)); })
      .on('mouseleave', hideTip)
      .on('click', function (e, d) {
        e.stopPropagation();
        if (d.photos) openAlbum(d); else showTip(e, d.name, d.status, cityNote(d));
      });
    gc.append('text').attr('class', 'city-label').text(function (d) { return d.name; });

    updatePoints();
  }

  function updatePoints() {
    var showCities = k >= CITY_ZOOM;
    gGroups.style('display', showCities ? 'none' : null);
    gCities.style('display', showCities ? null : 'none');
    hint.classList.toggle('hidden', showCities || !pins.length);
    if (!showCities) {
      gGroups.selectAll('path.pin').attr('d', function (d) { return pointPath(d.lon, d.lat, R_COUNTRY); });
      gGroups.selectAll('path.pin-ring').attr('d', function (d) { return pointPath(d.lon, d.lat, R_RING); });
    } else {
      gCities.selectAll('path.pin').attr('d', function (d) { return pointPath(d.lon, d.lat, R_CITY); });
      gCities.selectAll('path.album-ring').attr('d', function (d) { return d.photos ? pointPath(d.lon, d.lat, R_CITY + 3.5) : null; });
      gCities.selectAll('text.city-label')
        .style('display', function (d) { return visible(d.lon, d.lat) ? null : 'none'; })
        .attr('font-size', px(11))
        .attr('stroke-width', px(3))
        .attr('x', function (d) { var p = projection([d.lon, d.lat]); return p ? p[0] + px(6) : -999; })
        .attr('y', function (d) { var p = projection([d.lon, d.lat]); return p ? p[1] + px(4) : -999; });
      hideOverlaps();
    }
  }

  // nama kota yang bertumpuk disembunyikan; zoom lebih dekat untuk melihatnya
  function hideOverlaps() {
    var shown = [];
    gCities.selectAll('text.city-label').each(function () {
      if (this.style.display === 'none') return;
      var b = this.getBBox();
      var clash = shown.some(function (o) {
        return b.x < o.x + o.width && b.x + b.width > o.x && b.y < o.y + o.height && b.y + b.height > o.y;
      });
      if (clash) this.style.display = 'none'; else shown.push(b);
    });
  }

  function redrawGlobe() {
    projection.rotate(rotation).scale(baseScale * k);
    gRoot.select('circle.halo').attr('r', projection.scale() + 16);
    gRoot.selectAll('path.sphere, path.graticule').attr('d', path);
    gCountries.selectAll('path').attr('d', path);
    updatePoints();
  }

  function startSpin() {
    if (timer) timer.stop();
    timer = d3.timer(function () {
      if (view !== 'globe' || !autoSpin || k > 1.01) return;
      rotation[0] += 0.12;
      redrawGlobe();
    });
  }

  /* ---------- Zoom & putar ---------- */
  var zoom = d3.zoom().scaleExtent([1, 12])
    .on('start', function (e) { if (e.sourceEvent) { autoSpin = false; hideTip(); } })
    .on('zoom', function (e) {
      var t = e.transform, src = e.sourceEvent;
      k = t.k;
      if (view === 'flat') {
        lastT = t;
        gRoot.attr('transform', t);
        updatePoints();
      } else {
        var pinch = src && src.touches && src.touches.length > 1;
        if (src && src.type !== 'wheel' && !pinch) {
          var f = 70 / (baseScale * k);
          rotation[0] += (t.x - lastT.x) * f * 3;
          rotation[1] = Math.max(-85, Math.min(85, rotation[1] - (t.y - lastT.y) * f * 3));
        }
        lastT = t;
        redrawGlobe();
      }
    });
  svg.call(zoom).on('dblclick.zoom', null);

  function setZoomBounds() {
    var s = size();
    if (view === 'flat') zoom.translateExtent([[0, 0], [s[0], s[1]]]);
    else zoom.translateExtent([[-Infinity, -Infinity], [Infinity, Infinity]]);
  }

  function flyTo(d) {
    var target = Math.max(4, CITY_ZOOM + 1);
    autoSpin = false;
    if (view === 'flat') {
      var s = size(), p = projection([d.lon, d.lat]);
      var t = d3.zoomIdentity.translate(s[0] / 2 - target * p[0], s[1] / 2 - target * p[1]).scale(target);
      svg.transition().duration(900).call(zoom.transform, t);
    } else {
      var r0 = rotation.slice(), r1 = [-d.lon, -d.lat, 0], k0 = k;
      d3.transition().duration(1000).tween('fly', function () {
        var ir = d3.interpolate(r0, r1), ik = d3.interpolate(k0, target);
        return function (t) { rotation = ir(t); k = ik(t); redrawGlobe(); };
      }).on('end', function () { svg.call(zoom.transform, d3.zoomIdentity.scale(target)); });
    }
  }

  function zoomBy(f) { autoSpin = false; svg.transition().duration(350).call(zoom.scaleBy, f); }
  document.getElementById('zoom-in').addEventListener('click', function () { zoomBy(2); });
  document.getElementById('zoom-out').addEventListener('click', function () { zoomBy(0.5); });
  document.getElementById('zoom-reset').addEventListener('click', function () {
    hideTip();
    svg.transition().duration(600).call(zoom.transform, d3.zoomIdentity);
  });

  /* ---------- Tooltip ---------- */
  function label(st) { return T(st === 'visited' || st === 'wishlist' || st === 'home' ? st : 'none'); }
  function noteOf(d) { return lang() === 'id' && d.note_id ? d.note_id : d.note; }
  function showTip(e, name, st, note) {
    var b = stage.getBoundingClientRect();
    tip.innerHTML = '<strong>' + name + '</strong><span class="' + (st || '') + '">' + label(st) + '</span>' + (note ? '<em>' + note + '</em>' : '');
    tip.hidden = false;
    var x = e.clientX - b.left + 14, y = e.clientY - b.top + 14;
    tip.style.left = Math.max(4, Math.min(x, b.width - 210)) + 'px';
    tip.style.top = y + 'px';
  }
  function hideTip() { tip.hidden = true; }

  /* ---------- Daftar & mode edit ---------- */
  function cycle(name) {
    var kk = key(name), cur = status[kk];
    names[kk] = name;
    if (!cur) status[kk] = 'visited';
    else if (cur === 'visited') status[kk] = 'wishlist';
    else delete status[kk];
    refreshLists();
  }
  function listOf(st) {
    return Object.keys(status).filter(function (x) { return status[x] === st; })
      .map(function (x) { return names[x] || x; }).sort();
  }
  function refreshLists() {
    var v = listOf('visited'), w = listOf('wishlist');
    document.getElementById('n-visited').textContent = v.length;
    document.getElementById('n-wish').textContent = w.length;
    document.getElementById('pct').textContent = Math.round(v.length / 195 * 100) + '%';
    function fill(id, arr, empty) {
      var ul = document.getElementById(id);
      ul.innerHTML = arr.length ? arr.map(function (n) { return '<li>' + cname(n) + '</li>'; }).join('') : '<li class="empty">' + empty + '</li>';
    }
    fill('list-visited', v, T('empty'));
    fill('list-wish', w, T('empty'));
    if (EDIT) {
      document.getElementById('yaml-out').value =
        'visited:' + (v.length ? '\n' + v.map(function (n) { return '  - ' + n; }).join('\n') : ' []') +
        '\n\nwishlist:' + (w.length ? '\n' + w.map(function (n) { return '  - ' + n; }).join('\n') : ' []') + '\n';
    }
  }

  document.querySelectorAll('.seg-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.seg-btn').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      view = b.dataset.view; hideTip();
      k = 1; lastT = d3.zoomIdentity;
      svg.property('__zoom', d3.zoomIdentity);
      setZoomBounds(); draw();
    });
  });

  if (EDIT) {
    document.getElementById('edit-panel').hidden = false;
    document.getElementById('copy-yaml').addEventListener('click', function () {
      var t = document.getElementById('yaml-out'); t.select();
      (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).catch(function () { document.execCommand('copy'); });
      this.textContent = 'Copied ✓';
    });
  }

  document.addEventListener('langchange', function () { hideTip(); refreshLists(); });

  var resizeT;
  window.addEventListener('resize', function () { clearTimeout(resizeT); resizeT = setTimeout(function () { setZoomBounds(); draw(); }, 150); });

  var load = window.__loadWorld || function () {
    return d3.json(WORLD_URL).then(function (topo) { return topojson.feature(topo, topo.objects.countries).features; });
  };
  load().then(function (f) {
    features = f;
    features.forEach(function (x) { if (!names[key(x.properties.name)]) names[key(x.properties.name)] = x.properties.name; });
    buildGroups();
    document.getElementById('map-loading').remove();
    setZoomBounds(); draw(); refreshLists(); startSpin();
  }).catch(function (err) {
    if (window.console) console.error(err);
    document.getElementById('map-loading').textContent = 'The map could not load. Check your connection and refresh.';
    refreshLists();
  });
})();
