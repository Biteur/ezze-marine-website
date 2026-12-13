(() => {
  'use strict';
  const scene = document.querySelector('.ocean-descent');
  const stage = document.querySelector('.descent-stage');
  const header = document.querySelector('header');
  const canvas = document.querySelector('.descent-particles');
  const counter = document.querySelector('.depth-display strong');
  if (!scene || !stage || !header || !canvas || !counter) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const ctx = canvas.getContext('2d');
  const clamp = n => Math.max(0, Math.min(1, n));
  const isPaused = () => document.documentElement.classList.contains('motion-paused');
  let frame = 0, visible = true, width = 0, height = 0, p = 0, last = 0, drift = 0;
  const particles = Array.from({length: innerWidth < 700 ? 36 : 56}, (_, i) => ({
    x: ((i * 73 + 19) % 101) / 101, y: ((i * 43 + 11) % 97) / 97,
    size: 0.6 + (i % 5) * 0.29, speed: 0.12 + (i % 7) * 0.045
  }));
  function measure() {
    scene.style.setProperty('--header-height', header.offsetHeight + 'px');
    width = stage.clientWidth; height = stage.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  // scroll position sets the scene; a slow clock keeps marine snow drifting when the visitor pauses
  function paint(t) {
    frame = 0;
    if (motion.matches || !visible || document.hidden) { canvas.dataset.running = '0'; if (motion.matches) sync(); return; }
    const paused = isPaused();
    if (!paused) drift += Math.min(((t || 0) - last) / 1000 || 0, 0.05) * 0.012;
    last = t || 0;
    const range = Math.max(1, scene.offsetHeight - stage.offsetHeight);
    p = clamp((header.offsetHeight - scene.getBoundingClientRect().top) / range);
    scene.style.setProperty('--progress', p.toFixed(4));
    scene.style.setProperty('--rov', clamp((p - .23) / .55).toFixed(4));
    scene.style.setProperty('--ray', (1 - p).toFixed(4));
    scene.style.setProperty('--shift', Math.round(-p * 45) + 'px');
    counter.textContent = String(Math.round(p * 1000)).padStart(4, '0');
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    for (const q of particles) {
      const y = ((((q.y - p * q.speed + drift * q.speed * 6) % 1) + 1) % 1) * height;
      const x = ((((q.x + p * q.speed * .2 + Math.sin(drift * 40 + q.y * 9) * .004) % 1) + 1) % 1) * width;
      ctx.fillStyle = 'rgba(170,225,239,' + (0.18 + q.size * .12) + ')';
      ctx.beginPath(); ctx.arc(x, y, q.size, 0, Math.PI * 2); ctx.fill();
    }
    // the scroll position still drives the scene when paused; only the idle drift stops
    canvas.dataset.running = paused ? '0' : '1';
    if (!paused) frame = requestAnimationFrame(paint);
  }
  // belt and braces: re-check the preference on activity in case a change event was missed
  function sync() { if (scene.classList.contains('cinematic-enabled') === motion.matches) configure(); }
  function schedule() { sync(); if (!frame && !motion.matches && visible) { last = performance.now(); frame = requestAnimationFrame(paint); } }
  function configure() {
    scene.classList.toggle('cinematic-enabled', !motion.matches);
    if (motion.matches) { if(frame) cancelAnimationFrame(frame); frame = 0; canvas.dataset.running = '0'; counter.textContent='1000'; document.querySelectorAll('.services .service.pre').forEach(c => { c.classList.remove('pre'); c.classList.add('in'); }); }
    else { measure(); schedule(); }
  }
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', () => {measure(); schedule();}, {passive:true});
  if ('ResizeObserver' in window) new ResizeObserver(() => {measure(); schedule();}).observe(header);
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => {visible=entries[0].isIntersecting; if (visible) schedule();}).observe(scene);
  document.addEventListener('visibilitychange', schedule);
  document.addEventListener('ezze:motion', schedule);
  if (motion.addEventListener) motion.addEventListener('change',configure); else motion.addListener(configure);
  configure();

  // Expertise cards appear one after another as they enter the viewport.
  const cards = document.querySelectorAll('.services .service');
  if (cards.length && 'IntersectionObserver' in window && !motion.matches) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); e.target.classList.remove('pre'); io.unobserve(e.target);
    }), {threshold: .12, rootMargin: '0px 0px -6% 0px'});
    cards.forEach((card, i) => { card.style.setProperty('--d', (i % 3) * .1 + Math.floor(i / 3) * .08 + 's'); card.classList.add('pre'); io.observe(card); });
    // a card reached by keyboard is shown at once and stays shown
    document.addEventListener('focusin', e => { const c = e.target.closest && e.target.closest('.services .service.pre'); if (c) { c.classList.remove('pre'); c.classList.add('in'); io.unobserve(c); } });
  }
})();
