/* Ezze Marine — shared motion layer: a pause control for decorative motion, gentle reveals,
   and ambient particles in inner-page headers. No dependencies. Follows the visitor's
   reduced-motion preference live, and keeps content visible and focusable at all times. */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const KEY = 'ezze-motion-paused';
  let paused = false;
  try { paused = localStorage.getItem(KEY) === '1'; } catch (e) {}
  const still = () => reduce.matches || paused;
  const announce = () => document.dispatchEvent(new CustomEvent('ezze:motion', {detail: {still: still()}}));
  root.classList.toggle('motion-paused', paused);

  // Keep focused or anchored targets clear of the sticky header, whatever its height.
  const header = document.querySelector('header');
  const pad = () => { if (header) root.style.scrollPaddingTop = (header.offsetHeight + 16) + 'px'; };
  pad(); addEventListener('resize', pad, {passive: true});

  // WCAG 2.2.2: a visible control that pauses all continuous decorative motion.
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'motion-toggle';
  const label = () => {
    btn.setAttribute('aria-pressed', String(paused));
    btn.setAttribute('aria-label', paused ? 'Play background animation' : 'Pause background animation');
    btn.title = btn.getAttribute('aria-label');
    btn.innerHTML = paused
      ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z"/></svg>'
      : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z"/></svg>';
  };
  btn.addEventListener('click', () => {
    paused = !paused;
    try { paused ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); } catch (e) {}
    root.classList.toggle('motion-paused', paused); label(); announce();
  });
  label(); (document.querySelector('footer') || document.body).appendChild(btn);

  // Content blocks rise into place as they enter the viewport. Anything already on screen,
  // anything that receives keyboard focus, and everything under reduced motion shows at once.
  const revealAll = () => document.querySelectorAll('.rv:not(.in)').forEach(el => el.classList.add('in'));
  if ('IntersectionObserver' in window && !reduce.matches) {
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
  document.addEventListener('focusin', e => {
    const el = e.target.closest && e.target.closest('.rv');
    if (el) el.classList.add('in');
  });

  // Marine snow (drifting down) or bubbles (rising) behind the page title.
  const head = document.querySelector('.pagehead[data-fx]');
  let canvas = null, ctx = null;
  if (head) {
    canvas = document.createElement('canvas');
    canvas.className = 'fx'; canvas.setAttribute('aria-hidden', 'true'); canvas.dataset.running = '0';
    head.insertBefore(canvas, head.firstChild);
    ctx = canvas.getContext('2d');
  }
  const bubbles = head && head.dataset.fx === 'bubbles';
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
  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (canvas) canvas.dataset.running = '0';
  }
  function frame(t) {
    raf = 0;
    if (still() || !visible || document.hidden) { stop(); if (reduce.matches) ctx.clearRect(0, 0, w, h); return; }
    const dt = Math.min((t - last) / 1000 || .016, .05); last = t;
    draw(dt);
    canvas.dataset.running = '1';
    raf = requestAnimationFrame(frame);
  }
  function draw(dt) {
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
  }
  const wake = () => {
    if (!ctx) return;
    if (reduce.matches) { stop(); ctx.clearRect(0, 0, w, h); return; }   // nothing drawn at all
    if (paused) { stop(); draw(0); return; }                              // a still frame, no motion
    if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  };
  if (ctx) {
    size();
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { size(); if (paused && !reduce.matches) draw(0); }, 150); });
    if ('IntersectionObserver' in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; wake(); }).observe(canvas);
    document.addEventListener('visibilitychange', wake);
  }

  // Follow changes to the visitor's motion preference while the page is open.
  const onPref = () => { if (reduce.matches) revealAll(); wake(); announce(); };
  if (reduce.addEventListener) reduce.addEventListener('change', onPref); else if (reduce.addListener) reduce.addListener(onPref);
  document.addEventListener('ezze:motion', wake);
  wake();
})();
