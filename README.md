<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="Sahayi (സഹായി): an offline-first web app that teaches seniors to use an Android smartphone in Malayalam and English. A drawn phone screen shows one lesson step with the power button circled.">
</p>

# Sahayi (സഹായി)

Sahayi teaches seniors to use an Android smartphone, one small step at a time, in Malayalam and English. It is a web app that can be added to the phone's home screen and keeps working without internet once the lessons are saved. The lessons cover the basics, messages and email, search and maps, payments and online services, and how to stay safe from scams. A practice screen shows a fake phone, so the learner can tap through common tasks without changing anything real.

Live site: https://nidheerakesh.github.io/sahayi/

## Quick start

You need Node.js (the current LTS version) and npm.

```
npm ci
npm run dev
```

Open http://localhost:5173/ in a browser. The app uses hash links, so a lesson address looks like http://localhost:5173/#/lesson/l1-tap.

`npm ci` installs the exact versions in `package-lock.json`. Use it instead of `npm install` so every computer gets the same packages.

## Project layout

```
content/
  lessons/<level>/<id>.json      lessons, one file each
  symbols/<category>.json        phone symbols, one list per category
  drills/<id>.json               practice drills
  strings/en.json, ml.json       text on the screens
  defaults/                      cheat sheet and safety rules
  images/<lesson>/               pictures for lesson steps
  audio/<lesson>/                optional voice recordings
schemas/                         JSON Schemas for lessons, symbols and drills
scripts/                         new-lesson.ts and validate.ts
src/
  components/                    shared buttons, header and text
  features/<name>/               one folder per screen
  lib/                           lesson, audio and review logic
  store/                         saved settings and progress
  styles/                        colours, sizes and base styles
e2e/                             browser tests (Playwright)
public/icons/                    app icons
.github/workflows/               automatic checks and deployment
```

The screen code lives in `src/features/`. The author page at `/#/author` only exists in the development build, so it never appears on the live site.

Design rules, content rules and the workflow are in these files:

- [DESIGN.md](DESIGN.md): design rules, architecture and folder ownership
- [CONTENT_GUIDE.md](CONTENT_GUIDE.md): how to write lessons and symbols
- [CONTRIBUTING.md](CONTRIBUTING.md): workflow and checks

## Adding a lesson

1. Create the lesson file with the script. Pick an id that starts with the level number, for example `l1-volume-buttons`.

   ```
   npm run new-lesson -- --level 1 --id l1-volume-buttons --type guide --module basics --title-en "Volume buttons" --title-ml "വോളിയം ബട്ടണുകൾ"
   ```

   - `--level`: 1 to 5
   - `--id`: starts with `l<level>-`, then lowercase letters, digits and hyphens. It must be unique.
   - `--type`: `guide`, `symbol-quiz`, `challenge`, `safety-scenario` or `review`
   - `--module`: a short group name such as `basics`
   - `--title-en` and `--title-ml`: the titles. Put quotes around them if they have spaces.

   If you leave out a flag, the script asks for it in the terminal. The new file is saved as `content/lessons/<level>/<id>.json`, with placeholder text and `"todoReview": true`.

2. Write the steps. Either edit the JSON file, or use the author page:

   ```
   npm run dev
   ```

   Open http://localhost:5173/#/author, fill in the form, and press "Download lesson JSON". Save the file over the placeholder file in `content/lessons/<level>/`. The author page only exists in the development build.

   For a step with a picture, save the SVG under `content/images/<id>/` and point the step at it, relative to `content/`:

   ```
   "image": "images/l1-volume-buttons/step3.svg"
   ```

3. Run the validator and fix every error:

   ```
   npm run validate
   ```

   The validator checks that:

   - each step is at most 140 characters in each language
   - the `id` matches the file name
   - no step asks for a PIN, OTP, password or Aadhaar number
   - every picture a step names exists
   - every id in `requires` exists
   - a `safety-scenario` has a `rule` and exactly 3 choices, with one correct

   A `todoReview` warning means the Malayalam text still needs a native speaker to check it. Remove the flag after that check. Writing rules are in [CONTENT_GUIDE.md](CONTENT_GUIDE.md).

## Adding symbols

