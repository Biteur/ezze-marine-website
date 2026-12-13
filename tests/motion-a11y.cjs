// Motion and accessibility checks for the cinematic layer.
// Run: node tests/motion-a11y.cjs   (needs Playwright with Chromium)
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const url = f => 'file://' + path.resolve(__dirname, '..', 'dist', f);
const wait = ms => new Promise(r => setTimeout(r, ms));
const results = [];
const pass = msg => { results.push(msg); console.log('PASS', msg); };

(async () => {
  const browser = await chromium.launch({headless: true, args: ['--no-sandbox']});
  const open = async (opts = {}) => {
    const ctx = await browser.newContext({viewport: opts.viewport || {width: 1440, height: 900}, reducedMotion: opts.reducedMotion || 'no-preference'});
    if (opts.noIO) await ctx.addInitScript(() => { delete window.IntersectionObserver; });
    const page = await ctx.newPage();
    page.errors = [];
    page.on('pageerror', e => page.errors.push(String(e)));
    return page;
  };
  const running = (page, sel) => page.$eval(sel, c => c.dataset.running);
  const blank = page => page.$eval('.pagehead .fx', c => {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    for (let i = 3; i < d.length; i += 4) if (d[i]) return false;
    return true;
  });
  const hiddenReveals = page => page.$$eval('.rv:not(.in), .service.pre', els => els.filter(e => getComputedStyle(e).opacity !== '1').length);

  // 1. Reduced-motion preference followed live, both directions (inner page and home page).
  {
    const page = await open();
    await page.goto(url('diving.html')); await wait(400);
    assert.equal(await running(page, '.pagehead .fx'), '1', 'diving canvas runs');
    await page.emulateMedia({reducedMotion: 'reduce'}); await wait(250);
    assert.equal(await running(page, '.pagehead .fx'), '0', 'diving canvas stops on reduce');
    assert.equal(await blank(page), true, 'canvas cleared on reduce');
    assert.equal(await hiddenReveals(page), 0, 'no hidden blocks on reduce');
    assert.equal(await page.$eval('.motion-toggle', b => getComputedStyle(b).display), 'none', 'pause control hidden when nothing moves');
    await page.emulateMedia({reducedMotion: 'no-preference'}); await wait(300);
    assert.equal(await running(page, '.pagehead .fx'), '1', 'diving canvas resumes');
    pass('inner page follows reduced-motion changes both ways');

    await page.goto(url('index.html')); await wait(300);
    await page.$eval('.ocean-descent', e => scrollTo(0, e.offsetTop + innerHeight * .8)); await wait(400);
    assert.equal(await running(page, '.descent-particles'), '1', 'descent particles run');
    await page.emulateMedia({reducedMotion: 'reduce'}); await wait(250);
    assert.equal(await running(page, '.descent-particles'), '0', 'descent stops on reduce');
    assert.equal(await page.$eval('.ocean-descent', e => e.classList.contains('cinematic-enabled')), false);
    assert.equal(await hiddenReveals(page), 0, 'no hidden cards on reduce');
    await page.emulateMedia({reducedMotion: 'no-preference'}); await page.mouse.wheel(0, 60); await wait(400);
    assert.equal(await running(page, '.descent-particles'), '1', 'descent resumes');
    assert.deepEqual(page.errors, []);
    pass('home page follows reduced-motion changes both ways');
    await page.context().close();
  }

  // 2. Without IntersectionObserver: no errors, motion still works, nothing left hidden.
  {
    const page = await open({noIO: true});
    for (const f of ['diving.html', 'services.html', 'index.html']) {
      await page.goto(url(f)); await wait(400);
      if (f !== 'index.html') assert.equal(await running(page, '.pagehead .fx'), '1', f + ' canvas runs without IO');
      await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await wait(300);
      assert.equal(await hiddenReveals(page), 0, f + ' nothing hidden without IO');
    }
    assert.deepEqual(page.errors, []);
    pass('works without IntersectionObserver (no errors, nothing hidden)');
    await page.context().close();
  }

  // 3. Keyboard: every focused element is visible at once and clear of the sticky header.
  for (const viewport of [{width: 1440, height: 900}, {width: 390, height: 844}]) {
    const page = await open({viewport});
    for (const f of ['index.html', 'services.html', 'tooling.html', 'projects.html', 'contact.html']) {
      await page.goto(url(f)); await wait(300);
      let checked = 0;
      for (let i = 0; i < 120; i++) {
        await page.keyboard.press('Tab');
        // the site scrolls smoothly; wait until the scroll has settled
        for (let k = 0, prev = -1, same = 0; k < 80 && same < 4; k++) { await wait(50); const y = await page.evaluate(() => scrollY); same = y === prev ? same + 1 : 0; prev = y; }
        const r = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body) return {done: true};
          if (el.closest('header') || el.closest('footer')) return {skip: true};
          const box = el.closest('.rv, .service') || el;
          const hb = document.querySelector('header').getBoundingClientRect().bottom;
          const b = el.getBoundingClientRect();
          return {op: getComputedStyle(box).opacity, top: b.top, bottom: b.bottom, hb, h: innerHeight, tag: el.tagName + '.' + el.className};
        });
        if (r.done) break;
        if (r.skip) continue;
        checked++;
        assert.equal(r.op, '1', `${f} ${viewport.width}: focused ${r.tag} is visible`);
        assert(r.top >= r.hb - 1, `${f} ${viewport.width}: focused ${r.tag} not under header (${r.top} < ${r.hb})`);
        assert(r.bottom <= r.h + 1 || r.top < r.h, `${f} ${viewport.width}: focused ${r.tag} on screen`);
      }
      assert(checked > 0, f + ' had focusable content');
    }
    assert.deepEqual(page.errors, []);
    pass(`keyboard focus visible and clear of header at ${viewport.width}px`);
    await page.context().close();
  }

  // 4. Pause control (WCAG 2.2.2): stops all continuous motion, persists, and resumes.
  {
    const page = await open();
    await page.goto(url('about.html')); await wait(400);
    const btn = page.locator('.motion-toggle');
    assert.equal(await btn.getAttribute('aria-pressed'), 'false');
    assert.equal(await btn.getAttribute('aria-label'), 'Pause background animation');
    await btn.focus(); await page.keyboard.press('Enter'); await wait(200);
    assert.equal(await btn.getAttribute('aria-pressed'), 'true');
    assert.equal(await running(page, '.pagehead .fx'), '0', 'canvas stops when paused');
    const states = () => page.evaluate(() => [getComputedStyle(document.querySelector('.pagehead'), '::before').animationPlayState, getComputedStyle(document.querySelector('.pagehead'), '::after').animationPlayState]);
    assert.deepEqual(await states(), ['paused', 'paused'], 'CSS animations paused');
    await page.goto(url('diving.html')); await wait(400);
    assert.equal(await page.locator('.motion-toggle').getAttribute('aria-pressed'), 'true', 'pause persists across pages');
    assert.equal(await running(page, '.pagehead .fx'), '0');
    assert.equal(await page.$eval('.pagehead h1', h => getComputedStyle(h).opacity), '1', 'title visible while paused');
    await page.goto(url('index.html')); await wait(300);
    await page.$eval('.ocean-descent', e => scrollTo(0, e.offsetTop + innerHeight * .8)); await wait(300);
    assert.equal(await running(page, '.descent-particles'), '0', 'descent idle drift paused');
    const p1 = await page.$eval('.ocean-descent', e => e.style.getPropertyValue('--progress'));
    await page.mouse.wheel(0, 300); await wait(300);
    const p2 = await page.$eval('.ocean-descent', e => e.style.getPropertyValue('--progress'));
    assert.notEqual(p1, p2, 'scrolling still drives the descent while paused');
    assert.equal(await page.$eval('.descent-rays span', s => getComputedStyle(s).animationPlayState), 'paused');
    await page.locator('.motion-toggle').click(); await wait(300);
    assert.equal(await page.locator('.motion-toggle').getAttribute('aria-pressed'), 'false');
    assert.equal(await running(page, '.descent-particles'), '1', 'descent resumes');
    assert.deepEqual(page.errors, []);
    pass('pause control stops and resumes motion, persists across pages');
    await page.context().close();
  }

  // 5. Privacy and thanks headers are fully static.
  {
    const page = await open();
    for (const f of ['privacy.html', 'thanks.html']) {
      await page.goto(url(f)); await wait(300);
      const s = await page.evaluate(() => {
        const ph = document.querySelector('.pagehead');
        return {scene: ph.dataset.scene, before: getComputedStyle(ph, '::before').animationName, after: getComputedStyle(ph, '::after').animationName,
          h1: getComputedStyle(ph.querySelector('h1')).animationName, p: ph.querySelector('p') ? getComputedStyle(ph.querySelector('p')).animationName : 'none',
          canvas: !!ph.querySelector('canvas')};
      });
      assert.deepEqual(s, {scene: 'plain', before: 'none', after: 'none', h1: 'none', p: 'none', canvas: false}, f);
    }
    pass('privacy and thanks headers are static');
    await page.context().close();
  }

  await browser.close();
  console.log(`\n${results.length} checks passed`);
})().catch(e => { console.error(e); process.exit(1); });
