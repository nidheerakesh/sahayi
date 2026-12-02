import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import { afterEach, describe, expect, it } from 'vitest';
import { buildLesson, createLesson, nextOrder, type Input } from './new-lesson';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dirs: string[] = [];

afterEach(() => {
  while (dirs.length) rmSync(dirs.pop()!, { recursive: true, force: true });
});

const inp = (over: Partial<Input> = {}): Input => ({
  level: 1,
  id: 'l1-foo',
  type: 'guide',
  module: 'basics',
  titleEn: 'Foo',
  titleMl: 'ഫൂ',
  ...over,
});

const schemaOk = (lesson: unknown): string[] => {
  const ajv = new Ajv({ allErrors: true });
  const v = ajv.compile(JSON.parse(readFileSync(join(repo, 'schemas', 'lesson.schema.json'), 'utf8')));
  return v(lesson) ? [] : (v.errors ?? []).map((e) => `${e.instancePath} ${e.message}`);
};

describe('nextOrder', () => {
  it('starts at 1 when the level is empty', () => {
    expect(nextOrder([])).toBe(1);
  });

  it('returns max plus one, not count plus one', () => {
    expect(nextOrder([1, 5, 3])).toBe(6);
  });
});

describe('buildLesson', () => {
  it('builds a guide with one placeholder step and todoReview', () => {
    const l = buildLesson(inp(), 2);
    expect(l).toMatchObject({ id: 'l1-foo', level: 1, module: 'basics', order: 2, icon: 'school', todoReview: true });
    expect(l.title).toEqual({ ml: 'ഫൂ', en: 'Foo' });
    expect(l.steps).toHaveLength(1);
    expect(l).not.toHaveProperty('scenario');
    expect(l).not.toHaveProperty('quiz');
    expect(schemaOk(l)).toEqual([]);
  });

  it('builds a safety-scenario with 3 choices, one correct, and a rule', () => {
    const l = buildLesson(inp({ type: 'safety-scenario' }), 1) as { scenario: { choices: { correct: boolean }[] } };
    expect(l.scenario.choices).toHaveLength(3);
    expect(l.scenario.choices.filter((c) => c.correct)).toHaveLength(1);
    expect(l).toHaveProperty('rule');
    expect(l).not.toHaveProperty('steps');
    expect(schemaOk(l)).toEqual([]);
  });

  it('builds a symbol-quiz with an empty symbol list', () => {
    const l = buildLesson(inp({ type: 'symbol-quiz' }), 1);
    expect(l.quiz).toEqual({ symbols: [] });
    expect(schemaOk(l)).toEqual([]);
  });

  it('passes the schema for review and challenge too', () => {
    for (const type of ['review', 'challenge']) {
      expect(schemaOk(buildLesson(inp({ type }), 1))).toEqual([]);
    }
  });
});

const mk = (files: Record<string, unknown> = {}): string => {
  const root = mkdtempSync(join(tmpdir(), 'sahayi-newlesson-'));
  dirs.push(root);
  cpSync(join(repo, 'schemas'), join(root, 'schemas'), { recursive: true });
  for (const [p, v] of Object.entries(files)) {
    const f = join(root, 'content', 'lessons', p);
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, JSON.stringify(v));
  }
  return root;
};

const read = (root: string, lv: number, id: string) =>
  JSON.parse(readFileSync(join(root, 'content', 'lessons', String(lv), `${id}.json`), 'utf8'));

describe('createLesson', () => {
  it('writes into the level folder with order after the max in that level', () => {
    const root = mk({
      '1/l1-a.json': { id: 'l1-a', order: 1 },
      '1/l1-b.json': { id: 'l1-b', order: 4 },
      '2/l2-a.json': { id: 'l2-a', order: 9 },
    });
    const file = createLesson(root, inp());
    expect(file).toBe(join(root, 'content', 'lessons', '1', 'l1-foo.json'));
    const l = read(root, 1, 'l1-foo');
    expect(l.order).toBe(5);
    expect(l.todoReview).toBe(true);
    expect(l.icon).toBe('school');
    expect(readFileSync(file, 'utf8').endsWith('\n')).toBe(true);
  });

  it('starts at order 1 in an empty level and creates the folder', () => {
    const root = mk();
    createLesson(root, inp({ level: 3, id: 'l3-x' }));
    expect(read(root, 3, 'l3-x').order).toBe(1);
  });

  it('refuses an id already used in another level folder', () => {
    const root = mk({ '3/l1-foo.json': { id: 'l1-foo', order: 1 } });
    expect(() => createLesson(root, inp())).toThrow('duplicate id "l1-foo"');
    expect(existsSync(join(root, 'content', 'lessons', '1', 'l1-foo.json'))).toBe(false);
  });

  it('refuses an id whose file name is taken even if the id field differs', () => {
    const root = mk({ '1/l1-foo.json': { id: 'other', order: 1 } });
    expect(() => createLesson(root, inp())).toThrow('duplicate id "l1-foo"');
  });

  it('refuses ids outside the pattern or for another level', () => {
    const root = mk();
    for (const id of ['L1-foo', 'l6-foo', 'foo', 'l1-', 'l2-foo']) {
      expect(() => createLesson(root, inp({ id }))).toThrow('id must look like');
    }
  });

  it('refuses an id the schema rejects', () => {
    expect(() => createLesson(mk(), inp({ id: 'l1--x' }))).toThrow('schema:');
  });

  it('refuses a bad level, type or missing title', () => {
    const root = mk();
    expect(() => createLesson(root, inp({ level: 6 }))).toThrow('level must be 1 to 5');
    expect(() => createLesson(root, inp({ type: 'quiz' }))).toThrow('type must be one of');
    expect(() => createLesson(root, inp({ titleEn: '' }))).toThrow('required');
  });
});
