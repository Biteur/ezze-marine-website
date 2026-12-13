# Cinematic homepage review

Based on the premium prototype. The home page now starts with an illustrative ocean surface, then a native-scroll sticky descent section with gradual lighting changes, parallax, a decorative 0–1000 m depth readout and a realistic illustrative ROV reveal. It uses CSS and vanilla JavaScript; no dependencies at runtime. Reduced-motion mode and no-JavaScript fallback display a static scene, and all existing pages remain unchanged except the homepage.

Preview: python3 -m http.server 8000 --directory dist

Validation: JavaScript syntax, ten pages, all local links/anchors, six service cards, and unchanged original non-home files passed. The local browser test could not launch because the Chromium executable was missing. A Playwright smoke test is included at tests/cinematic.cjs; run with Node and an installed Playwright Chromium browser. Claude should additionally review Safari/mobile, the visual transitions, layout, reduced motion, accessibility and Lighthouse before approval. The image is illustrative, not a photograph of company operations.

No deployment, merge or live site changes are authorized. Do not send real enquiries in tests.

## Review pass (Claude Code)

Built on top of the version above; nothing removed.

Home page
- Longer descent (320vh desktop, 260vh mobile) so the readout and ROV reveal are not rushed.
- New `.descent-surface` layer: a bright waterline with slow caustics that fades out as you go down, so the stormy surface photo hands over to the descent without a hard cut.
- Five soft, slowly swaying light shafts instead of one static ray; they rise and fade with depth.
- Particles now drift continuously while the section is on screen (time-based, paused off-screen, on hidden tabs and under reduced motion); 36 on phones, 56 on desktop.
- ROV image served as WebP (75 KB) with the JPEG as fallback through `image-set()`.
- Mobile: the ROV sits in the lower half of the stage, under the text, and the depth readout moves to the left so it never covers the vehicle.
- The six expertise cards appear in a staggered sequence when scrolled into view, with a turquoise hover glow. They stay fully clickable `<a>` elements and are visible without JavaScript and under reduced motion.

Other pages (`assets/atmosphere.css`, `assets/atmosphere.js`, about 9 KB together)
- Each page header has a scene of its own through `data-scene`: services (light shafts), tooling (fine engineering grid), diving (rising bubbles), photogrammetry (scan sweep over a dot grid), projects (contour lines), about (caustics), contact (calm snow); privacy and thanks stay plain.
- Content blocks fade up as they enter the viewport; those already on screen at load are left alone, so there is no flash and no layout shift.
- All decoration is `aria-hidden`, and nothing hijacks scrolling. Reduced motion turns all of it off.

Also: `favicon.ico` added (copied from the public site) to stop a 404 in the console.

Tests: `node tests/cinematic.cjs` now also checks the surface layer, the five ray shafts, that the cards end up visible, and that every inner page has a header scene.

## Review follow-up (PR #3 comment)

- Reduced motion is followed live in both directions on every page. Canvases stop and clear, hidden blocks are revealed, and motion resumes when the preference is turned back off. The scroll and frame loops also re-check the preference, in case a change event is missed.
- Every IntersectionObserver use is feature-detected. Without one, the canvases run and nothing is hidden.
- Keyboard: a focused card or block is shown at once (`:focus-within` plus a `focusin` handler). `scroll-padding-top` follows the real sticky-header height, so focused items never sit under the header, including the two-row header on phones.
- WCAG 2.2.2: a round pause/play button at the bottom right of every page (`.motion-toggle`, `aria-pressed`, labelled). It freezes all continuous decorative motion: particles, light shafts, caustics, the scan sweep and the surface drift. Scrolling still drives the descent. The choice is remembered across pages, and the button is hidden when reduced motion is on, since nothing moves then.
- Privacy and thanks headers are fully static: no rays, no title animation and no canvas.
- `atmosphere.css` and `atmosphere.js` are now loaded on the home page too, for the pause control.
- New test: `node tests/motion-a11y.cjs` covers all of the above.
