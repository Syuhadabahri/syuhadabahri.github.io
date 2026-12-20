/* Peta dunia: globe dan peta datar, data dari _data/places.yml
   - Zoom normal  : satu titik per negara
   - Setelah zoom : titik per kota + nama kota                       */
(function () {
  var WORLD_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json';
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
    en: { visited: 'Visited', wishlist: 'Planned next', home: 'Home base', none: 'Not yet',
          place: ' place', places: ' places', zoom: ' · click to zoom in', empty: 'Nothing yet.',
          photo: ' photo', photos: ' photos', open: ' · click to open the album',
          anon: 'A visitor', from: 'from', vpSaved: 'Thank you! Your flag is on the map.', vpErr: 'Could not save. Please try again in a minute.',
          vpLimit: 'You have already placed 3 flags from this browser.', vpPick: 'Choose your country', vpOff: 'Click on land or sea inside the globe.', vpCount: ' countries' },
    id: { visited: 'Sudah dikunjungi', wishlist: 'Rencana dekat', home: 'Tempat tinggal', none: 'Belum',
          place: ' tempat', places: ' tempat', zoom: ' · klik untuk memperbesar', empty: 'Belum ada.',
          photo: ' foto', photos: ' foto', open: ' · klik untuk membuka album',
          anon: 'Seorang pengunjung', from: 'dari', vpSaved: 'Terima kasih! Benderamu sudah ada di peta.', vpErr: 'Gagal menyimpan. Coba lagi semenit lagi.',
          vpLimit: 'Kamu sudah memasang 3 bendera dari browser ini.', vpPick: 'Pilih negaramu', vpOff: 'Klik di dalam lingkaran globe.', vpCount: ' negara' }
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

  /* ---------- Penanda pengunjung (Supabase) ---------- */
  var VP = window.VISITOR_PINS || {}, VP_ON = !!(VP.url && VP.key);
  var VP_CODES = ('AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ ' +
    'DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP ' +
    'KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ ' +
    'OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ ' +
    'UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW').split(' ');
  var vpins = [], pinMode = false, draft = null, gVis, gDraft, worldReady = false;
  var dn = {};
  function ccName(c) {
    var l = lang();
    try { dn[l] = dn[l] || new Intl.DisplayNames([l], { type: 'region' }); return dn[l].of(c) || c; } catch (e) { return c; }
  }
  function flagUrl(c) { return 'https://cdn.jsdelivr.net/npm/flag-icons@7.2.3/flags/4x3/' + String(c).toLowerCase() + '.svg'; }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function vpHeaders(extra) { var h = { apikey: VP.key }; if (/^eyJ/.test(VP.key)) h.Authorization = 'Bearer ' + VP.key; for (var x in extra) h[x] = extra[x]; return h; }
  function vpLoad() {
    return fetch(VP.url.replace(/\/$/, '') + '/rest/v1/visitor_pins?select=id,created_at,name,country,lat,lon&order=created_at.desc&limit=3000', { headers: vpHeaders({}) })
      .then(function (r) { if (!r.ok) throw new Error('load ' + r.status); return r.json(); })
      .then(function (rows) { vpins = rows.filter(function (r) { return /^[A-Z]{2}$/.test(r.country) && VP_CODES.indexOf(r.country) >= 0 && isFinite(r.lat) && isFinite(r.lon); }).map(function (r) { return { id: r.id, name: r.name, country: r.country, lat: +r.lat, lon: +r.lon, at: r.created_at }; }); });
  }
  function vpSave(row) {
    return fetch(VP.url.replace(/\/$/, '') + '/rest/v1/visitor_pins', { method: 'POST', headers: vpHeaders({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }), body: JSON.stringify(row) })
      .then(function (r) { if (!r.ok) return r.text().then(function (t) { throw new Error(t || ('save ' + r.status)); }); });
  }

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

    // bendera pengunjung
    gVis = gRoot.append('g').attr('class', 'visitors');
    var gv = gVis.selectAll('g').data(vpins).join('g').attr('class', 'vpin');
    gv.append('line').attr('class', 'vpin-pole');
    gv.append('circle').attr('class', 'vpin-base');
    gv.append('rect').attr('class', 'vpin-frame');
    gv.append('image').attr('href', function (d) { return flagUrl(d.country); }).attr('preserveAspectRatio', 'none')
      .on('mousemove', function (e, d) { showTip(e, esc(d.name || T('anon')), 'vp', T('from') + ' ' + esc(ccName(d.country)) + (d.at ? ' · ' + new Date(d.at).toLocaleDateString(lang() === 'id' ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '')); })
      .on('mouseleave', hideTip)
      .on('click', function (e, d) { e.stopPropagation(); showTip(e, esc(d.name || T('anon')), 'vp', T('from') + ' ' + esc(ccName(d.country))); });
    gDraft = gRoot.append('g').attr('class', 'vp-draft');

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
    placeFlags();
  }
  function flagBox(sel, d, w) {
    var p = visible(d.lon, d.lat) ? projection([d.lon, d.lat]) : null;
    if (!p) { sel.style('display', 'none'); return; }
    var W = px(w), H = W * 0.72, pole = W * 1.25, x = p[0] + px(0.7), y = p[1] - pole;
    sel.style('display', null);
    sel.select('line').attr('x1', p[0]).attr('y1', p[1]).attr('x2', p[0]).attr('y2', y - px(1.5)).attr('stroke-width', px(1.3));
    sel.select('circle').attr('cx', p[0]).attr('cy', p[1]).attr('r', px(1.9));
    sel.select('rect').attr('x', x).attr('y', y).attr('width', W).attr('height', H).attr('stroke-width', px(0.6));
    sel.select('image').attr('x', x).attr('y', y).attr('width', W).attr('height', H);
  }
  function placeFlags() {
    if (gVis) gVis.selectAll('g.vpin').each(function (d) { flagBox(d3.select(this), d, k >= CITY_ZOOM ? 20 : 16); });
    if (gDraft) {
      gDraft.selectAll('*').remove();
      if (draft) {
        var g = gDraft.append('g').attr('class', 'vpin draft');
        g.append('line').attr('class', 'vpin-pole');
        g.append('circle').attr('class', 'vpin-base');
        g.append('rect').attr('class', 'vpin-frame');
        if (draft.country) g.append('image').attr('href', flagUrl(draft.country)).attr('preserveAspectRatio', 'none');
        flagBox(g, draft, 22);
      }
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
  function label(st) { return st === 'vp' ? '' : T(st === 'visited' || st === 'wishlist' || st === 'home' ? st : 'none'); }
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

  document.addEventListener('langchange', function () { hideTip(); refreshLists(); vpRefresh(); });

  /* ---------- Alur menandai ---------- */
  var vpForm = document.getElementById('vp-form'), vpHint = document.getElementById('vp-hint'), vpSel = document.getElementById('vp-country');
  function mine() { try { return +(localStorage.getItem('vp-count') || 0); } catch (e) { return 0; } }
  function fillCountries() {
    var cur = vpSel.value || (draft && draft.country) || ((navigator.language || '').split('-')[1] || '').toUpperCase();
    var list = VP_CODES.map(function (c) { return [c, ccName(c)]; }).sort(function (a, b) { return a[1].localeCompare(b[1]); });
    vpSel.innerHTML = '<option value="">' + T('vpPick') + '</option>' + list.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === cur ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('');
  }
  function setMode(on) {
    pinMode = on; stage.classList.toggle('vp-picking', on);
    vpHint.hidden = !on; if (on) { autoSpin = false; vpForm.hidden = true; }
  }
  function closeForm() { draft = null; vpForm.hidden = true; setMode(false); placeFlags(); }
  function pointToLonLat(e) {
    var pt = d3.pointer(e, svg.node());
    if (view === 'flat') pt = lastT.invert(pt);
    var ll = projection.invert(pt);
    if (!ll || !isFinite(ll[0]) || !isFinite(ll[1])) return null;
    if (view === 'globe') { var r = projection.rotate(); if (d3.geoDistance(ll, [-r[0], -r[1]]) > Math.PI / 2) return null; }
    return ll;
  }
  function round1(x) { return Math.round(x * 10) / 10; }
  if (VP_ON) {
    document.getElementById('vp-start').hidden = false;
    document.querySelectorAll('.vp-leg, .vp-stat').forEach(function (x) { x.hidden = false; });
    document.getElementById('vp-start').addEventListener('click', function () {
      if (mine() >= 3) { setMode(false); vpForm.hidden = false; vpMsg(T('vpLimit')); return; }
      setMode(!pinMode); if (!pinMode) closeForm();
    });
    ['vp-cancel1', 'vp-cancel2'].forEach(function (id) { document.getElementById(id).addEventListener('click', closeForm); });
    svg.node().addEventListener('click', function (e) {
      if (!pinMode) return;
      e.stopPropagation(); e.preventDefault();
      var ll = pointToLonLat(e);
      if (!ll) { vpHint.querySelector('span.l-' + lang()).textContent = T('vpOff'); return; }
      draft = { lon: round1(ll[0]), lat: round1(ll[1]), country: vpSel.value || null };
      setMode(false); fillCountries(); draft.country = vpSel.value || null;
      document.getElementById('vp-where').textContent = '(' + Math.abs(draft.lat).toFixed(1) + '°' + (draft.lat >= 0 ? 'N' : 'S') + ', ' + Math.abs(draft.lon).toFixed(1) + '°' + (draft.lon >= 0 ? 'E' : 'W') + ')';
      vpMsg(''); vpForm.hidden = false; placeFlags();
      document.getElementById('vp-name').focus({ preventScroll: true });
    }, true);
    vpSel.addEventListener('change', function () { if (draft) { draft.country = vpSel.value || null; placeFlags(); } });
    vpForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!draft || !vpSel.value) { vpMsg(T('vpPick')); return; }
      var nm = document.getElementById('vp-name').value.replace(/\s+/g, ' ').trim().slice(0, 40);
      var row = { name: nm || null, country: vpSel.value, lat: draft.lat, lon: draft.lon };
      var btn = document.getElementById('vp-save'); btn.disabled = true;
      vpSave(row).then(function () {
        try { localStorage.setItem('vp-count', String(mine() + 1)); } catch (x) { }
        vpins.unshift({ name: row.name, country: row.country, lat: row.lat, lon: row.lon, at: new Date().toISOString() });
        draft = null; vpMsg(T('vpSaved')); setTimeout(function () { vpForm.hidden = true; }, 2200);
        document.getElementById('vp-name').value = '';
        draw(); vpRefresh();
      }).catch(function (err) { if (window.console) console.error(err); vpMsg(/too many|full/i.test(err.message) ? err.message : T('vpErr')); })
        .then(function () { btn.disabled = false; });
    });
    vpLoad().then(function () { if (worldReady) draw(); vpRefresh(); }).catch(function (err) { if (window.console) console.error(err); });
  }
  function vpMsg(t) { document.getElementById('vp-msg').textContent = t; }
  function vpRefresh() {
    if (!VP_ON) return;
    var by = {};
    vpins.forEach(function (p) { by[p.country] = (by[p.country] || 0) + 1; });
    var cs = Object.keys(by).sort(function (a, b) { return by[b] - by[a] || ccName(a).localeCompare(ccName(b)); });
    document.getElementById('n-vp').textContent = vpins.length;
    var box = document.getElementById('vp-list'); box.hidden = !vpins.length;
    document.getElementById('vp-chips').innerHTML = cs.map(function (c) { return '<li><img src="' + flagUrl(c) + '" alt="" width="16" height="12" loading="lazy"> ' + esc(ccName(c)) + ' · ' + by[c] + '</li>'; }).join('');
    if (!vpForm.hidden) fillCountries();
  }

  var resizeT;
  window.addEventListener('resize', function () { clearTimeout(resizeT); resizeT = setTimeout(function () { setZoomBounds(); draw(); }, 150); });

  var load = window.__loadWorld || function () {
    return d3.json(WORLD_URL).then(function (topo) { return topojson.feature(topo, topo.objects.countries).features; });
  };
  load().then(function (f) {
    features = f;
    features.forEach(function (x) { if (!names[key(x.properties.name)]) names[key(x.properties.name)] = x.properties.name; });
    buildGroups(); worldReady = true;
    document.getElementById('map-loading').remove();
    setZoomBounds(); draw(); refreshLists(); startSpin();
  }).catch(function (err) {
    if (window.console) console.error(err);
    document.getElementById('map-loading').textContent = 'The map could not load. Check your connection and refresh.';
    refreshLists();
  });
})();
