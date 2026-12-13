# Cinematic homepage review

Based on the premium prototype. The home page now starts with an illustrative ocean surface, then a native-scroll sticky descent section with gradual lighting changes, parallax, a decorative 0–1000 m depth readout and a realistic illustrative ROV reveal. It uses CSS and vanilla JavaScript; no dependencies at runtime. Reduced-motion mode and no-JavaScript fallback display a static scene, and all existing pages remain unchanged except the homepage.

Preview: python3 -m http.server 8000 --directory dist

Validation: JavaScript syntax, ten pages, all local links/anchors, six service cards, and unchanged original non-home files passed. The local browser test could not launch because the Chromium executable was missing. A Playwright smoke test is included at tests/cinematic.cjs; run with Node and an installed Playwright Chromium browser. Claude should additionally review Safari/mobile, the visual transitions, layout, reduced motion, accessibility and Lighthouse before approval. The image is illustrative, not a photograph of company operations.

No deployment, merge or live site changes are authorized. Do not send real enquiries in tests.
