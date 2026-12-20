# MyLoyKrathong Repository Instructions

## Scope

MyLoyKrathong is a single static page, `index.html`, plus one texture, `textures/waternormals.jpg` (three.js's water normals, MIT), with no build step. Its runtime is three.js r170 (with `Water` and `BufferGeometryUtils`; ES modules from jsDelivr through an import map, pinned to an exact version) and Google Fonts. The Krathong, flowers, sky and far bank are built in code. Do not add a framework, bundler, backend or analytics unless the project owner explicitly asks. The one backend piece the owner asked for (2026-11-24) is the visit counter: `functions/api/visits.js`, a Cloudflare Pages Function with a D1 database bound as `DB`. Keep it to that.

## Behavior contracts

- The core idea is the ritual and the giving away. The flow is fixed: Prepare (flowers, coin, hair, optional wish) → Light (candle and three incense sticks) → Wish (press and hold the button for 1.8 s) → the Krathong goes down to the water → Let go (swipe the water, or the "Let it go" button) → gone (wish shown, Save picture, Float another).
- While you prepare, light and wish, your Krathong floats in the middle of the screen in front of the camera (higher on portrait screens, where the card covers the bottom), slowly turning under a soft show light; dragging turns it. After the wish it goes down to the water's edge (`ANCHOR`) in 1.6 s.
- Each flower style is its own shape, built once by its builder in `CROWN_BUILDERS` and merged into one geometry shared by every Krathong of that style: Lotus (pointed petals, white to pink), Jasmine (white star flowers and buds), Marigold (ruffled orange heads), Orchid (purple Dendrobium sprays).
- The offerings sit in the open space at the front of the Krathong: the coin at the front left, a lock of black hair tied with red thread at the front right. No flower may cover them (`checks/crown-check.mjs`). Putting one in drops it into place with a sparkle.
- A Krathong that has been let go never comes back: `releaseVelocity` always gives vz <= -1, `driftStep` only moves it away, collisions nudge sideways only, and nothing recycles Krathongs back towards the viewer. Other people's Krathongs are newly placed at the river's edges, by `RIVER` and `shouldSpawn`: about 14 kept in the stretch in view (z above -35), at most 30 in all, one placed every 1.2-3 s while fewer are in view. Over their last 10 m the candle glow dims and the Krathong sinks, and it is removed at z -60. `river-check` simulates 15 minutes of this.
- While preparing (floating in front of you), dragging turns your Krathong and makes no ripples. While it waits on the water for the swipe, a drag moves it only a little (at most 0.4 m), it eases back to the edge, and touching the water makes ripples.
- After letting go (`released` and `gone`), the river view takes no input at all (`riverLocked`): no ripples, no drag, no mouse drift of the camera (the last offset eases back to centre), default cursor, until "Float another Krathong". The card's buttons keep working.
- Exactly seven point lights exist, created once: six follow your candle and the nearest others, one is the show light. Do not add or remove lights at runtime: it rebuilds every shader.
- The wish is optional, at most 80 characters, and shows on the Krathong's tag, in the card after letting go and, when "Wish on picture" is ticked, on the saved picture.
- Save picture makes a 1080 × 1350 PNG from the frame kept at the moment of letting go; the overlay offers Download, Share (only where `navigator.canShare` accepts files) and press-and-hold.
- The far bank is the original backdrop only: dark tree line, two chedi silhouettes, village lights. The owner tried a city and a single temple and asked to remove both (2026-11-24); do not add buildings unless asked.
- Language: every visible word comes from `I18N` (`en` and `th`) through `t()`, or from `data-i18n`, `data-i18n-aria`, `data-i18n-placeholder` and `data-i18n-alt` attributes filled by `applyLang()`. Any new text must be added to both languages. The page opens in Thai when `navigator.languages` prefers Thai, otherwise English; the ไทย / EN switch saves the choice in localStorage (`myloykrathong-lang`) and sets `<html lang>`. The `?camera` tool stays English. The owner reviews Thai wording.
- Link preview: Open Graph and Twitter card tags in `<head>` point at the absolute `https://myloykrathong.web.sudarshantechlabs.com/og.jpg` (1200 × 630, source `og.svg`). If the domain changes, change them too.
- `LITE` (touch screen with a short side under 900 px) only lowers cost: pixel ratio at most 1.5 and a 512 px water reflection. It must not change the scene, the counts or the camera.
- The saved picture is named `My-Loy-Krathong.png`.
- Visit counter: one visit per browser per day (localStorage key `myloykrathong-visit-day`), shown bottom-right on wide screens and inside the card on phones (≤ 520 px); hidden when `/api/visits` fails. Share: after letting go, a Share button next to Save picture: the system share sheet on touch devices, otherwise a menu (Facebook, X, LINE, WhatsApp, Copy link). It always shares the site's root URL, never `?camera`.
- `disposeKrathong` frees only materials and textures marked `userData.owned` (the wish tag and its texture, smoke and sparkle materials). Everything else (leaf, trunk, crown, candle, flame, glow and smoke textures) is shared and must never be freed; `dispose-check` covers this.
- Sound is Thai music only, off until the user turns it on; the AudioContext is created only from that click. No wind or noise bed. The ensemble (ranat ek, khong wong, ching) is synthesized; tunes come from `makePhrase` in Thai seven-tone tuning (`thaiPitch`). Do not use the "Loy Krathong" song or any recording unless the owner supplies one with a licence.
- **The camera is approved and frozen (owner, 2026-11-24: "keep this camera angle").** Do not change any camera value or behaviour below unless the owner asks in that request. `checks/camera-check.mjs` fails on any change.
- The owner sets camera angles with the tool at `index.html?camera` (lil-gui sliders and OrbitControls drag, loaded only in that mode). "Copy settings" gives JSON with `riverBank`, `topOnWater`, `afterLettingGo` and `fieldOfView`. When the owner pastes that JSON, apply exactly those numbers to `camBase`/`lookBase`, `camPortrait`/`lookPortrait`, `TOP_VIEW`, `releaseView` and the fov line, then update `checks/camera-check.mjs` to the new values in the same change.
- Camera, while preparing: the river-bank view, eyes at (0, 0.8, 4.6), 6° down on wide screens; on portrait screens 4° down and turned 8° left. On wide screens under 1200 px the Krathong sits 0.35 m right so it clears the card. The full moon, the fireworks and the floating Krathong must stay on screen and clear of the card at 1440×810, 1280×720, 2560×1080, 1024×768, 844×390, 768×1024 and 390×844.
- Camera, while the Krathong waits on the water for the swipe: `TOP_VIEW` rises behind it and looks down into it (48° on wide screens, 60° on wide screens under 1200 px, 67° on portrait). The moment it is let go, the camera zooms back out to the wide river-bank view (slower ease), then rises slowly (`RISE`: over 12 s, up 1.6 m / 1.4 m portrait, back 0.6 m, ending 12° / 9° down) so the Krathong drifting far away is seen a little from above, never a full top view; the moon and fireworks stay on screen at every size. It never follows the Krathong downstream. The owner asked for this: do not change it. The Krathong must be fully on screen and clear of the card at the sizes above (a phone held sideways allows 4%).
- The Krathong is built after a real one: banana trunk base (cut-face and fibre textures drawn in code), three tiers of folded leaf pleats (`leafWall`) with pins, a wax candle with wick and drips whose glow switches on when lit.
- The card folds away with correct `aria-expanded`.
- `prefers-reduced-motion` stops the flame and candle-light flicker.
- When WebGL 2 is unavailable, the page shows the `#nogl` message instead of a blank screen.
- The owner has not approved the look yet. Change it only when asked, one part at a time.

## Verification

Syntax-check the module script before committing:

```sh
awk '/<script type="module">/{f=1;next}/<\/script>/{f=0}f' index.html > /tmp/myloykrathong-check.mjs && node --check /tmp/myloykrathong-check.mjs
```

`river-check.mjs` needs no three.js; it cuts the page's code between the `// ---------- pure` and `// ---------- end pure` comments, so keep both:

```sh
node checks/river-check.mjs                    # exit 0: petal outline, drift and drag, no swipe ever brings a Krathong back, Thai tuning and phrases
node checks/river-check.mjs --control-release  # exit 1: a downward swipe that pushes the Krathong back must fail
node checks/river-check.mjs --control-phrase   # exit 1: phrases without the "home stays reachable" rule must fail
node checks/river-check.mjs --control-river    # exit 1: the old population rule, which let the river in view empty out, must fail
```

`visits-check.mjs` runs the counter function against a real SQLite database (Node 22.5+, `node:sqlite`):

```sh
node checks/visits-check.mjs            # exit 0: counts 1, 2, 3; 50 at once all count; 503 / 405 / 500 handled
node checks/visits-check.mjs --control  # exit 1: SQL that does not add must fail
```

`camera-check.mjs` needs no three.js; it reads the camera code and fails if the approved camera changed:

```sh
node checks/camera-check.mjs            # exit 0: the approved camera is unchanged
node checks/camera-check.mjs --control  # exit 1: a camera that follows the Krathong after letting go must fail
```

`dispose-check.mjs` and `crown-check.mjs` run the page's own code with real three.js r170 in `checks/vendor/` (ignored by Git). `crown-check.mjs` cuts from `// ---------- flowers` up to `// the hair:`, so keep both comments. Fetch the vendor files once from the repo root:

```sh
mkdir -p checks/vendor
curl -sSfL https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js -o checks/vendor/three.module.js
curl -sSfL https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/utils/BufferGeometryUtils.js | sed "s#} from 'three';#} from './three.module.js';#" > checks/vendor/BufferGeometryUtils.js
```

Then:

```sh
node checks/dispose-check.mjs                     # exit 0: removing a Krathong does not throw and frees only its own materials
node checks/crown-check.mjs                       # exit 0: four distinct flower shapes and colours, and no flower covers the coin or the hair
node checks/crown-check.mjs --control-offering    # exit 1: a coin moved under the flowers must fail
```

A shader or WebGL error does not show up in these checks. It only appears in the browser console, so serve the folder (`python3 -m http.server -b 127.0.0.1`) and ask the owner to confirm the render. The bind address is not optional: `http.server` listens on every interface by default and serves dot-directories, so without it anyone on the same network can read the whole repository folder, generated local state and caches included. Do not use browser automation, screenshots, recordings or traces unless the project owner explicitly authorizes that exact action in the current request.

## Repository safety

- Use `SUDARSHANCHAUDHARI <sunny.sudarshan@gmail.com>` for Git operations.
- Stage files explicitly; do not use `git add .`.
- Never commit `.env*`, credentials, private keys, host-local state, or generated caches.
- This repository is **public**: the project owner approved public visibility on 2026-12-04. Everything committed here is world-readable, so never add anything that should not be.
- Do not add GitHub Actions workflows.
