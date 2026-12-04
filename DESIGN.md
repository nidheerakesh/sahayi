# Sahayi design contract

Every change must follow this file. If something here is wrong or missing, open an issue instead of working around it.

## 1. Who it is for

Primary user: a senior in Kerala on an Android phone. Reads Malayalam, some English. Possible low vision, hand tremor, low confidence, high fear of breaking the phone or being scammed.
Secondary user: a family admin who adds lessons and checks progress.

## 2. Non-negotiable UX rules

| Rule | Value |
| --- | --- |
| Touch target | at least 56x56 px |
| Gap between targets | at least 16 px |
| Body text | at least 20 px at 100% scale |
| Headings | at least 28 px at 100% scale |
| Text scale | user setting, 100% to 200% in steps of 25% |
| Contrast | at least 7:1 (WCAG AAA) in every theme, plus a high-contrast mode |
| Instructions | one instruction per screen |
| Primary button | exactly one per screen |
| Colour | never the only signal (always add an icon or a word) |
| Gestures | tap only. No swipe, long-press, hover, double-tap |
| Time | no timers, no auto-advance, no time pressure |
| Navigation | visible Back and Home on every screen. No dead ends |
| Motion | respect `prefers-reduced-motion` |
| Viewport | design and test at 360x640 first |
| Tone | reassuring. "You can't break anything here." |

Language: Malayalam (default), English, or Both. A persistent toggle sits in the header on every screen. In "Both" mode, show Malayalam first, then English below in the same size.

## 3. Stack

Vite, React 18, TypeScript (strict), React Router (hash or base-aware browser router), Zustand with `persist` to `localStorage`, vite-plugin-pwa (Workbox, `registerType: 'prompt'`), plain CSS with custom properties. No UI kit. Vitest for unit tests, Playwright for flows, axe and Lighthouse CI for accessibility.

Why: static hosting on GitHub Pages, no server needed, small bundle, content can be plain JSON compiled at build time.

Dependencies are added only by the foundation issue or by an issue that says so. Feature issues never edit `package.json` dependencies.

## 4. Folder layout and ownership

```
content/
  strings/{ml,en}.json        UI strings (owner: whoever adds the screen, append-only keys)
  lessons/<level>/<id>.json   one lesson per file (owner: content issues, by level)
  symbols/<category>.json     symbol entries (owner: symbols data issue)
  drills/<id>.json            simulator drills (owner: drills content issue)
  defaults/*.json             cheat sheet defaults, safety rules
  audio/<lesson>/<step>.<lang>.mp3   optional recordings
  screens/                    optional screenshots supplied by the family admin
  images/<lesson>/            lesson illustrations (SVG preferred)
schemas/                      JSON Schemas for every content type
scripts/                      validate.ts, new-lesson.ts
src/
  main.tsx, App.tsx, routes.tsx   foundation only
  styles/tokens.css, base.css     foundation only (new tokens via issue)
  components/                     shared primitives: Screen, BigButton, Header, LangText, Dots, Icon
  lib/                            pure logic: content.ts, i18n.ts, unlock.ts, review.ts, audio.ts
  store/                          Zustand slices: settings.ts, progress.ts, index.ts
  types/                          content.ts (TS types matching schemas)
  features/<name>/                one folder per feature, owned by its issue
e2e/                              Playwright specs
public/icons/                     app icons
.github/workflows/                CI
```

Rule for parallel work: an issue may create or edit files only inside the paths listed in its "Owned paths" section. Shared files (`routes.tsx`, `strings/*.json`, `components/`) accept small additive edits only (add a route line, add string keys at the end). Never rename or reformat lines you do not own.

Feature folders: `home`, `learn`, `player`, `symbols`, `practice`, `cheatsheet`, `safety`, `help`, `settings`, `pwa`, `author`, `family`, `challenges`.

## 5. Routes

| Path | Feature |
| --- | --- |
| `/` | home |
| `/learn` | learn (skill tree) |
| `/lesson/:id` | player (resumes at stored step) |
| `/symbols`, `/symbols/:id`, `/symbols/quiz` | symbols |
| `/practice`, `/practice/:drillId` | practice (simulator) |
| `/cheatsheet` | cheatsheet |
| `/safety` | safety |
| `/help` | help |
| `/settings` | settings |
| `/certificate/:level` | challenges |
| `/family` | family (only when sync is enabled) |
| `/author` | author (dev build only, never in production bundle) |

## 6. Content shapes

All user-facing text uses a bilingual object:

```ts
type T = { ml: string; en: string };
```

Lesson (`content/lessons/<level>/<id>.json`):

