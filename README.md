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
