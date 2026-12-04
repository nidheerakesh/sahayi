import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Feature from './index';
import { helpMessage, lastLesson, waUrl } from './model';
import { defaultProgress, defaultSettings, emptyLesson, useStore } from '../../store';
import type { Lesson } from '../../types/content';

const mk = (id: string): Lesson => ({
  id,
  level: 1,
  module: 'm',
  order: 1,
  type: 'guide',
  title: { ml: `ml-${id}`, en: `Title ${id}` },
  summary: { ml: 's', en: 's' },
  icon: 'school',
});

const go = () =>
  render(
    <MemoryRouter>
      <Feature />
    </MemoryRouter>,
  );

beforeEach(() => {
  useStore.setState({ settings: { ...defaultSettings, lang: 'en' }, progress: defaultProgress });
});

afterEach(cleanup);

describe('wa.me url', () => {
  it('builds and encodes the message', () => {
    const u = waUrl('919876543210', 'Hello & "hi"\nI am on: Home');
    expect(u).toBe('https://wa.me/919876543210?text=Hello%20%26%20%22hi%22%0AI%20am%20on%3A%20Home');
  });

  it('keeps digits only in the number', () => {
    expect(waUrl('+91 98765-43210', 'x')).toBe('https://wa.me/919876543210?text=x');
  });

  it('encodes Malayalam text', () => {
    const u = waUrl('1', 'ഹോം');
    expect(decodeURIComponent(u.split('text=')[1])).toBe('ഹോം');
  });
});

describe('help message', () => {
  it('names Home when no lesson was opened', () => {
    expect(helpMessage(['en'])).toBe('Hello, I need help with Sahayi. I am on: Home');
  });

  it('names the lesson title in each active language', () => {
    const m = helpMessage(['ml', 'en'], mk('a'));
    expect(m.split('\n')).toHaveLength(2);
    expect(m).toContain('ml-a');
    expect(m).toContain('Title a');
  });
});

describe('last lesson', () => {
  const all = [mk('a'), mk('b'), mk('c')];
  const p = (lastOpened: number, done = false) => ({ ...emptyLesson(), opened: 1, lastOpened, done });

  it('is undefined when nothing was opened', () => {
    expect(lastLesson({}, all)).toBeUndefined();
  });

  it('picks the most recently opened', () => {
    expect(lastLesson({ a: p(5), b: p(9), c: p(7) }, all)?.id).toBe('b');
  });

  it('falls back to the first not-done lesson on a tie', () => {
    expect(lastLesson({ a: p(1, true), b: p(1), c: p(1) }, all)?.id).toBe('b');
  });

  it('ignores lessons that are not in the content', () => {
    expect(lastLesson({ zz: p(99), a: p(2) }, all)?.id).toBe('a');
  });
});

describe('help screen', () => {
  it('opens WhatsApp in a new tab with the family number', () => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'en', familyPhone: '919876543210' } });
    go();
    const a = screen.getByTestId('ask');
    expect(a).toHaveAttribute('target', '_blank');
    expect(a.getAttribute('rel')).toContain('noopener');
    expect(a.getAttribute('href')).toBe(
      'https://wa.me/919876543210?text=Hello%2C%20I%20need%20help%20with%20Sahayi.%20I%20am%20on%3A%20Home',
    );
  });

  it('explains and links to Settings when no number is set', () => {
    go();
    expect(screen.queryByTestId('ask')).toBeNull();
    expect(screen.getByText(/No family number is saved yet/)).toBeInTheDocument();
    expect(screen.getByTestId('to-settings').closest('a')).toHaveAttribute('href', '/settings');
  });

  it('links to the screen share lesson', () => {
    go();
    expect(screen.getByTestId('share').closest('a')).toHaveAttribute('href', '/lesson/l2-whatsapp-share-screen');
  });
});