```ts
type Lesson = {
  id: string;              // kebab-case, globally unique, equals file name
  level: 1 | 2 | 3 | 4 | 5;
  module: string;          // e.g. "whatsapp", used for badges
  order: number;           // sort within level
  type: 'guide' | 'symbol-quiz' | 'challenge' | 'safety-scenario' | 'review';
  title: T;
  summary: T;
  icon: string;            // Material Symbols name
  requires?: string[];     // lesson ids
  todoReview?: boolean;    // Malayalam needs proofreading
  steps?: Step[];          // guide, review, challenge
  scenario?: Scenario;     // safety-scenario
  quiz?: { symbols: string[] };   // symbol-quiz: symbol ids
  rule?: T;                // safety lessons: one sentence to remember
};

type Step = {
  text: T;                 // max 140 chars each language, one action
  image?: string;          // path under content/
  mark?: { x: number; y: number; r?: number; kind: 'circle' | 'arrow' };  // percent coords
  why?: T;
  audio?: boolean;         // true if recordings exist
  vary?: { brand?: ('samsung' | 'xiaomi' | 'vivo' | 'oppo')[]; nav?: 'buttons' | 'gestures';
           text: T; image?: string; mark?: Mark; why?: T }[];  // first match for the phone type wins
};

type Scenario = {
  kind: 'sms' | 'whatsapp' | 'call' | 'popup';
  from: T;
  message: T;
  choices: { text: T; correct: boolean; feedback: T }[];   // exactly 3
};
```

Symbol (`content/symbols/<category>.json` is an array):

```ts
type Symbol = {
  id: string;
  category: 'status' | 'navigation' | 'buttons' | 'messaging' | 'payments' | 'warnings';
  icon: string;            // Material Symbols name, or inline SVG path under content/
  name: T;
  meaning: T;
  where: T;
  todo: T;                 // what to do
  danger?: T;              // rule when this is a danger sign
  screenshot?: string;
  todoReview?: boolean;
};
```

Drill (`content/drills/<id>.json`):

```ts
type Drill = {
  id: string;
  title: T;
  app: 'home' | 'phone' | 'contacts' | 'messages' | 'chat' | 'camera' | 'settings' | 'pay';
  steps: { target: string; hint: T }[];   // target = data-sim id in the mock UI
  todoReview?: boolean;
};
```

The JSON Schemas in `schemas/` and the TS types in `src/types/content.ts` are the source of truth. Keep them in sync.

## 7. State

Zustand store persisted to `localStorage` key `sahayi`, with `version` and a `migrate` function. Bump the version on any shape change and add a migration.

```ts
settings: { lang: 'ml' | 'en' | 'both'; scale: 1 | 1.25 | 1.5 | 1.75 | 2; contrast: boolean;
            address: string; name: string; familyPhone: string; sync: boolean;
            brand: 'samsung' | 'xiaomi' | 'vivo' | 'oppo' | 'other' | ''; nav: 'buttons' | 'gestures' | '' }
progress: { lessons: Record<id, { opened: number; done: boolean; stars: number; step: number;
            doneAt?: number; reviews: number[] }>;
            challenges: Record<id, { done: boolean; confirmed: boolean }>;
            badges: string[] }
```

No personal data beyond what the user types into Settings. No analytics, no tracking, no ads.

## 8. Unlock and review rules

- Level 1 is unlocked. Level N+1 unlocks when every lesson of level N is done.
- A lesson is unlocked when its level is unlocked and all of its `requires` are done.
- Any unlocked lesson can be replayed.
- Spaced review: after a lesson is done, schedule refreshers at +1, +3, +7 and +21 days from `doneAt`.

## 9. Audio

For a step, try `content/audio/<lesson>/<step>.<lang>.mp3`. If missing, use the Web Speech API with `ml-IN` or `en-IN`. If no Malayalam voice is installed, show a clear bilingual message and keep the text on screen.

## 10. PWA and updates

Manifest names: "Sahayi" / "സഹായി". `display: standalone`, `orientation: portrait`, maskable icons (an original drawing of a hand tapping a phone). Precache all content, images and fonts. Service worker in prompt mode. When an update is waiting, show a full-width banner with one big button. Never reload during a lesson. The player stores the current step so a reload resumes there. A build version and date appear small on Settings.

## 11. Visual tokens (starting values)

```css
--bg: #ffffff;  --fg: #111111;  --muted: #333333;
--primary: #0b4f9c;  --on-primary: #ffffff;   /* about 8.6:1 */
--ok: #0a5c2b;  --danger: #9b1111;  --focus: #ffbf00;
--radius: 16px;  --gap: 16px;  --target: 56px;
--fs-body: calc(20px * var(--scale));  --fs-h: calc(28px * var(--scale));
```

High contrast: black background, white text, yellow focus and primary. Fonts: Noto Sans Malayalam and Noto Sans, bundled locally under `src/assets/fonts`.

## 12. Code rules

- Short variable names, simple logic, no comments unless a non-obvious workaround needs one line.
- No em dashes in code, text, docs or commit messages.
- Semantic HTML, `aria-label` in the active language(s), visible focus, no keyboard traps.
- Never ask for or display bank details, UPI PINs, OTPs, passwords or Aadhaar numbers, including in the simulator.
- Only free, permissively licensed assets. App look-alikes are neutral generic drawings labelled by name.
