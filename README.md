# MyLoyKrathong

![License: MIT](https://img.shields.io/badge/license-MIT-green) ![three.js r170](https://img.shields.io/badge/three.js-r170-black) ![WebGL](https://img.shields.io/badge/platform-WebGL-blue)

> Prepare a Krathong, light its candle, make a wish and give it to a moonlit river, rendered live with three.js.

MyLoyKrathong is a single-page WebGL piece for Loy Krathong (ลอยกระทง), the Thai festival on the full moon of the twelfth lunar month. People float small decorated rafts on rivers to thank the water goddess Phra Mae Khongkha, to let go of the past year's bad luck and mistakes, and to make a wish. The page follows that ritual: you prepare your Krathong at the water's edge, light the candle and three incense sticks, hold your hands together to make a wish, and swipe to give it to the river. Once it leaves your hands it never comes back.

## Screenshots

![MyLoyKrathong screenshot 1](screenshots/screenshot-1.jpg)
![MyLoyKrathong screenshot 2](screenshots/screenshot-2.jpg)
![MyLoyKrathong screenshot 3](screenshots/screenshot-3.jpg)
![MyLoyKrathong screenshot 4](screenshots/screenshot-4.jpg)
![MyLoyKrathong screenshot 5](screenshots/screenshot-5.jpg)

## Overview

The Krathong, its flowers, the sky and the far bank are built in code. The only image is three.js's photographed water-normal map, which gives the river its real ripples. There is no model file, no npm install and no build step. The water is three.js's `Water` with a live mirror reflection, so the moon, the lanterns, the fireworks and every candle flame reflect in the river.

## Features

- **1. Prepare.** Your Krathong floats in the middle of the screen under a soft light, slowly turning; drag to turn it yourself. Pick the flowers, each its own shape: Lotus (three layers of pointed petals, white to deep pink), Jasmine (a dome of small white star flowers with a garland of buds), Marigold (ruffled orange pom-poms) or Orchid (purple Dendrobium sprays). Choose what goes inside: a coin for the river spirits, and a lock of your own hair, tied with red thread, so the river carries away last year's bad luck and mistakes. Each offering drops into the open space at the front with a sparkle. Type an optional wish (up to 80 characters, Thai works); it appears on a small tag on the Krathong as you type (the tag shows the first 41 characters; the card and the picture show it all).
- **2. Light.** One tap lights the candle and the three incense sticks. The flame grows, the incense tips glow and smoke rises.
- **3. Wish.** Press and hold the button to make your wish silently. Let go early and nothing happens; keep holding until the bar fills. Then your Krathong goes down to the water's edge.
- **4. Let go.** Swipe the water. A short drag only moves the Krathong a little in your hands; a real swipe gives it to the river, in the direction you swiped. Any swipe, even one towards you, sends it away. After that you cannot touch it or pull it back. The button "Let it go" does the same for keyboard users.
- Fireworks go off over the far bank, the camera zooms back out to the wide view of the river, and your wish is shown. Your candle stays lit until it drifts out of sight, the sign of a good year.
- **Save picture** makes a 4:5 poster (1080 × 1350, sized for Instagram) of your lit Krathong at the moment you let it go, with ลอยกระทง and, if you want, your wish. Download it, share it where the browser supports sharing, or press and hold to save. **Float another Krathong** starts again.
- Other people keep placing Krathongs at the river's edges, so about 14 are always floating in view without crowding the river. Every Krathong only ever drifts away; far off, its candle dims and it sinks into the dark. None comes back.
- A night river with live reflections, a full moon with stars, a far bank with a tree line, two chedis (bell-shaped stupas) and village lights, and khom loy lanterns rising into the sky.
- The six nearest candles light the water and each other.
- While your Krathong waits on the water, touching the water makes ripples. After you let go, the river view is left alone (no touch or drag) until you float another Krathong.
- Thai music, off by default: a small piphat-style ensemble made in the browser with Web Audio. The ranat ek (wooden xylophone) leads and rolls on the last note of each phrase, the khong wong (circle of small gongs) plays the main notes on the beat, and the ching (small cymbals) keeps time with open "ching" and damped "chap". The tunes are original, in Thai seven-tone tuning, and always come home to the main note at the end of a phrase. Fireworks and the splash of your Krathong are heard too.
- A real Krathong build: a slice of banana trunk with its cut face showing the rings of leaf sheaths, three tiers of banana leaf folded into pointed pleats with pins, a wax candle with a wick, drips and a glow under the flame, and petals with a soft sheen and fine veins.
- Lotus pads float along both banks.
- The viewer kneels at the river bank, eyes 0.8 m above the water, looking almost level, so the full moon, the sky and the far bank are in view. On phones the view turns a little towards the moon, and your Krathong stays above the card. While your Krathong waits on the water, the camera looks down into it, so you see the flowers, the candle and your offerings. When you let it go, the camera zooms back out to the wide view of the river and the moon, and you watch it drift away.
- Thai and English: a ไทย / EN switch on the card. The page opens in Thai when the browser prefers Thai and remembers the choice. Steps, hints, buttons, the offerings note, the share text, the visit count and the saved picture's caption are all translated.
- A lighter mode on phones and small tablets: fewer pixels drawn and a half-size water reflection, so it runs smoother. Everything else looks the same.
- Works on phones: the card goes full width and folds away to show the river.
- Reduced-motion support: with `prefers-reduced-motion`, the flames and candle light stop flickering.
- A plain message instead of a blank screen when WebGL 2 is not available.

## Usage

Open the page through any static file server:

```sh
git clone https://github.com/SUDARSHANCHAUDHARI/MyLoyKrathong.git
cd MyLoyKrathong
python3 -m http.server 8080
# open http://localhost:8080
```

Requirements: a current browser with WebGL 2 and an internet connection. three.js and the fonts load from a CDN.

## Deployment

Served by the shared `web-sites` Cloudflare Worker at
**https://myloykrathong-web.sudarshantechlabs.com**. A push to `main` does not deploy: after a change, redeploy from the `stl-edge` repo.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | None |
| Build command | (empty, there is no build) |
| Build output directory | `/` |

`_headers` adds the same security headers as MyWindChimes. There is no `_redirects`: it is one page with no routes.

**Visit counter.** `functions/api/visits.js` is a Cloudflare Pages Function at `/api/visits` (GET reads, POST adds one). The page counts one visit per browser per day and shows the total in the bottom-right corner (inside the card on phones). The count is stored in a D1 database bound to the Pages project as `DB`; the table creates itself. One-time setup in the Cloudflare dashboard: Storage & Databases → D1 → Create database `myloykrathong-visits`, then the Pages project → Settings → Bindings → Add → D1 database, variable name `DB`, that database, for Production. The binding takes effect on the next deployment. Without it, or on a local server, the counter simply stays hidden.

**Link preview.** `og.jpg` (1200 × 630) is the card shown when the link is shared on Facebook, LINE, X or WhatsApp; `og.svg` is its source. To rebuild it on a Mac: `qlmanage -t -s 1200` on the SVG with its display size set to 768 × 403.2, then crop the top 1200 × 630.

**Share.** After you let go, a Share button next to Save picture opens the phone's share sheet, or on a computer a menu with Facebook, X, LINE, WhatsApp and Copy link.

To set the camera angles yourself, open `http://localhost:8080/?camera`. A Camera panel lets you pick a view (river bank, top view on the water, after letting go), jump to that step, set it with sliders or by dragging the camera, and copy the numbers.

## How It Works

- **Water.** `Water` scrolls three.js's photographed water normals at several scales, adds the mirror reflection, and puts the moon's glint on the river.
- **Flowers.** `petal` bends a plane into a petal: `petalWidth` gives its outline (narrow base, pointed tip), `cup` curls the sides and `bend` curls the tip out, with colour running from base to tip. Each style places its petals, heads or sprays, keeps the front open for the offerings, and is merged once into a single geometry that every Krathong of that style shares.
- **Letting go.** `releaseVelocity` turns your swipe into a push: sideways sets the direction, upward pushes harder, and the push away from you is always at least 1 m/s, so no swipe can send it back.
- **Drift.** `driftStep` moves each Krathong with the current (towards the far bank) plus the push it was released with, which fades with water drag, `exp(-DRAG * dt)`. Krathongs that touch only nudge each other sideways, never upstream. Every Krathong is removed once it is far out of sight.
- **Light.** The moon is a sprite with a glow, plus a cool directional light. Seven point lights are made once: six follow your candle and the nearest others, and one soft show light shines on your Krathong while it floats in front of you. The light count never changes, so no shader is rebuilt.
- **Picture.** At the moment you let go, the page keeps a copy of that frame. Save picture crops it to 4:5 on a 2D canvas and writes the title and wish over dark fades.

## Tech Stack

- [three.js](https://threejs.org/) r170 with `Water`, loaded as ES modules from jsDelivr through an import map
- `BufferGeometryUtils.mergeGeometries`: each flower style is built once from shaped petals and merged into one mesh
- `MeshPhysicalMaterial` (petal sheen, glossy leaves and lotus pads), `MeshStandardMaterial`, `ShaderMaterial` for the sky, sprites and canvas textures
- Water normals: `waternormals.jpg` from the [three.js examples](https://github.com/mrdoob/three.js/tree/r170/examples/textures) (MIT)
- WebGL 2, GLSL and Web Audio
- HTML and CSS, no framework and no build step
- Fonts: Charm, Marcellus and Sarabun from Google Fonts

## License

MIT © 2026 Sudarshan Kishor Chaudhari (SudarshanTechLabs) — see [LICENSE](LICENSE). `textures/waternormals.jpg` comes from the three.js repository and keeps its MIT license.

---

## About

I'm Sudarshan Kishor Chaudhari, a Senior Quality Engineer, Test Automation specialist, and AI systems builder based in Bangkok, Thailand.

I have 13+ years of experience in software quality engineering, working across SaaS, fintech, gaming, web, mobile, cloud, and digital signage platforms. My background combines hands-on test automation with QA leadership, test strategy, CI/CD, release quality, production investigation, and cross-platform validation.

Alongside my professional QA career, I run [SudarshanTechLabs](https://sudarshantechlabs.com/), my independent engineering and product lab where I design, build, test, and ship software across Android, web, AI, cybersecurity, developer tooling, and cross-platform applications.

### What I work on

- ⚙️ **Quality Engineering & Test Automation** — Playwright, Selenium, Cypress, Appium, API testing, automation frameworks, end-to-end testing, CI/CD, release gates, GitHub Actions, risk-based testing, and production validation
- 🤖 **AI Systems & Automation** — AI agents, multi-agent orchestration, MCP servers, AI-assisted QA, prompt tooling, developer workflows, automation systems, and Claude Code plugins
- 📱 **Mobile & Cross-Platform Applications** — Android applications built with Kotlin and Jetpack Compose, Google Play releases, automated build and publishing pipelines, and cross-platform development spanning iOS, web, Windows, and macOS
- 🌐 **Web Applications & Platforms** — Full-stack applications using Next.js, TypeScript, Firebase, Cloudflare, REST APIs, and modern web infrastructure
- 🛠️ **Developer Tooling & CLI Engineering** — Rust, Python, TypeScript, CLI utilities, multi-repository tooling, build automation, release tooling, and engineering productivity systems
- 🛡️ **Cybersecurity & Observability** — Threat detection, log analysis, security auditing, vulnerability assessment, monitoring, and security-focused developer tools
- 📺 **Digital Signage & Device Platforms** — Content validation, playback testing, device compatibility, production investigation, monitoring, and QA across diverse hardware and operating-system environments

My work sits at the intersection of quality engineering, automation, AI, and software development. I approach products with a QA mindset from the beginning: understanding failure modes, designing for testability, automating repetitive work, and building release confidence into the engineering process.

Through SudarshanTechLabs, I also build products and tools from idea to production, covering architecture, development, testing, CI/CD, release automation, monitoring, and ongoing maintenance.

🌐 [sudarshantechlabs.com](https://sudarshantechlabs.com/) · 💼 [LinkedIn](https://linkedin.com/in/sudarshan-chaudhari) · 🐙 [GitHub](https://github.com/SUDARSHANCHAUDHARI) · ✉️ [sunny.sudarshan@gmail.com](mailto:sunny.sudarshan@gmail.com)
