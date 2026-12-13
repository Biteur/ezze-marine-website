# Premium cinematic ROV homepage — review brief

This alternative starts from the original premium prototype rather than the ocean-descent branch. It replaces the existing hero drift with one native-scroll subsea scene. No additional scroll panels, surface scene or depth readout.

The existing illustrative ROV photograph is moved with a subtle two-dimensional camera/parallax transform. A lightweight canvas adds marine snow, soft headlight bloom, a localized rotating texture over the photographed rotor interior, and thruster water wash. These are illustrative visual effects, not a physical 3D simulation or operational footage. Animation pauses offscreen, when the document is hidden, and under reduced-motion preferences. All nine non-home pages and all original assets remain byte-for-byte unchanged.

Preview: python3 -m http.server 8000 --directory dist

Validation: node --check dist/assets/rov-cinematic.js; node tests/rov-motion.cjs. Both passed, along with static validation of all ten pages, links, anchors, six cards and a confidentiality scan. The Chromium executable is unavailable in the local environment, so visual browser checks were not performed. Claude should independently review desktop/mobile layouts, scroll movement, rotor registration, text contrast and reduced motion in real browsers, including Safari.

No deployment, merge or live site modification is authorized. Do not send real enquiries while testing.
