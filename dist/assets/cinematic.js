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
  let frame = 0, visible = true, width = 0, height = 0;
  const particles = Array.from({length: 50}, (_, i) => ({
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
  function paint() {
    frame = 0;
    if (motion.matches || !visible) return;
    const range = Math.max(1, scene.offsetHeight - stage.offsetHeight);
    const p = clamp((header.offsetHeight - scene.getBoundingClientRect().top) / range);
    scene.style.setProperty('--progress', p.toFixed(4));
    scene.style.setProperty('--rov', clamp((p - .23) / .55).toFixed(4));
    scene.style.setProperty('--ray', (1 - p).toFixed(4));
    scene.style.setProperty('--shift', Math.round(-p * 45) + 'px');
    counter.textContent = String(Math.round(p * 1000)).padStart(4, '0');
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    for (const q of particles) {
      const y = ((q.y - p * q.speed + 1) % 1) * height;
      const x = ((q.x + p * q.speed * .2) % 1) * width;
      ctx.fillStyle = 'rgba(170,225,239,' + (0.18 + q.size * .12) + ')';
      ctx.beginPath(); ctx.arc(x, y, q.size, 0, Math.PI * 2); ctx.fill();
    }
  }
  function schedule() { if (!frame && !motion.matches && visible) frame = requestAnimationFrame(paint); }
  function configure() {
    scene.classList.toggle('cinematic-enabled', !motion.matches);
    if (motion.matches) { if(frame) cancelAnimationFrame(frame); frame = 0; counter.textContent='1000'; }
    else { measure(); schedule(); }
  }
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', () => {measure(); schedule();}, {passive:true});
  if ('ResizeObserver' in window) new ResizeObserver(() => {measure(); schedule();}).observe(header);
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => {visible=entries[0].isIntersecting; if (visible) schedule();}).observe(scene);
  if (motion.addEventListener) motion.addEventListener('change',configure); else motion.addListener(configure);
  configure();
})();