Symbols are the small icons on a phone, such as a battery or a Wi-Fi sign, with a plain explanation. They live in `content/symbols/`, one file per category: `status.json`, `navigation.json`, `buttons.json`, `messaging.json`, `payments.json` and `warnings.json`. Each file holds a list. Add the new symbol at the end of the list for its category.

Each symbol has these fields. No other fields are allowed.

- `id`: lowercase words joined by hyphens, such as `wifi-off`. It must be unique across all symbol files.
- `category`: must match the file the symbol is in.
- `icon`: a Material Symbols name, such as `wifi_off`. Browse the names at https://fonts.google.com/icons.
- `name`, `meaning`, `where`, `todo`: each one is an object with `"ml"` and `"en"` text. `where` says where on the phone the symbol appears. `todo` says what to do.
- `danger` (optional): one rule to remember when the symbol is a warning sign.
- `screenshot` (optional): a path under `content/`. Only use screenshots that the family supplies, as [CONTENT_GUIDE.md](CONTENT_GUIDE.md) explains.
- `todoReview` (optional): `true` until a native speaker has checked the Malayalam.

Check the entry with `npm run validate`. It is checked against `schemas/symbol.schema.json`. The symbol then appears in the symbols list at http://localhost:5173/#/symbols when `npm run dev` is running.

To use a symbol in a `symbol-quiz` lesson, add its `id` to the lesson's `quiz.symbols` list.

## Adding drills

A drill is a practice task on a fake phone screen. The learner taps through it with a hint for each step. Drills live in `content/drills/`, one file per drill, and the file name must equal the `id`.

```json
{
  "id": "dial-112",
  "title": { "ml": "...", "en": "Dial 112 (practice)" },
  "app": "phone",
  "steps": [
    { "target": "key-1", "hint": { "ml": "...", "en": "Tap 1." } }
  ]
}
```

- `app`: the fake app the drill starts in. One of `home`, `phone`, `contacts`, `messages`, `chat`, `camera`, `settings` or `pay`.
- `steps`: one or more steps, each with a `target` and a `hint`. Keep each hint to one action.
- `target`: the name of a tappable item on the fake screens. The names are listed in `src/features/practice/targets.ts`. A target name that is not in that file fails `npm test`.

To add a new target, add one line to `targets` in `src/features/practice/targets.ts` and choose the screen it appears on. `npm test` then checks that each drill step's target is on the screen the drill shows at that step.

Preview a drill with `npm run dev` at http://localhost:5173/#/practice/dial-112 (use the drill's own `id` in the address).

## Recording audio

Every lesson step has a Listen button. It plays a recording if one exists. You do not need to change the lesson file to add recordings.

Recordings go in `content/audio/<lesson-id>/`, one MP3 file for each step and language:

```
content/audio/l1-tap/0.ml.mp3    Malayalam, first step
content/audio/l1-tap/0.en.mp3    English, first step
content/audio/l1-tap/1.ml.mp3    Malayalam, second step
```

- The file name is the lesson `id`, then the step number, then the language code. Step numbers start at 0 for the first step. The language code is `ml` for Malayalam or `en` for English.
- Save the files as MP3. Record the same words that are on the screen, one step at a time.
- A language can be missing. Each language falls back on its own.
- In "Both" mode the app plays the Malayalam recording and then the English one.

The app tries the sources in this order:

1. The recording for that step and language.
2. If there is no recording, or it cannot play, the phone's own voice reads the step text aloud, using `ml-IN` for Malayalam or `en-IN` for English.
3. If the phone has no Malayalam voice, the app shows this message and keeps the Malayalam text on the screen: "This phone has no Malayalam voice. The text is shown here."
4. If the phone cannot read text aloud at all, the app shows: "This phone cannot read text aloud. The text is shown here."

A Malayalam recording still plays on a phone with no Malayalam voice, because the recording is tried first. To get spoken Malayalam without a recording, install a Malayalam text-to-speech voice in the phone's settings. The voice quality depends on the phone.

Recordings are saved with the app for offline use, the same as the rest of the lesson.

## Checks

Run these before you open a pull request. The automatic checks run the same commands.

| Command | What it does |
| --- | --- |
| `npm run lint` | Checks the code style with ESLint |
| `npm run typecheck` | Checks the TypeScript types without building |
| `npm test` | Runs the unit tests with Vitest |
| `npm run validate` | Checks every lesson, symbol and drill against its schema and the content rules |
| `npm run build` | Type checks, then builds the app into `dist/` |
| `npm run e2e` | Runs the browser tests with Playwright, at phone size (360 by 640) |

