(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Theme toggle: follows the system until the visitor picks one.
  try { var saved = localStorage.getItem('theme'); if (saved) root.dataset.theme = saved; } catch (e) {}
  var btn = document.getElementById('theme');
  if (btn) btn.addEventListener('click', function () {
    var now = root.dataset.theme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var next = now === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  if (!('IntersectionObserver' in window)) { root.classList.remove('js'); return; }

  // Reveal blocks and draw the chart bars as they scroll into view.
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      seen.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('section > *, .stats, .panel').forEach(function (el) {
    el.classList.add('reveal');
    seen.observe(el);
  });

  // Count the stats up once.
  function count(el) {
    var end = +el.dataset.count, start = performance.now(), dur = 1100;
    if (reduce) return;
    (function tick(t) {
      var p = Math.min((t - start) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
      if (p < 1) requestAnimationFrame(tick); else el.textContent = end.toLocaleString('en-US');
    })(start);
  }
  var stats = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.querySelectorAll('[data-count]').forEach(count);
      stats.unobserve(e.target);
    });
  }, { threshold: 0.5 });
  var strip = document.querySelector('.stats'); if (strip) stats.observe(strip);

  // Mark the nav link for the section on screen.
  var links = {};
  document.querySelectorAll('nav a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting || !links[e.target.id]) return;
      Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
      links[e.target.id].setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('section[id]').forEach(function (s) { spy.observe(s); });
})();

