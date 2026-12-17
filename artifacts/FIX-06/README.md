# FIX-06 PWA identity

Issue [#270](https://github.com/benyue1978/fun-withus-bm-boleh/issues/270). The existing B artwork supplies the ordinary icon. The maskable source uses a full opaque background and scales the mark inside the central safe circle. PNG assets are checked in for installation on platforms requiring raster sizes.

Regenerate with `sh scripts/generate-pwa-icons.sh` using librsvg `rsvg-convert` 2.63.4. Other versions may produce different PNG bytes. The source SVG files remain canonical. See [MDN icon guidance](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/How_to/Define_app_icons) and [Chromium size guidance](https://web.dev/articles/add-manifest).

Run `node --test tests/pwa-identity.test.mjs` and `pnpm build`. The service worker build manifest includes the static assets through the existing build inventory. Actual device installation remains part of launch QA.
