/* Peta dunia: globe dan peta datar, data dari _data/places.yml */
(function () {
  var WORLD_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';
  var places = window.PLACES || {};
  var EDIT = /[?&]edit\b/.test(location.search);

  // Nama alternatif agar penulisan di places.yml lebih bebas
  var ALIAS = {
    'usa': 'united states of america', 'united states': 'united states of america', 'us': 'united states of america',
    'uk': 'united kingdom', 'england': 'united kingdom', 'korea': 'south korea', 'republic of korea': 'south korea',
    'czech republic': 'czechia', 'turkiye': 'turkey', 'türkiye': 'turkey', 'viet nam': 'vietnam',
    'east timor': 'timor-leste', 'holland': 'netherlands', 'uae': 'united arab emirates',
    'dr congo': 'dem. rep. congo', 'bosnia and herzegovina': 'bosnia and herz.', 'north macedonia': 'macedonia'
  };
  function key(n) { n = String(n || '').trim().toLowerCase(); return ALIAS[n] || n; }

  var status = {};                       // key(name) -> 'visited' | 'wishlist'
  var names = {};                        // key(name) -> nama asli
  (places.visited || []).forEach(function (n) { status[key(n)] = 'visited'; names[key(n)] = n; });
  (places.wishlist || []).forEach(function (n) { if (!status[key(n)]) { status[key(n)] = 'wishlist'; names[key(n)] = n; } });
  var pins = (places.pins || []).filter(function (p) { return isFinite(p.lat) && isFinite(p.lon); });

  var stage = document.getElementById('map-stage');
  var svg = d3.select('#world');
  var tip = document.getElementById('map-tip');
  var view = 'globe';
  var features = [];
  var projection, path, timer, autoSpin = true;
  var rotation = [-120, -5, 0];          // mulai dari Asia-Pasifik

  var gRoot = svg.append('g');
  var defs = svg.append('defs');
  var glow = defs.append('radialGradient').attr('id', 'ocean-globe').attr('cx', '38%').attr('cy', '32%');
  glow.append('stop').attr('offset', '0%').attr('stop-color', '#1b5e78');
  glow.append('stop').attr('offset', '60%').attr('stop-color', '#0d3550');
  glow.append('stop').attr('offset', '100%').attr('stop-color', '#061d30');
  var halo = defs.append('radialGradient').attr('id', 'halo');
  halo.append('stop').attr('offset', '70%').attr('stop-color', 'rgba(95,212,208,0.25)');
  halo.append('stop').attr('offset', '100%').attr('stop-color', 'rgba(95,212,208,0)');

  function size() {
    var w = stage.clientWidth;
    var h = Math.max(320, Math.min(w * (view === 'globe' ? 0.78 : 0.56), 640));
    return [w, h];
  }

  function setupProjection() {
    var s = size(), w = s[0], h = s[1];
    svg.attr('viewBox', '0 0 ' + w + ' ' + h).attr('width', w).attr('height', h);
    if (view === 'globe') {
      var r = Math.min(w, h) / 2 - 18;
      projection = d3.geoOrthographic().scale(r).translate([w / 2, h / 2]).rotate(rotation).clipAngle(90);
    } else {
      projection = d3.geoNaturalEarth1().fitExtent([[10, 10], [w - 10, h - 10]], { type: 'Sphere' });
    }
    path = d3.geoPath(projection).pointRadius(function (d) { return d.r || 5; });
  }

  function cls(f) {
    var st = status[key(f.properties.name)];
    return 'country' + (st ? ' ' + st : '');
  }

  function draw() {
    setupProjection();
    gRoot.selectAll('*').remove();
    var s = size();
    if (view === 'globe') {
      var r = projection.scale();
      gRoot.append('circle').attr('cx', s[0] / 2).attr('cy', s[1] / 2).attr('r', r + 16).attr('fill', 'url(#halo)');
    }
    gRoot.append('path').datum({ type: 'Sphere' }).attr('class', 'sphere')
      .attr('fill', view === 'globe' ? 'url(#ocean-globe)' : '#0b2a40').attr('d', path);
    gRoot.append('path').datum(d3.geoGraticule10()).attr('class', 'graticule').attr('d', path);
    gRoot.append('g').selectAll('path').data(features).join('path')
      .attr('class', cls).attr('d', path)
      .on('mousemove', function (e, f) { showTip(e, f.properties.name, status[key(f.properties.name)]); })
      .on('mouseleave', hideTip)
      .on('click', function (e, f) {
        if (EDIT) { cycle(f.properties.name); d3.select(this).attr('class', cls(f)); }
        else showTip(e, f.properties.name, status[key(f.properties.name)]);
      });
    var pinData = pins.map(function (p) {
      return { type: 'Point', coordinates: [+p.lon, +p.lat], r: 5, p: p };
    });
    var gp = gRoot.append('g');
    gp.selectAll('path.pin-ring').data(pinData).join('path').attr('class', function (d) { return 'pin-ring ' + (d.p.status || 'visited'); })
      .attr('d', function (d) { return path({ type: 'Point', coordinates: d.coordinates, r: 10 }); });
    gp.selectAll('path.pin').data(pinData).join('path').attr('class', function (d) { return 'pin ' + (d.p.status || 'visited'); })
      .attr('d', path)
      .on('mousemove', function (e, d) { showTip(e, d.p.name, d.p.status, d.p.note); })
      .on('mouseleave', hideTip)
      .on('click', function (e, d) { showTip(e, d.p.name, d.p.status, d.p.note); });

    if (view === 'flat') {
      svg.call(d3.zoom().scaleExtent([1, 8]).translateExtent([[0, 0], [s[0], s[1]]])
        .on('zoom', function (e) { gRoot.attr('transform', e.transform); }));
    } else {
      svg.on('.zoom', null);
      gRoot.attr('transform', null);
    }
  }

  function redrawGlobe() {
    projection.rotate(rotation);
    gRoot.selectAll('path.sphere, path.graticule, path.country').attr('d', path);
    gRoot.selectAll('path.pin').attr('d', path);
    gRoot.selectAll('path.pin-ring').attr('d', function (d) { return path({ type: 'Point', coordinates: d.coordinates, r: 10 }); });
  }

  function startSpin() {
    if (timer) timer.stop();
    timer = d3.timer(function () {
      if (view !== 'globe' || !autoSpin) return;
      rotation[0] += 0.12;
      redrawGlobe();
    });
  }

  svg.call(d3.drag()
    .filter(function () { return view === 'globe'; })
    .on('start', function () { autoSpin = false; hideTip(); })
    .on('drag', function (e) {
      var k = 70 / projection.scale();
      rotation[0] += e.dx * k * 3;
      rotation[1] = Math.max(-80, Math.min(80, rotation[1] - e.dy * k * 3));
      redrawGlobe();
    }));

  function label(st) {
    return st === 'visited' ? 'Visited' : st === 'wishlist' ? 'On the wishlist' : st === 'home' ? 'Home base' : 'Not yet';
  }
  function showTip(e, name, st, note) {
    var b = stage.getBoundingClientRect();
    tip.innerHTML = '<strong>' + name + '</strong><span class="' + (st || '') + '">' + label(st) + '</span>' + (note ? '<em>' + note + '</em>' : '');
    tip.hidden = false;
    var x = e.clientX - b.left + 14, y = e.clientY - b.top + 14;
    tip.style.left = Math.min(x, b.width - 200) + 'px';
    tip.style.top = y + 'px';
  }
  function hideTip() { tip.hidden = true; }

  function cycle(name) {
    var k = key(name), cur = status[k];
    if (!cur) status[k] = 'visited';
    else if (cur === 'visited') status[k] = 'wishlist';
    else delete status[k];
    refreshLists();
  }

  function listOf(st) {
    return Object.keys(status).filter(function (k) { return status[k] === st; })
      .map(function (k) { return names[k] || k; }).sort();
  }

  function refreshLists() {
    var v = listOf('visited'), w = listOf('wishlist');
    document.getElementById('n-visited').textContent = v.length;
    document.getElementById('n-wish').textContent = w.length;
    document.getElementById('pct').textContent = Math.round(v.length / 195 * 100) + '%';
    function fill(id, arr, empty) {
      var ul = document.getElementById(id);
      ul.innerHTML = arr.length ? arr.map(function (n) { return '<li>' + n + '</li>'; }).join('') : '<li class="empty">' + empty + '</li>';
    }
    fill('list-visited', v, 'Nothing yet.');
    fill('list-wish', w, 'Add countries in _data/places.yml.');
    if (EDIT) {
      var y = 'visited:\n' + (v.length ? v.map(function (n) { return '  - ' + n; }).join('\n') : '  []') +
              '\n\nwishlist:' + (w.length ? '\n' + w.map(function (n) { return '  - ' + n; }).join('\n') : ' []') + '\n';
      document.getElementById('yaml-out').value = y.replace('visited:\n  []', 'visited: []');
    }
  }

  document.querySelectorAll('.seg-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.seg-btn').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      view = b.dataset.view; hideTip(); draw();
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

  var resizeT;
  window.addEventListener('resize', function () { clearTimeout(resizeT); resizeT = setTimeout(draw, 150); });

  var load = window.__loadWorld || function () {
    return d3.json(WORLD_URL).then(function (topo) {
      return topojson.feature(topo, topo.objects.countries).features;
    });
  };
  load().then(function (f) {
    features = f;
    features.forEach(function (x) { names[key(x.properties.name)] = x.properties.name; });
    document.getElementById('map-loading').remove();
    draw(); refreshLists(); startSpin();
  }).catch(function () {
    document.getElementById('map-loading').textContent = 'The map could not load. Check your connection and refresh.';
    refreshLists();
  });
})();
