import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv, { type ErrorObject, type ValidateFunction } from 'ajv';
import type { Drill, Lesson, SymbolEntry, T } from '../src/types/content';

export type Res = { errors: string[]; warnings: string[] };
export type Kind = 'lesson' | 'symbol' | 'drill';
type Doc = { label: string; file: string; kind: Kind; data: Lesson | SymbolEntry | Drill; ok: boolean };
type Line = { n: number; t: T };
type Lang = 'ml' | 'en';

const LANGS: Lang[] = ['ml', 'en'];
export const MAX_CHARS = 140;

const ASK_EN = /\b(enter|type|input|give|provide|tell|share|send)\b/i;
const SECRET_EN = /\b(pin|otp|password|passcode|aadhaar|aadhar)\b/i;
const NEG_EN = /\b(never|not|nobody|no one)\b|n't\b/i;
const ASK_ML = ['നൽകുക', 'എഴുതുക', 'ടൈപ്പ്', 'പറയുക'];
const SECRET_ML = ['പിൻ', 'ഒടിപി', 'ആധാർ', 'പാസ്വേഡ്', 'പാസ്‌വേഡ്'];
const NEG_ML = ['ഒരിക്കലും', 'പാടില്ല', 'വേണ്ട', 'ചോദിക്കില്ല', 'പങ്കുവെക്കരുത്', 'പങ്കുവയ്ക്കരുത്', 'കൊടുക്കരുത്'];

const walk = (dir: string): string[] => {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((d) => {
      const p = join(dir, d.name);
      if (d.isDirectory()) return walk(p);
      return d.name.endsWith('.json') ? [p] : [];
    });
};

const isCovered = (e: ErrorObject): boolean =>
  e.keyword === 'maxLength' ||
  (e.instancePath.endsWith('/choices') && (e.keyword === 'minItems' || e.keyword === 'maxItems'));

export const schemaErrors = (errs: ErrorObject[] | null | undefined): string[] =>
  (errs ?? [])
    .filter((e) => !isCovered(e))
    .map((e) => `${e.instancePath || '/'} ${e.message ?? 'is invalid'}`);

const asksSecret = (t: T, l: Lang): boolean => {
  const s = t[l];
  if (l === 'en') return SECRET_EN.test(s) && ASK_EN.test(s) && !NEG_EN.test(s);
  return SECRET_ML.some((w) => s.includes(w)) && ASK_ML.some((w) => s.includes(w)) && !NEG_ML.some((w) => s.includes(w));
};

