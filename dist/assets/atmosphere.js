/* Ezze Marine — inner-page atmospheres: ambient particles in the page header and gentle reveals.
   No dependencies; does nothing when the visitor prefers reduced motion. */
(() => {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Content blocks rise into place as they enter the viewport (anything already visible is left alone).
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); io.unobserve(e.target);
    }), {rootMargin: '0px 0px -8% 0px', threshold: .1});
    document.querySelectorAll('.inner .cat, .inner .case, .inner .tool, .inner .steps li, .inner .outcome, .inner .scans figure, .inner .gallery figure, .inner form').forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight * .9) return;
      const i = el.parentElement ? [].indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty('--d', (i % 2) * .08 + 's');
      el.classList.add('rv'); io.observe(el);
    });
  }

  // Marine snow (drifting down) or bubbles (rising) behind the page title.
  const head = document.querySelector('.pagehead[data-fx]');
  if (!head) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'fx'; canvas.setAttribute('aria-hidden', 'true');
  head.insertBefore(canvas, head.firstChild);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const bubbles = head.dataset.fx === 'bubbles';
  let w = 0, h = 0, parts = [], raf = 0, last = 0, visible = true;
  const make = anywhere => {
    const z = Math.random();
    return {x: Math.random() * w, y: anywhere ? Math.random() * h : (bubbles ? h + 10 : -10), z,
      r: bubbles ? 1 + z * 3 : .5 + z * 1.6, vy: bubbles ? -(12 + z * 34) : 2 + z * 7,
      vx: (Math.random() - .5) * (bubbles ? 6 : 4), ph: Math.random() * 6.28, a: bubbles ? .25 + z * .4 : .15 + z * .55};
  };
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    parts = Array.from({length: Math.round(Math.min(46, w * h / 22000))}, () => make(true));
  }
  function frame(t) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min((t - last) / 1000 || .016, .05); last = t;
    ctx.clearRect(0, 0, w, h);
    parts.forEach((p, i) => {
      p.ph += dt * .8; p.x += (p.vx + Math.sin(p.ph) * (bubbles ? 10 : 3)) * dt; p.y += p.vy * dt;
      if (bubbles && p.y < -20) { parts[i] = make(false); return; }
      if (!bubbles && p.y > h + 20) p.y = -10;
      if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
      if (bubbles) { ctx.strokeStyle = 'rgba(210,245,250,' + p.a + ')'; ctx.lineWidth = .8; ctx.stroke(); }
      else { ctx.fillStyle = 'rgba(200,235,245,' + p.a + ')'; ctx.fill(); }
    });
    raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  size();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 150); });
  new IntersectionObserver(e => { visible = e[0].isIntersecting; wake(); }).observe(canvas);
  document.addEventListener('visibilitychange', wake);
  wake();
})();
