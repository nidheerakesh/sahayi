import Ajv from 'ajv';
import type { ErrorObject } from 'ajv';
import schema from '../../../schemas/lesson.schema.json';
import type { Lesson, LessonType, Mark, Step, T, Variant } from '../../types/content';

export const maxChars = 140;
export const types: LessonType[] = ['guide', 'symbol-quiz', 'challenge', 'safety-scenario', 'review'];
export const exts = ['svg', 'png', 'jpg', 'jpeg', 'webp'];

export type Pic = { file: File; url: string; ext: string };
export type StepDraft = { k: string; text: T; why: T; mark?: Mark; image?: string; pic?: Pic; vary?: Variant[] };
export type Draft = {
  id: string;
  level: Lesson['level'];
  module: string;
  order: string;
  type: LessonType;
  icon: string;
  title: T;
  summary: T;
  requires: string;
  steps: StepDraft[];
};
export type Box = { left: number; top: number; width: number; height: number };

const ajv = new Ajv({ allErrors: true });
const check = ajv.compile(schema);

let seq = 0;

export const newStep = (): StepDraft => ({ k: String(++seq), text: { ml: '', en: '' }, why: { ml: '', en: '' } });

export const emptyDraft = (): Draft => ({
  id: '',
  level: 1,
  module: '',
  order: '1',
  type: 'guide',
  icon: '',
  title: { ml: '', en: '' },
  summary: { ml: '', en: '' },
  requires: '',
  steps: [],
});

export const count = (s: string): number => [...s].length;

export const tooLong = (s: string): boolean => count(s) > maxChars;

export const imagePath = (id: string, n: number, ext: string): string => `images/${id}/step${n}.${ext}`;

export const imageName = (id: string, n: number, ext: string): string => `${id}/step${n}.${ext}`;

export const extOf = (name: string, mime = ''): string => {
  const m = /\.([a-z0-9]+)$/i.exec(name);
  return m ? m[1].toLowerCase() : (mime.split('/')[1] ?? '').split('+')[0];
};

const pct = (v: number): number => Math.round(Math.max(0, Math.min(100, v)) * 10) / 10;

export const toPercent = (cx: number, cy: number, b: Box): { x: number; y: number } => {
  if (b.width <= 0 || b.height <= 0) return { x: 0, y: 0 };
  return { x: pct(((cx - b.left) / b.width) * 100), y: pct(((cy - b.top) / b.height) * 100) };
};

export const makeMark = (kind: Mark['kind'], p: { x: number; y: number }, r: number): Mark =>
  kind === 'circle' ? { x: p.x, y: p.y, r, kind } : { x: p.x, y: p.y, kind };

export const parseList = (s: string): string[] =>
  s
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);

export const moveItem = <A>(xs: A[], i: number, d: -1 | 1): A[] => {
  const j = i + d;
  if (j < 0 || j >= xs.length) return xs;
  const out = xs.slice();
  [out[i], out[j]] = [out[j], out[i]];
  return out;
};

const stepOut = (id: string, s: StepDraft, n: number): Step => {
  const out: Step = { text: { ml: s.text.ml, en: s.text.en } };
  if (s.pic) out.image = imagePath(id, n, s.pic.ext);
  else if (s.image) out.image = s.image;
  if (s.mark) out.mark = s.mark;
  if (s.why.ml || s.why.en) out.why = { ml: s.why.ml, en: s.why.en };
  if (s.vary?.length) out.vary = s.vary;
  return out;
};

export const buildLesson = (d: Draft): Lesson => {
  const req = parseList(d.requires);
  return {
    id: d.id,
    level: d.level,
    module: d.module,
    order: Number(d.order),
    type: d.type,
    title: { ml: d.title.ml, en: d.title.en },
    summary: { ml: d.summary.ml, en: d.summary.en },
    icon: d.icon,
    ...(req.length ? { requires: req } : {}),
    todoReview: true,
    steps: d.steps.map((s, i) => stepOut(d.id, s, i + 1)),
  };
};

const msg = (e: ErrorObject): string => `${e.instancePath || '/'} ${e.message ?? 'is invalid'}`;

export const problems = (v: unknown): string[] => {
  if (check(JSON.parse(JSON.stringify(v)))) return [];
  return (check.errors ?? []).map(msg);
};

export const fromLesson = (l: Lesson): Draft => ({
  id: l.id,
  level: l.level,
  module: l.module,
  order: String(l.order),
  type: l.type,
  icon: l.icon,
  title: { ml: l.title.ml, en: l.title.en },
  summary: { ml: l.summary.ml, en: l.summary.en },
  requires: (l.requires ?? []).join(', '),
  steps: (l.steps ?? []).map((s) => ({
    k: String(++seq),
    text: { ml: s.text.ml, en: s.text.en },
    why: s.why ? { ml: s.why.ml, en: s.why.en } : { ml: '', en: '' },
    mark: s.mark,
    image: s.image,
    vary: s.vary,
  })),
});
