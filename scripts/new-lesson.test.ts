import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import { afterEach, describe, expect, it } from 'vitest';
import { buildLesson, nextOrder, type Input } from './new-lesson';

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
