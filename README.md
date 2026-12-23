# Coin Flip

A tap-to-flip coin that settles the argument — [live demo](https://damrek.github.io/coin-flip/).

![Coin flip app showing the 3D aureus, tally, stats and flip history](assets/screenshot.png)

![Stack: TypeScript / HTML / CSS](https://img.shields.io/badge/stack-TypeScript%20%2F%20HTML%20%2F%20CSS-informational) ![Runtime: three.js](https://img.shields.io/badge/runtime-three.js-informational) ![Build: tsdown](https://img.shields.io/badge/build-tsdown-informational) [![MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## Features

- Photogrammetry-scanned Roman aureus in WebGL, with inline SVG coin faces as fallback; animated flip with a lift-aware shadow
- Coin zoom from 1× to 2× via +/− buttons, wheel or two-finger pinch, with a reset button (session-only, works on both 3D and SVG coins)
- Tally, heads %, current and best streaks, plus a heads-% timeline and a 95% fairness check (needs at least 10 tosses)
- Scrollable, collapsible history of the last 50 flips; optional sound and haptics, adjustable speed, ES/EN selector
- Installable PWA: the service worker caches the shell and the full 3D model for offline use
- Reduced-motion support, keyboard access and `aria-live` result announcements

## Run it

```bash
npm install
npm run build
python3 -m http.server 8000
```

Open <http://localhost:8000>. Checks: `npm test`, `npm run lint`, `npm run typecheck`,
`npm run format:check`. Tests use Node's built-in runner with a local TypeScript
specifier hook, so no test dependency is installed.

## Layout

- `index.html`, `style.css` — markup, i18n hooks, SVG faces, layout and animation
- `src/main.ts`, `game.ts`, `coin3d.ts` — wiring, flip state machine, three.js scene
- `src/ui.ts`, `stats.ts`, `store.ts`, `i18n.ts` — rendering, insights, persistence, ES/EN
- `src/sound.ts`, `speed.ts`, `zoom.ts`, `config.ts` — audio/haptics, speed factor, coin zoom, constants
- `manifest.webmanifest`, `sw.js`, `assets/icon.svg` — install metadata and offline caches
- `assets/models/aureus/` — CC0 coin scan loaded by `GLTFLoader`; `dist/` — generated bundle

State lives in four `localStorage` keys: `coinflip.history.v1`, `coinflip.lang`,
`coinflip.sound.v1` (`off` by default) and `coinflip.flip-speed.v1` (default `1`).
Clearing history leaves the other preferences untouched; insights add no new key.

GitHub Pages deploys every push to `main` after `npm run build`.

## Credits

3D coin: CC0 scan of an aureus of Marcus Aurelius (165 AD) by the Musée
Saint-Raymond, digitised by IMA Solutions from photographs by Daniel Martin.
See `assets/models/aureus/license.txt`.

[MIT](LICENSE) © 2026 damrek
