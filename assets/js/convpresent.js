/* Presentation mode for the convergence web app: full screen, larger text, site chrome hidden,
   and the page walked through as slides (opening map, headline numbers, steps 1-5, conclusion).
   Next: arrow right, Page Down, space (also what most presentation clickers send). Back: arrow left, Page Up. Exit: Esc. */
(function () {
  const btn = document.getElementById('cv-present');
  if (!btn) return;
  const T = (en, id) => document.documentElement.getAttribute('data-lang') === 'id' ? id : en;
  const slides = [
    { el: () => document.querySelector('.cv-hero'), en: 'Night lights 2013 vs 2025', id: 'Cahaya malam 2013 vs 2025' },
    { el: () => document.querySelector('.cv-scope'), en: 'Headline numbers', id: 'Angka utama' },
    { tab: 'map', en: '1 · Where did light grow?', id: '1 · Di mana cahaya tumbuh?' },
    { tab: 'beta', en: '2 · Do dim districts grow faster?', id: '2 · Apakah yang redup tumbuh lebih cepat?' },
    { tab: 'gap', en: '3 · Is the gap narrowing?', id: '3 · Apakah kesenjangan menyempit?' },
    { tab: 'ind', en: '4 · Is industry involved?', id: '4 · Apakah industri berperan?' },
    { tab: 'who', en: '5 · Who leads?', id: '5 · Siapa yang memimpin?' },
    { tab: 'story', en: 'Conclusion', id: 'Kesimpulan' }
  ];
  let k = 0, on = false;
  const bar = document.createElement('div');
  bar.className = 'cv-pbar'; bar.hidden = true;
  bar.innerHTML = '<button type="button" data-p="-1" aria-label="Previous">‹</button><span class="cv-pbar-t"></span><button type="button" data-p="1" aria-label="Next">›</button><button type="button" class="cv-pbar-x" data-p="x"></button>';
  document.body.appendChild(bar);
  const label = () => {
    const vis = slides.filter(shown), num = vis.indexOf(slides[k]) + 1;
    let ttl = T(slides[k].en, slides[k].id);
    if (slides[k].tab === 'who' && !shown(slides[5])) ttl = ttl.replace(/^5/, '4');
    bar.querySelector('.cv-pbar-t').textContent = `${num}/${vis.length} · ${ttl}`;
    bar.querySelector('.cv-pbar-x').textContent = T('Exit (Esc)', 'Keluar (Esc)');
  };
  const shown = s => !s.tab || !!document.querySelector(`.cv-tabs [data-tab="${s.tab}"]`).offsetParent;
  function go(n) {
    const dir = n < k ? -1 : 1;
    n = Math.max(0, Math.min(slides.length - 1, n));
    while (!shown(slides[n]) && n + dir >= 0 && n + dir < slides.length) n += dir;
    k = n;
    const s = slides[k];
    let target;
    if (s.tab) { const b = document.querySelector(`.cv-tabs [data-tab="${s.tab}"]`); b.click(); target = document.querySelector(`[data-panel="${s.tab}"]`) || document.querySelector('.cv-nowline'); }
    else target = s.el();
    requestAnimationFrame(() => scrollTo({ top: target.getBoundingClientRect().top + scrollY - 12, behavior: 'smooth' }));
    label();
  }
  function fixMap() { if (window.cvHeroMap) setTimeout(() => window.cvHeroMap.invalidateSize(), 250); }
  function start() {
    on = true; document.body.classList.add('cv-present'); bar.hidden = false;
    const fs = document.documentElement.requestFullscreen;
    if (fs) document.documentElement.requestFullscreen().catch(() => { });
    fixMap(); setTimeout(() => go(0), 300);
  }
  function stop() {
    if (!on) return;
    on = false; document.body.classList.remove('cv-present'); bar.hidden = true;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
    fixMap();
  }
  btn.addEventListener('click', start);
  bar.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; b.dataset.p === 'x' ? stop() : go(k + +b.dataset.p); });
  document.addEventListener('keydown', e => {
    if (!on || e.target.closest('input, select, textarea')) return;
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(k + 1); }
    else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(k - 1); }
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(slides.length - 1);
    else if (e.key === 'Escape') stop();
  });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && on) stop(); });
  document.addEventListener('langchange', () => on && label());
})();
