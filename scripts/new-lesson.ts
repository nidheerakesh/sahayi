import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import Ajv from 'ajv';

export const TYPES = ['guide', 'symbol-quiz', 'challenge', 'safety-scenario', 'review'];
const ID_RE = /^l[1-5]-[a-z0-9-]+$/;

const PH_EN = 'Add the first step here.';
const PH_ML = 'ആദ്യ ഘട്ടം ഇവിടെ ചേർക്കുക.';

export type Input = { level: number; id: string; type: string; module: string; titleEn: string; titleMl: string };
export type Lesson = Record<string, unknown>;

const tx = (ml: string, en: string) => ({ ml, en });

export const nextOrder = (orders: number[]): number => (orders.length ? Math.max(...orders) + 1 : 1);

const ph = () => tx(PH_ML, PH_EN);

const scenario = () => ({
  kind: 'sms',
  from: ph(),
  message: ph(),
  choices: [
    { text: ph(), correct: true, feedback: ph() },
    { text: ph(), correct: false, feedback: ph() },
    { text: ph(), correct: false, feedback: ph() },
  ],
});

const body = (type: string): Lesson => {
  if (type === 'symbol-quiz') return { quiz: { symbols: [] } };
  if (type === 'safety-scenario') return { rule: ph(), scenario: scenario() };
  return { steps: [{ text: ph() }] };
};

export const buildLesson = (inp: Input, order: number): Lesson => ({
  id: inp.id,
  level: inp.level,
  module: inp.module,
  order,
  type: inp.type,
  title: tx(inp.titleMl, inp.titleEn),
  summary: ph(),
  icon: 'school',
  todoReview: true,
  ...body(inp.type),
});

type Entry = { level: number; id: string; file: string; order: number };

export const readEntries = (root: string): Entry[] => {
  const dir = join(root, 'content', 'lessons');
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((lv) =>
    readdirSync(join(dir, lv))
      .filter((f) => f.endsWith('.json'))
      .map((f) => {
        const d = JSON.parse(readFileSync(join(dir, lv, f), 'utf8'));
        return { level: Number(lv), id: d.id, file: f.slice(0, -5), order: d.order };
      }),
  );
};

const schemaErrors = (root: string, lesson: Lesson): string[] => {
  const v = new Ajv({ allErrors: true }).compile(
    JSON.parse(readFileSync(join(root, 'schemas', 'lesson.schema.json'), 'utf8')),
  );
  return v(lesson) ? [] : (v.errors ?? []).map((e) => `${e.instancePath || '/'} ${e.message}`);
};

export const createLesson = (root: string, inp: Input): string => {
  if (!Number.isInteger(inp.level) || inp.level < 1 || inp.level > 5) throw new Error('level must be 1 to 5');
  if (!ID_RE.test(inp.id) || !inp.id.startsWith(`l${inp.level}-`)) {
    throw new Error(`id must look like l${inp.level}-name (lowercase, digits, hyphens)`);
  }
  if (!TYPES.includes(inp.type)) throw new Error(`type must be one of: ${TYPES.join(', ')}`);
  if (!inp.module || !inp.titleEn || !inp.titleMl) throw new Error('module, title-en and title-ml are required');
  const all = readEntries(root);
  if (all.some((e) => e.id === inp.id || e.file === inp.id)) throw new Error(`duplicate id "${inp.id}"`);
  const order = nextOrder(all.filter((e) => e.level === inp.level).map((e) => e.order));
  const lesson = buildLesson(inp, order);
  const errs = schemaErrors(root, lesson);
  if (errs.length) throw new Error(`schema: ${errs.join('; ')}`);
  const dir = join(root, 'content', 'lessons', String(inp.level));
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${inp.id}.json`);
  writeFileSync(file, JSON.stringify(lesson, null, 2) + '\n');
  return file;
};

const opts = {
  level: { type: 'string' },
  id: { type: 'string' },
  type: { type: 'string' },
  module: { type: 'string' },
  'title-en': { type: 'string' },
  'title-ml': { type: 'string' },
} as const;

const ask = (rl: ReturnType<typeof createInterface>, label: string, given?: string): Promise<string> => {
  if (given !== undefined) return Promise.resolve(given.trim());
  return new Promise((res, rej) => {
    rl.once('close', () => rej(new Error('input ended before all values were given')));
    rl.question(`${label}: `).then((a) => res(a.trim()), rej);
  });
};

const main = async (): Promise<void> => {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const { values: v } = parseArgs({ options: opts, strict: true });
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const inp: Input = {
      level: Number(await ask(rl, 'Level (1-5)', v.level)),
      id: await ask(rl, 'Id (e.g. l1-volume-buttons)', v.id),
      type: await ask(rl, `Type (${TYPES.join(', ')})`, v.type),
      module: await ask(rl, 'Module (e.g. basics)', v.module),
      titleEn: await ask(rl, 'Title (English)', v['title-en']),
      titleMl: await ask(rl, 'Title (Malayalam)', v['title-ml']),
    };
    console.log(`wrote ${createLesson(root, inp)}`);
  } catch (e) {
    console.error(`error: ${(e as Error).message}`);
    process.exitCode = 1;
  } finally {
    rl.close();
  }
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) void main();
