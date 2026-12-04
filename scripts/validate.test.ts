import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { mediaErrors, multiWarnings, scenarioErrors, secretErrors, stepLengthErrors, validateAll } from './validate';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dirs: string[] = [];

afterEach(() => {
  while (dirs.length) rmSync(dirs.pop()!, { recursive: true, force: true });
});

const mk = (files: Record<string, unknown>): string => {
  const root = mkdtempSync(join(tmpdir(), 'sahayi-validate-'));
  dirs.push(root);
  cpSync(join(repo, 'schemas'), join(root, 'schemas'), { recursive: true });
  for (const [p, v] of Object.entries(files)) {
    const f = join(root, p);
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v));
  }
  return root;
};

const T = (ml: string, en: string) => ({ ml, en });

const lesson = (over: Record<string, unknown> = {}) => ({
  id: 'l1-a',
  level: 1,
  module: 'basics',
  order: 1,
  type: 'guide',
  title: T('തുടക്കം', 'Start'),
  summary: T('സാവധാനം തുടങ്ങാം.', 'Let us begin slowly.'),
  icon: 'home',
  steps: [{ text: T('ഓൺ ബട്ടൺ അമർത്തുക.', 'Press the power button.') }],
  ...over,
});

const sym = (over: Record<string, unknown> = {}) => ({
  id: 'wifi',
  category: 'status',
  icon: 'wifi',
  name: T('വൈഫൈ', 'Wi-Fi'),
  meaning: T('ബന്ധിപ്പിച്ചിരിക്കുന്നു.', 'Connected.'),
  where: T('മുകളിൽ.', 'At the top.'),
  todo: T('ഒന്നും ചെയ്യേണ്ടതില്ല.', 'Nothing to do.'),
  ...over,
});

const drill = (over: Record<string, unknown> = {}) => ({
  id: 'd1',
  title: T('ഡ്രിൽ', 'Drill'),
  app: 'phone',
  steps: [{ target: 'dial', hint: T('ഡയൽ അമർത്തുക.', 'Press dial.') }],
  ...over,
});

const base = (): Record<string, unknown> => ({
  'content/lessons/1/l1-a.json': lesson(),
  'content/symbols/status.json': [sym()],
  'content/drills/d1.json': drill(),
});

const withLesson = (over: Record<string, unknown>): string => mk({ ...base(), 'content/lessons/1/l1-a.json': lesson(over) });

describe('validateAll on repo content', () => {
  it('passes with only todoReview warnings', () => {
    const r = validateAll(repo);
    expect(r.errors).toEqual([]);
    expect(r.warnings.length).toBeGreaterThan(0);
    expect(r.warnings.every((w) => w.startsWith('todoReview: '))).toBe(true);
  });
});

