# Content guide

How to write lessons, symbols and drills for Sahayi. The validator (`npm run validate`) enforces the hard limits.

## Tone

- Warm and respectful. Address the learner with the term from Settings, or their name. In JSON, write `{address}` and the app fills it in. If neither is set the word is left out, so write `{address}` only at the start of a sentence followed by a comma, or right before closing punctuation.
- Calm and reassuring. Say often that nothing can break and that Back always works.
- Never rush. Never say "quickly" or "hurry".

## Writing rules

1. One action per step. If a step has "and then", split it.
2. At most 15 words per step in English, similar length in Malayalam. Hard limit 140 characters per language.
3. Name the exact button text as it appears on Android, in quotes: tap "Send".
4. Say what he will see after the tap: "A green button appears."
5. Each guide lesson includes this step once, near the start: "If you see something different, press Back and try again."
6. Use the phone's own words. On Malayalam phones, buttons may show in English. Keep the English label in quotes inside the Malayalam sentence: "Send" അമർത്തുക.
7. Never tell him to enter a PIN, OTP, password or Aadhaar number inside the app.
8. Payment lessons teach a Rs 1 transfer to a trusted family member only. Never real amounts.
9. Every safety lesson ends with a `rule`: one short sentence he can remember.
10. Every module in levels 2 to 4 ends with a `safety-scenario` mini lesson.

## Lesson types

| Type | Use |
| --- | --- |
| `guide` | step by step how-to with pictures |
| `review` | 3 to 5 step refresher of an earlier lesson |
| `challenge` | real-world mission on his own phone. Last step asks him to do it, then tap "Done" |
| `safety-scenario` | a fake message or call, 3 choices, feedback on each, then the rule |
| `symbol-quiz` | pick the meaning of a symbol from 3 choices |

## Phone types

Labels and menu paths differ between phone brands, and Back and Home differ between 3-button and gesture navigation. Write `text` in plain Android wording. When a brand or navigation style says it differently, add a `vary` entry to that step:

```json
"vary": [
  { "brand": ["samsung"], "text": { "ml": "...", "en": "Tap \"Connections\"." } },
  { "nav": "gestures", "text": { "ml": "...", "en": "Swipe up from the bottom edge." } }
]
```

The first entry that matches the phone set up in `/phone` is shown; otherwise the plain `text`. Each entry follows the same writing rules as a step. Add `vary` only where the wording really differs.

## Pictures

- Prefer simple SVG illustrations under `content/images/<lesson>/`. Generic phone shapes only. No third-party logos or screenshots unless the family admin supplies them in `content/screens/`.
- Mark the tap target with `mark` (red circle or arrow, percent coordinates).

## Malayalam style notes

- Use simple, spoken Malayalam, not formal or literary words. Example: "അമർത്തുക" (press), "തുറക്കുക" (open), "നോക്കുക" (look).
- Use the respectful form throughout.
- Common tech words stay in English when that is what people say: WhatsApp, Wi-Fi, OTP, UPI, Google Pay.
- Numbers in Western digits.
- Any Malayalam written without a native speaker check gets `"todoReview": true` at the lesson or symbol level. The validator prints a warning for each so the family admin can proofread.

## Five scam rules (used across the app)

1. Never share an OTP or PIN with anyone. Banks never ask.
2. You never enter your UPI PIN to receive money.
3. Do not install apps from links in messages. Only from Play Store.
4. Customer care numbers from Google search can be fake. Use the number on the card or the official app.
5. Police or courts never arrest anyone on a video call. Hang up and call family.

## File naming

- Lesson id: kebab-case, starts with the level, e.g. `l1-volume-buttons`, `l2-whatsapp-voice-note`, `l5-scam-sim-swap`.
- File name equals id: `content/lessons/1/l1-volume-buttons.json`.