const multi = (s: string): boolean =>
  s.toLowerCase().includes(' and then ') || (s.match(/"[^"]+"/g) ?? []).length > 1 || s.includes('ശേഷം');

export const stepLengthErrors = (label: string, lines: Line[]): string[] =>
  lines.flatMap(({ n, t }) =>
    LANGS.filter((l) => [...t[l]].length > MAX_CHARS).map(
      (l) => `${label}: step ${n} (${l}) is over ${MAX_CHARS} characters`,
    ),
  );

export const secretErrors = (label: string, lines: Line[]): string[] =>
  lines.flatMap(({ n, t }) =>
    LANGS.filter((l) => asksSecret(t, l)).map(
      (l) => `${label}: step ${n} (${l}) asks for a PIN, OTP, password or Aadhaar`,
    ),
  );

export const multiWarnings = (label: string, lines: Line[]): string[] =>
  lines.flatMap(({ n, t }) =>
    LANGS.filter((l) => multi(t[l])).map((l) => `${label}: step ${n} (${l}) may have more than one instruction`),
  );

export const scenarioErrors = (label: string, sc: Lesson['scenario']): string[] => {
  if (!sc) return [];
  const out: string[] = [];
  if (sc.choices.length !== 3) out.push(`${label}: scenario needs exactly 3 choices, has ${sc.choices.length}`);
  if (!sc.choices.some((c) => c.correct)) out.push(`${label}: scenario has no correct choice`);
  return out;
};

export const mediaErrors = (root: string, label: string, paths: string[]): string[] =>
  paths
    .filter((p) => !existsSync(join(root, 'content', p)))
    .map((p) => `${label}: missing file content/${p}`);

export const requiresErrors = (label: string, req: string[] | undefined, ids: Set<string>): string[] =>
  (req ?? []).filter((r) => !ids.has(r)).map((r) => `${label}: requires unknown lesson "${r}"`);

const lessonLines = (l: Lesson): Line[] =>
  (l.steps ?? []).flatMap((s, i) => [s, ...(s.vary ?? [])].map((x) => ({ n: i + 1, t: x.text })));

const lessonMedia = (l: Lesson): string[] =>
  (l.steps ?? []).flatMap((s, i) => [
    ...(s.image ? [s.image] : []),
    ...(s.vary ?? []).flatMap((v) => (v.image ? [v.image] : [])),
    ...(s.audio ? LANGS.map((g) => `audio/${l.id}/${i + 1}.${g}.mp3`) : []),
  ]);

const dupErrors = (docs: Doc[]): string[] => {
  const m = new Map<string, string[]>();
  for (const d of docs) {
    const id = (d.data as { id?: unknown }).id;
    if (typeof id !== 'string') continue;
    m.set(id, [...(m.get(id) ?? []), d.label]);
  }
  return [...m]
    .filter(([, fs]) => fs.length > 1)
    .map(([id, fs]) => `duplicate id "${id}" in ${fs.join(', ')}`);
};

const checkLesson = (root: string, label: string, l: Lesson, ids: Set<string>, res: Res): void => {
  const lines = lessonLines(l);
  res.errors.push(
    ...stepLengthErrors(label, lines),
    ...secretErrors(label, lines),
    ...mediaErrors(root, label, lessonMedia(l)),
    ...scenarioErrors(label, l.scenario),
    ...requiresErrors(label, l.requires, ids),
  );
  if (l.type === 'safety-scenario' && !l.rule) res.errors.push(`${label}: safety-scenario needs a rule`);
  res.warnings.push(...multiWarnings(label, lines));
};

const checkDrill = (label: string, d: Drill, res: Res): void => {
  const lines = d.steps.flatMap((s, i) => [s, ...(s.vary ?? [])].map((x) => ({ n: i + 1, t: x.hint })));
  res.errors.push(...secretErrors(label, lines));
  res.warnings.push(...multiWarnings(label, lines));
};

const checkSymbol = (root: string, label: string, s: SymbolEntry, res: Res): void => {
  res.errors.push(...mediaErrors(root, label, s.screenshot ? [s.screenshot] : []));
};

const checkDoc = (root: string, d: Doc, ids: Set<string>, res: Res): void => {
  if (d.kind === 'lesson') {
    const name = basename(d.file, '.json');
    if (name !== d.data.id) res.errors.push(`${d.label}: id "${d.data.id}" does not match file name "${name}"`);
    checkLesson(root, d.label, d.data as Lesson, ids, res);
  } else if (d.kind === 'drill') {
    const name = basename(d.file, '.json');
    if (name !== d.data.id) res.errors.push(`${d.label}: id "${d.data.id}" does not match file name "${name}"`);
    checkDrill(d.label, d.data as Drill, res);
  } else {
    checkSymbol(root, d.label, d.data as SymbolEntry, res);
  }
  if (d.data.todoReview) res.warnings.push(`todoReview: ${d.data.id} (${d.label})`);
};

const compile = (ajv: Ajv, root: string, name: string): ValidateFunction =>
  ajv.compile(JSON.parse(readFileSync(join(root, 'schemas', name), 'utf8')));

const parseFile = (f: string, label: string, res: Res): { v: unknown } | undefined => {
  try {
    return { v: JSON.parse(readFileSync(f, 'utf8')) };
  } catch {
    res.errors.push(`${label}: invalid JSON`);
    return undefined;
  }
};

const loadDocs = (root: string, res: Res): Doc[] => {
  const ajv = new Ajv({ allErrors: true });
  const v: Record<Kind, ValidateFunction> = {
    lesson: compile(ajv, root, 'lesson.schema.json'),
    symbol: compile(ajv, root, 'symbol.schema.json'),
    drill: compile(ajv, root, 'drill.schema.json'),
  };
  const docs: Doc[] = [];
  const check = (label: string, file: string, kind: Kind, data: unknown): void => {
    v[kind](data);
    const errs = schemaErrors(v[kind].errors);
    res.errors.push(...errs.map((m) => `${label}: ${m}`));
    docs.push({ label, file, kind, data: data as Doc['data'], ok: errs.length === 0 });
  };
  const c = join(root, 'content');
  for (const f of walk(join(c, 'lessons'))) {
    const label = relative(root, f);
    const p = parseFile(f, label, res);
    if (p) check(label, f, 'lesson', p.v);
  }
  for (const f of walk(join(c, 'symbols'))) {
    const label = relative(root, f);
    const p = parseFile(f, label, res);
    if (!p) continue;
    if (!Array.isArray(p.v)) {
      res.errors.push(`${label}: expected an array of symbols`);
      continue;
    }
    p.v.forEach((x, i) => check(`${label}[${i}]`, f, 'symbol', x));
  }
  for (const f of walk(join(c, 'drills'))) {
    const label = relative(root, f);
    const p = parseFile(f, label, res);
    if (p) check(label, f, 'drill', p.v);
  }
  return docs;
};

export const validateAll = (root: string): Res => {
  const res: Res = { errors: [], warnings: [] };
  const docs = loadDocs(root, res);
  res.errors.push(...dupErrors(docs));
  const ids = new Set(docs.filter((d) => d.kind === 'lesson').map((d) => (d.data as Lesson).id));
  for (const d of docs) if (d.ok) checkDoc(root, d, ids, res);
  return res;
};

const main = (): void => {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const { errors, warnings } = validateAll(root);
  warnings.forEach((m) => console.log(`warning: ${m}`));
  errors.forEach((m) => console.log(`error: ${m}`));
  console.log(`${errors.length} error(s), ${warnings.length} warning(s)`);
  process.exit(errors.length ? 1 : 0);
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
