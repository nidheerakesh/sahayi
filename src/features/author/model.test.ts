import { describe, expect, it } from 'vitest';
import sample from '../../../content/lessons/1/l1-phone-buttons.json';
import type { Lesson } from '../../types/content';
import {
  buildLesson,
  emptyDraft,
  extOf,
  fromLesson,
  imageName,
  imagePath,
  makeMark,
  moveItem,
  newStep,
  parseList,
  problems,
  tooLong,
  toPercent,
} from './model';

const good = (): ReturnType<typeof emptyDraft> => {
  const d = emptyDraft();
  return {
    ...d,
    id: 'l1-test-step',
    module: 'basics',
    icon: 'home',
    title: { ml: 'ശീർഷകം', en: 'Title' },
    summary: { ml: 'സംഗ്രഹം', en: 'Summary' },
    steps: [{ ...newStep(), text: { ml: 'അമർത്തുക', en: 'Press it' } }],
  };
};

describe('toPercent', () => {
  const b = { left: 10, top: 20, width: 200, height: 100 };

  it('maps the centre of the box to 50', () => {
    expect(toPercent(110, 70, b)).toEqual({ x: 50, y: 50 });
  });

  it('rounds to one decimal', () => {
    expect(toPercent(10 + 200 / 3, 20 + 100 / 3, b)).toEqual({ x: 33.3, y: 33.3 });
  });

  it('clamps points outside the picture', () => {
    expect(toPercent(-50, 500, b)).toEqual({ x: 0, y: 100 });
  });

  it('returns zero for an empty box', () => {
    expect(toPercent(5, 5, { left: 0, top: 0, width: 0, height: 0 })).toEqual({ x: 0, y: 0 });
  });
});

describe('makeMark', () => {
  it('keeps r only for circles', () => {
    expect(makeMark('circle', { x: 1, y: 2 }, 8)).toEqual({ x: 1, y: 2, r: 8, kind: 'circle' });
    expect(makeMark('arrow', { x: 1, y: 2 }, 8)).toEqual({ x: 1, y: 2, kind: 'arrow' });
  });
});

describe('text length', () => {
  it('flags more than 140 characters', () => {
    expect(tooLong('a'.repeat(140))).toBe(false);
    expect(tooLong('a'.repeat(141))).toBe(true);
  });

  it('counts Malayalam by code point', () => {
    expect(tooLong('ം'.repeat(140))).toBe(false);
    expect(tooLong('ം'.repeat(141))).toBe(true);
  });
});

describe('file helpers', () => {
  it('reads the extension from the name, then the mime type', () => {
    expect(extOf('Shot.PNG')).toBe('png');
    expect(extOf('shot', 'image/svg+xml')).toBe('svg');
    expect(extOf('shot', 'image/webp')).toBe('webp');
  });

  it('builds the content path and the download name', () => {
    expect(imagePath('l1-x', 2, 'png')).toBe('images/l1-x/step2.png');
    expect(imageName('l1-x', 2, 'png')).toBe('l1-x/step2.png');
  });
});

describe('list helpers', () => {
  it('parses a comma list and drops empty items', () => {
    expect(parseList(' l1-a, ,l1-b ,')).toEqual(['l1-a', 'l1-b']);
    expect(parseList('')).toEqual([]);
  });

  it('moves an item up and down and ignores the ends', () => {
    expect(moveItem(['a', 'b', 'c'], 1, -1)).toEqual(['b', 'a', 'c']);
    expect(moveItem(['a', 'b', 'c'], 1, 1)).toEqual(['a', 'c', 'b']);
    expect(moveItem(['a', 'b'], 0, -1)).toEqual(['a', 'b']);
    expect(moveItem(['a', 'b'], 1, 1)).toEqual(['a', 'b']);
  });
});

describe('buildLesson and problems', () => {
  it('produces a schema-valid lesson with todoReview true', () => {
    const l = buildLesson(good());
    expect(problems(l)).toEqual([]);
    expect(l.todoReview).toBe(true);
    expect(l.steps?.[0]).toEqual({ text: { ml: 'അമർത്തുക', en: 'Press it' } });
  });

  it('omits requires when empty and keeps it when given', () => {
    expect(buildLesson(good())).not.toHaveProperty('requires');
    expect(buildLesson({ ...good(), requires: 'l1-a, l1-b' }).requires).toEqual(['l1-a', 'l1-b']);
  });

  it('writes the image path for a loaded picture and keeps an old path otherwise', () => {
    const pic = { file: new File([''], 'a.png'), url: 'blob:x', ext: 'png' };
    const d = good();
    d.steps = [{ ...d.steps[0], pic }, { ...newStep(), image: 'images/l1-test-step/old.png' }];
    const l = buildLesson(d);
    expect(l.steps?.[0].image).toBe('images/l1-test-step/step1.png');
    expect(l.steps?.[1].image).toBe('images/l1-test-step/old.png');
  });

  it('reports a missing id and an over-long step', () => {
    const d = good();
    d.id = '';
    d.steps[0].text.en = 'a'.repeat(141);
    const errs = problems(buildLesson(d));
    expect(errs.some((e) => e.startsWith('/id'))).toBe(true);
    expect(errs.some((e) => e.includes('/steps/0/text/en'))).toBe(true);
  });

  it('reports a non-numeric order', () => {
    expect(problems(buildLesson({ ...good(), order: 'x' })).some((e) => e.startsWith('/order'))).toBe(true);
  });

  it('keeps phone type variants through the draft', () => {
    const l = sample as Lesson;
    const v = { ...l, steps: (l.steps ?? []).map((s, i) => (i ? s : { ...s, vary: [{ nav: 'gestures' as const, text: { ml: 'a', en: 'b' } }] })) };
    expect(buildLesson(fromLesson(v)).steps?.[0].vary).toEqual(v.steps[0].vary);
  });

  it('round trips the sample lesson through the draft', () => {
    const l = sample as Lesson;
    expect(buildLesson(fromLesson(l))).toEqual(l);
    expect(problems(buildLesson(fromLesson(l)))).toEqual([]);
  });
});
