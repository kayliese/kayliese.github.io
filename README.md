# Kayliese Smith's portfolio

A personal engineering portfolio with an atmospheric full-width introduction, an alternating career timeline, and spacious project features. An original animated metallic shader frames the introduction; animated line illustrations explain cloud provisioning and message delivery. Dark and light themes share restrained brass accents. Résumé content, robotics interests, and direct contact links keep the page personal.

## Run locally

Use Node.js 24 or newer.

```sh
npm ci
npm run dev
```

Use the local URL printed by Vite. Opening `index.html` directly does not run the bundled application.

## Build and verify

```sh
npm run build
npx playwright install chromium
npm test
npm run format:check
npm audit
npm run preview
```

The 22 Playwright checks cover both themes at desktop, tablet, and phone sizes; navigation; saved preferences and blocked storage; keyboard and no-JavaScript access; résumé and contact destinations; accessible icon links; transparent project artwork and reduced motion; and automated WCAG AA checks. Automated checks supplement visual review.

## Publish on GitHub Pages

1. Commit and push the project files to `main`. Do not commit `node_modules` or `dist`.
2. Choose **GitHub Actions** in the repository's **Settings → Pages**.
3. The included workflow builds and deploys `dist`. Check its result in **Actions**, or run the workflow manually.
4. The published address is https://kayliese.github.io/.

This repository uses root-relative assets for a username.github.io site. Adjust Vite's base and asset URLs if moving to a subdirectory.

On phones, navigation and display controls remain in a compact header. The career timeline becomes one column, and each project illustration sits above its description. Motion controls pause the shader, role-diagram signals, and project scenes, and timeline progress; operating-system reduced motion is respected.

## Editing

- `index.html`: résumé-based content, semantic project disclosures, and contact links.
- `src/styles.css`: Chinese Black / Dark Jungle Green / Jet / Coffee / Antique Brass tokens, Prompt typography, the shader fallback, animated role diagrams, career timeline, and responsive layout.
- `src/assets/grain.png`: 64px tiling film-grain texture used by the fixed page overlay.
- `public/theme-init.js`: restores the saved theme before styles paint; defaults to dark.
- `src/theme.ts`: theme switch, storage fallback, and theme-color updates.
- `src/hero-scene.ts`: deforming metallic-surface shader, pointer response, theme adaptation, off-screen suspension, and WebGL fallback.
- `src/page-transitions.ts`: scroll-based timeline progress; content remains visible without JavaScript.
- `src/navigation.ts`: active-section tracking for the sidebar navigation.
- `src/motion-preference.ts`: shared motion setting and operating-system preference handling.
- `public/chrome-sculpture.png`: transparent static rendering of the original Three.js sculpture.
- `public/og-image.png`: 1200 × 630 social sharing card rendered from the site's palette, type, and artwork.
- `public/Kayliese-Smith-Resume.pdf`: the public résumé without employer names, offered as a download and viewable link. Replace this file when updating the résumé, and update the page's content at the same time.

Project illustrations are inline SVG in `index.html`. With the preview server running, use `npm run capture:og` to regenerate the sharing card. Set `PORTFOLIO_PREVIEW_URL` for a different preview origin. Playwright uses its installed Chromium by default. Set `PLAYWRIGHT_CHANNEL=chrome` to use system Chrome, or `PORTFOLIO_TEST_PORT` to change the test server port.

The two project descriptions come from the résumé. Project repository URLs were not supplied, so the page links to the real GitHub profile and uses expandable technical notes instead of fabricated project links. The résumé, email, and LinkedIn URL will be public when the site is deployed.

## Accessibility, performance, and security

All content, project disclosures, contact links, and the résumé work without JavaScript. Dark mode is the default; a visitor's chosen theme is stored locally when storage is available. No account or cookie is required.

The hero uses Three.js with a CSS fallback. CSS animates the project diagrams. The header control sets a motion preference for the current page session.

JavaScript, the font, and artwork are hosted locally, with pinned dependencies and a lockfile. The Content Security Policy restricts scripts, connections, and fonts to the same origin, blocks inline event handlers, and disallows a `<base>` override. Stylesheets load from the same origin. Frame embedding restrictions require HTTP response headers, which this GitHub Pages deployment does not configure. There is no form backend, analytics, account system, or secret. GitHub Actions are SHA-pinned, with checkout credentials not persisted and Dependabot updates configured. Open Graph and Twitter metadata point to the generated sharing card.

Prompt (the typeface used by the Blue Harbour Studio reference) is self-hosted via Fontsource under the SIL Open Font License; the license is included at `public/prompt-OFL.txt`. The sculpture and favicon are original code-generated artwork. Reference images informed the direction; none were copied into the site.
