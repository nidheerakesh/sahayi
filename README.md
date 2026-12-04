<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="Sahayi (സഹായി): an offline-first web app that teaches seniors to use an Android smartphone in Malayalam and English. A drawn phone screen shows one lesson step with the power button circled.">
</p>

Sahayi is an installable, offline-first web app that teaches seniors in Kerala to use an Android phone. Each screen gives one instruction, with a circle on the exact spot to tap. Lessons are in Malayalam, English, or both together, and a family member can add more.

**Site and guide:** [nidheerakesh.github.io/sahayi](https://nidheerakesh.github.io/sahayi/) (live once the first Pages deploy has run)

> **Status: under construction.** The foundation is in place (app shell, state, content pipeline). Lessons and most features are still being built. See the open issues for the plan.

## How a lesson is designed to work

<p align="center">
  <img src="./assets/readme/flow.svg" width="100%" alt="Four steps: one instruction per screen, both languages, a safe practice phone, and reviews after 1, 3, 7 and 21 days.">
</p>

These are the rules the app is designed around (see [DESIGN.md](DESIGN.md)):

- Touch targets are at least 56 px, body text at least 20 px, contrast at least 7:1.
- Tap only. No swipe, long-press, timers or auto-advance.
- Back and Home are always visible, so there are no dead ends.
- No analytics, no tracking, no ads. Nothing is collected beyond what the user types into Settings.

## Run it

```bash
npm ci
npm run dev
```

Before opening a pull request:

```bash
npm run lint
npm run typecheck
npm test
npm run validate
npm run build
```

## Stack

Vite, React 18, TypeScript (strict), React Router, Zustand with `localStorage` persistence, plain CSS custom properties, Workbox for the service worker. Vitest and Playwright for tests. It deploys as static files, so GitHub Pages is enough.

## Contribute

| Doc | Read it for |
| --- | --- |
| [DESIGN.md](DESIGN.md) | design rules, architecture, folder ownership, content shapes |
| [CONTENT_GUIDE.md](CONTENT_GUIDE.md) | how to write lessons and symbols |
| [CONTRIBUTING.md](CONTRIBUTING.md) | workflow and checks |
