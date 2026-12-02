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
