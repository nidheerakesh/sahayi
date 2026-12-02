export const TYPES = ['guide', 'symbol-quiz', 'challenge', 'safety-scenario', 'review'];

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