The first time, install the browser for `npm run e2e`:

```
npx playwright install chromium
```

`npm run e2e` builds the app and starts a preview server on port 4173 by itself.

The automatic checks also run Lighthouse. It fails the check if the accessibility score is below 0.95 or the page has no proper mobile viewport setting.

## Deploying

Pushing to `main` publishes the app. The workflow in `.github/workflows/deploy.yml` runs every check above, builds the app for the `/sahayi/` address, and publishes it to GitHub Pages. If a check fails, nothing is published. The live site is https://nidheerakesh.github.io/sahayi/.

The first time only, set GitHub Pages to use the workflow:

1. Open the repository on GitHub and go to **Settings**, then **Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.

Pull requests and pushes to the `dev` branch do not publish anything. The workflow in `.github/workflows/preview.yml` runs the same checks and uploads the built app as an artifact named `sahayi-preview`. To get it, open the workflow run on the **Actions** tab and download the file under **Artifacts**. It is a folder of built files, not a link. Use it to check a change before you merge it.

## How the phone gets updates

The app does not update by itself. When a new version is ready, a bar appears across the bottom of the screen with the text "New lessons are ready. Tap to update." and a large **Update now** button.

- The banner does not appear during a lesson. It waits until the learner leaves the lesson screen.
- Nothing changes until someone taps **Update now**. The app then reloads with the new version.
- The learner's place in each lesson is saved, so the lesson opens at the same step after an update.
- No banner means the phone already has the latest version.

After you publish a change, ask the learner to open Sahayi once while online. If the banner appears, the learner taps **Update now**.

## Installing on Android

Do this once, on the phone the learner will use. A family member can do it in person or over a video call. Use Google Chrome.

1. Open Chrome on the phone.
2. Open this link: https://nidheerakesh.github.io/sahayi/. Wait until the first screen of Sahayi appears.
3. Tap the three dots at the top right of the screen to open the menu.
4. In the menu, tap **Install app**. On some phones the item says **Add to Home screen** instead. Either one works.
5. A box asks you to confirm. Tap the button that confirms the install, usually **Install** or **Add**.
6. The Sahayi icon now appears on the home screen. Tap it to open Sahayi.
7. Open Sahayi once while the phone is online, and wait for the first screen to load. This saves the lessons on the phone. After that, the lessons work without internet.

If the menu has no **Install app** or **Add to Home screen** item, the Sahayi page has not finished loading. Wait for it to load, then open the menu again.

## Testing with TalkBack

TalkBack is the screen reader built into Android. It reads aloud what is on the screen. Use it to check that Sahayi works for a learner who cannot read the screen easily.

Turn TalkBack on:

1. Open **Settings**, then **Accessibility**, then **TalkBack**.
2. Switch TalkBack on.

Move around with TalkBack on:

- Swipe right to move to the next item. Swipe left to go back to the previous one.
- Double tap anywhere to press the item TalkBack has selected.

What to check in Sahayi:

- Every button is spoken in the chosen language. Test Malayalam, English and Both. Change the language with the language button in the header.
- Every button has a clear name when spoken, such as "Next" or "Listen".
- The order goes from the heading to the instruction and then to the buttons.
- Back and Home can be reached on every screen.

When you finish, switch TalkBack off from the same screen. Otherwise the phone keeps reading every screen aloud.

Report a problem on the [issues page](https://github.com/nidheerakesh/sahayi/issues). Include the screen, the language and what TalkBack said.

## Optional family sync

Family sync is off by default. The app works fully without it. Lessons, practice and progress all work on the phone alone. When it is on, Settings shows a **Share family link** button. Family members open that link to see progress and send notices, with no account or sign-in. For setup with the Supabase CLI, see [supabase/README.md](supabase/README.md).

## Privacy

- Sahayi has no tracking, no analytics and no ads.
- Progress stays on the phone. It is saved in the browser's storage for Sahayi. Clearing Sahayi's site data in Chrome removes the saved progress and settings.
- The name, the way the learner is addressed and the family phone number that are typed into Settings stay on the phone, unless family sync is turned on.
- Nothing personal is sent anywhere.
- Sahayi never asks for or shows a PIN, OTP, password, bank account number or Aadhaar number. This includes the practice screens.
