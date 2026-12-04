import { afterEach, describe, expect, it, vi } from 'vitest';
import { lessonsByLevel } from '../../lib/content';
import { addCode, confirm, deviceLevels, devicesOf, getCodes, load, parseCode, postNotice, setCodes, stuck } from './admin';
import type { ProgRow } from './admin';

const url = 'https://proj.supabase.co';
const key = 'anon-test-key';

const row = (p: Partial<ProgRow>): ProgRow => ({
  device: 'dev-1',
  lesson_id: 'x',
  opened: 0,
  done: false,
  stars: 0,
  done_at: null,
  last_opened: null,
  updated_at: '2026-01-01T00:00:00Z',
  ...p,
});

const env = () => {
  vi.stubEnv('VITE_SUPABASE_URL', url);
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', key);
};

describe('family admin helpers', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    sessionStorage.clear();
    localStorage.clear();
  });

  it('flags lessons opened more than twice and not done', () => {
    const rows = [
      row({ lesson_id: 'a', opened: 3, done: false }),
      row({ lesson_id: 'b', opened: 2, done: false }),
      row({ lesson_id: 'c', opened: 5, done: true }),
      row({ lesson_id: 'd', opened: 1, done: false }),
    ];
    expect(stuck(rows).map((r) => r.lesson_id)).toEqual(['a']);
  });

  it('counts done lessons per level for one device', () => {
    const first = lessonsByLevel(1)[0];
    const rows = [
      row({ lesson_id: first.id, done: true }),
      row({ lesson_id: first.id, device: 'dev-2', done: true }),
    ];
    const lv = deviceLevels(rows, 'dev-1');
    expect(lv[0]).toEqual({ level: 1, done: 1, total: lessonsByLevel(1).length });
    expect(lv[1].done).toBe(0);
    expect(devicesOf(rows)).toEqual(['dev-1', 'dev-2']);
  });

  const A = '0f8fad5b-d9cb-469f-a165-70867728950e';
  const B = '7c9e6679-7425-40de-944b-e07fc1f90ae7';

  it('confirm sends a PATCH with the device code as x-device', async () => {
    env();
    const f = vi.fn<(u: string, i?: RequestInit) => Promise<Response>>(async () => new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', f);
    await confirm(A, 'l1-phone-buttons');
    const [u, init] = f.mock.calls[0] as [string, RequestInit];
    expect(u).toBe(`${url}/rest/v1/challenges?device=eq.${A}&challenge_id=eq.l1-phone-buttons`);
    expect(init.method).toBe('PATCH');
    expect(init.body).toBe('{"confirmed":true}');
    const h = init.headers as Record<string, string>;
    expect(h['x-device']).toBe(A);
    expect(h.authorization).toBe(`Bearer ${key}`);
    expect(h.apikey).toBe(key);
  });

  it('confirm rejects on a server error', async () => {
    env();
    vi.stubGlobal('fetch', vi.fn(async () => new Response('no', { status: 403 })));
    await expect(confirm(A, 'c1')).rejects.toThrow('403');
  });

  it('reads a code from a full family link or a bare code', () => {
    expect(parseCode(`https://x.test/sahayi/#/family?code=${A.toUpperCase()}`)).toBe(A);
    expect(parseCode(` ${A} `)).toBe(A);
    expect(parseCode('not a code')).toBeNull();
  });

  it('keeps paired codes in localStorage without duplicates', () => {
    expect(getCodes()).toEqual([]);
    addCode(A);
    addCode(B);
    expect(addCode(A)).toEqual([A, B]);
    expect(getCodes()).toEqual([A, B]);
    setCodes([]);
    expect(localStorage.getItem('sahayi-family-codes')).toBeNull();
  });

  it('ignores stored values that are not codes', () => {
    localStorage.setItem('sahayi-family-codes', JSON.stringify([A, 'x', 3]));
    expect(getCodes()).toEqual([A]);
    localStorage.setItem('sahayi-family-codes', '{bad');
    expect(getCodes()).toEqual([]);
  });

  it('loads each phone with its own code and merges the rows', async () => {
    env();
    const f = vi.fn<(u: string, i?: RequestInit) => Promise<Response>>(async (u, i) => {
      const d = (i?.headers as Record<string, string>)['x-device'];
      const body = u.includes('progress') ? [row({ device: d })] : [];
      return new Response(JSON.stringify(body), { status: 200 });
    });
    vi.stubGlobal('fetch', f);
    const d = await load([A, B]);
    expect(devicesOf(d.progress)).toEqual([A, B]);
    expect(f).toHaveBeenCalledTimes(4);
  });

  it('posts one notice per paired phone', async () => {
    env();
    const f = vi.fn<(u: string, i?: RequestInit) => Promise<Response>>(async () => new Response(null, { status: 201 }));
    vi.stubGlobal('fetch', f);
    await postNotice([A, B], 'ml', 'en');
    expect(f).toHaveBeenCalledTimes(2);
    const [, init] = f.mock.calls[1] as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toEqual({ device: B, text_ml: 'ml', text_en: 'en' });
    expect((init.headers as Record<string, string>)['x-device']).toBe(B);
  });
});