describe('validateAll on fixtures', () => {
  it('clean fixture has no errors and no warnings', () => {
    expect(validateAll(mk(base()))).toEqual({ errors: [], warnings: [] });
  });

  it('reports invalid JSON', () => {
    const r = validateAll(mk({ ...base(), 'content/lessons/1/l1-a.json': '{bad' }));
    expect(r.errors.some((e) => e.includes('invalid JSON'))).toBe(true);
  });

  it('reports missing ml text through the schema', () => {
    const r = validateAll(withLesson({ title: { en: 'Start' } }));
    expect(r.errors.some((e) => e.includes('l1-a.json'))).toBe(true);
  });

  it('reports duplicate ids across lessons and drills', () => {
    const r = validateAll(mk({ ...base(), 'content/drills/l1-a.json': drill({ id: 'l1-a' }) }));
    expect(r.errors.some((e) => e.startsWith('duplicate id "l1-a"'))).toBe(true);
  });

  it('reports id that does not match file name', () => {
    const r = validateAll(mk({ ...base(), 'content/lessons/1/other.json': lesson() }));
    expect(r.errors.some((e) => e.includes('does not match file name "other"'))).toBe(true);
  });

  it('reports broken requires and accepts valid ones', () => {
    expect(validateAll(withLesson({ requires: ['nope'] })).errors).toEqual([
      'content/lessons/1/l1-a.json: requires unknown lesson "nope"',
    ]);
    expect(validateAll(mk({ ...base(), 'content/lessons/1/l1-b.json': lesson({ id: 'l1-b', requires: ['l1-a'] }) })).errors).toEqual([]);
  });

  it('reports a step over 140 characters', () => {
    const r = validateAll(withLesson({ steps: [{ text: T('ok.', 'a'.repeat(141)) }] }));
    expect(r.errors).toEqual(['content/lessons/1/l1-a.json: step 1 (en) is over 140 characters']);
  });

  it('checks phone type variants like steps', () => {
    const v = (x: Record<string, unknown>) => withLesson({ steps: [{ text: T('ok.', 'Tap.'), vary: [x] }] });
    expect(validateAll(v({ brand: ['samsung'], text: T('ok.', 'Tap "Connections".') })).errors).toEqual([]);
    expect(validateAll(v({ nav: 'gestures', text: T('ok.', 'Enter your PIN.') })).errors).toEqual([
      'content/lessons/1/l1-a.json: step 1 (en) asks for a PIN, OTP, password or Aadhaar',
    ]);
    expect(validateAll(v({ nav: 'gestures', text: T('ok.', 'Tap.'), image: 'images/x.svg' })).errors).toEqual([
      'content/lessons/1/l1-a.json: missing file content/images/x.svg',
    ]);
    expect(validateAll(v({ text: T('ok.', 'Tap.') })).errors.length).toBeGreaterThan(0);
    expect(validateAll(v({ brand: ['nokia'], text: T('ok.', 'Tap.') })).errors.length).toBeGreaterThan(0);
  });

  it('reports a missing referenced image', () => {
    const r = validateAll(withLesson({ steps: [{ text: T('ok.', 'Tap.'), image: 'images/l1-a/none.svg' }] }));
    expect(r.errors).toEqual(['content/lessons/1/l1-a.json: missing file content/images/l1-a/none.svg']);
  });

  it('reports missing audio when step.audio is true and accepts it when present', () => {
    const steps = [{ text: T('ok.', 'Tap.'), audio: true }];
    const missing = validateAll(withLesson({ steps }));
    expect(missing.errors.length).toBe(2);
    const ok = validateAll(mk({
      ...base(),
      'content/lessons/1/l1-a.json': lesson({ steps }),
      'content/audio/l1-a/1.ml.mp3': 'x',
      'content/audio/l1-a/1.en.mp3': 'x',
    }));
    expect(ok.errors).toEqual([]);
  });

  it('reports a scenario without exactly 3 choices or without a correct choice', () => {
    const ch = (c: boolean) => ({ text: T('a', 'a'), correct: c, feedback: T('b', 'b') });
    const sc = (choices: unknown[]) => ({ kind: 'sms', from: T('x', 'x'), message: T('y', 'y'), choices });
    expect(validateAll(withLesson({ scenario: sc([ch(true), ch(false)]) })).errors[0]).toContain('exactly 3 choices');
    expect(validateAll(withLesson({ scenario: sc([ch(false), ch(false), ch(false)]) })).errors).toEqual([
      'content/lessons/1/l1-a.json: scenario has no correct choice',
    ]);
    expect(validateAll(withLesson({ scenario: sc([ch(true), ch(false), ch(false)]) })).errors).toEqual([]);
  });

  it('reports a safety-scenario without rule', () => {
    const r = validateAll(withLesson({ type: 'safety-scenario' }));
    expect(r.errors).toEqual(['content/lessons/1/l1-a.json: safety-scenario needs a rule']);
    expect(validateAll(withLesson({ type: 'safety-scenario', rule: T('നിയമം', 'Rule.') })).errors).toEqual([]);
  });

  it('warns for todoReview entries by id', () => {
    const r = validateAll(mk({ ...base(), 'content/drills/d1.json': drill({ todoReview: true }) }));
    expect(r.errors).toEqual([]);
    expect(r.warnings).toEqual(['todoReview: d1 (content/drills/d1.json)']);
  });

  it('warns for a step with more than one instruction', () => {
    const r = validateAll(withLesson({ steps: [{ text: T('ഓൺ ചെയ്യുക ശേഷം ടാപ്പ് ചെയ്യുക.', 'Tap "Send" and then "Back".') }] }));
    expect(r.errors).toEqual([]);
    expect(r.warnings).toEqual([
      'content/lessons/1/l1-a.json: step 1 (ml) may have more than one instruction',
      'content/lessons/1/l1-a.json: step 1 (en) may have more than one instruction',
    ]);
  });

  it('reports a step that asks for a PIN but allows a negated safety warning', () => {
    const bad = validateAll(withLesson({ steps: [{ text: T('ok.', 'Enter your PIN here.') }] }));
    expect(bad.errors).toEqual(['content/lessons/1/l1-a.json: step 1 (en) asks for a PIN, OTP, password or Aadhaar']);
    const warn = validateAll(withLesson({ steps: [{ text: T('ഒരിക്കലും പിൻ നൽകരുത്.', 'Never share your PIN with anyone.') }] }));
    expect(warn.errors).toEqual([]);
  });

  it('reports a missing screenshot on a symbol', () => {
    const r = validateAll(mk({ ...base(), 'content/symbols/status.json': [sym({ screenshot: 'screens/wifi.png' })] }));
    expect(r.errors).toEqual(['content/symbols/status.json[0]: missing file content/screens/wifi.png']);
  });
});

describe('rule helpers', () => {
  const line = (en: string) => [{ n: 1, t: T('ok', en) }];

  it('stepLengthErrors counts code points', () => {
    expect(stepLengthErrors('x', line('a'.repeat(140)))).toEqual([]);
    expect(stepLengthErrors('x', line('a'.repeat(141)))).toHaveLength(1);
  });

  it('secretErrors ignores plain instructions', () => {
    expect(secretErrors('x', line('Press Back.'))).toEqual([]);
  });

  it('multiWarnings flags a single quoted label as fine', () => {
    expect(multiWarnings('x', line('Tap "Send".'))).toEqual([]);
  });

  it('mediaErrors and scenarioErrors return nothing for good input', () => {
    expect(mediaErrors(repo, 'x', [])).toEqual([]);
    expect(scenarioErrors('x', undefined)).toEqual([]);
  });
});
