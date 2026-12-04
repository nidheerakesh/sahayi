import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultProgress, defaultSettings, useStore } from '../../store';
import type { Progress } from '../../store';
import { configured, enabled, pull, push, rows, sync } from './sync';

const url = 'https://proj.supabase.co';
const key = 'anon-test-key';

const progress: Progress = {
  lessons: {
    'l1-volume': { opened: 3, done: true, stars: 2, step: 4, reviews: [1], doneAt: 10, lastOpened: 20 },
  },
  challenges: { 'c1': { done: true, confirmed: false } },
  badges: [],
};

const withEnv = (on: boolean) => {
  vi.stubEnv('VITE_SUPABASE_URL', url);
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', key);
  useStore.setState({ settings: { ...defaultSettings, sync: on }, progress });
};

const json = (x: unknown) => new Response(JSON.stringify(x), { status: 200 });

describe('family sync', () => {
  beforeEach(() => {
    useStore.setState({ settings: defaultSettings, progress: defaultProgress });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('is disabled without env vars', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    useStore.setState({ settings: { ...defaultSettings, sync: true }, progress });
    expect(enabled()).toBe(false);
    expect(configured()).toBe(false);
    const f = vi.fn<(u: string, i?: RequestInit) => Promise<Response>>(async () => new Response(null, { status: 201 }));
    vi.stubGlobal('fetch', f);
    await push();
    await pull();
    expect(f).not.toHaveBeenCalled();
  });

  it('is disabled when the sync setting is off', () => {
    withEnv(false);
    expect(configured()).toBe(true);
    expect(enabled()).toBe(false);
  });

  it('is enabled only with the setting and both env vars', () => {
    withEnv(true);
    expect(enabled()).toBe(true);
  });

  it('sends only lesson ids, counters and timestamps', async () => {
    withEnv(true);
    useStore.setState({
      settings: { ...defaultSettings, sync: true, name: 'Secretname', address: 'Streetnine', familyPhone: '919999900001' },
      progress,
    });
    const f = vi.fn<(u: string, i?: RequestInit) => Promise<Response>>(async () => new Response(null, { status: 201 }));
    vi.stubGlobal('fetch', f);
    await push();
    expect(f).toHaveBeenCalledTimes(2);
    const bodies = f.mock.calls.map((c) => String((c[1] as RequestInit).body)).join(' ');
    expect(bodies).not.toContain('Secretname');
    expect(bodies).not.toContain('Streetnine');
    expect(bodies).not.toContain('919999900001');
    const lesson = JSON.parse(String((f.mock.calls[0][1] as RequestInit).body))[0];
    expect(Object.keys(lesson).sort()).toEqual(
      ['device', 'done', 'done_at', 'last_opened', 'lesson_id', 'opened', 'stars', 'updated_at'],
    );
    const ch = JSON.parse(String((f.mock.calls[1][1] as RequestInit).body))[0];
    expect(Object.keys(ch).sort()).toEqual(['challenge_id', 'confirmed', 'device', 'done']);
  });

  it('builds payload rows without step or reviews', () => {
    const r = rows(progress, 'dev-1', 5);
    expect(r.lessons[0]).toEqual({
      device: 'dev-1',
      lesson_id: 'l1-volume',
      opened: 3,
      done: true,
      stars: 2,
      done_at: 10,
      last_opened: 20,
      updated_at: new Date(5).toISOString(),
    });
    expect(r.challenges[0]).toEqual({ device: 'dev-1', challenge_id: 'c1', done: true, confirmed: false });
  });

  it('sends the device header and merge-duplicates preference', async () => {
    withEnv(true);
    const f = vi.fn<(u: string, i?: RequestInit) => Promise<Response>>(async () => new Response(null, { status: 201 }));
    vi.stubGlobal('fetch', f);
    await push();
    const [u, init] = f.mock.calls[0] as [string, RequestInit];
    expect(u).toContain('/rest/v1/progress');
    const h = init.headers as Record<string, string>;
    expect(h['x-device']).toMatch(/^[0-9a-f-]{36}$/);
    expect(h.Prefer).toBe('resolution=merge-duplicates');
    expect(h.apikey).toBe(key);
  });

  it('swallows network and server failures', async () => {
    withEnv(true);
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    await expect(push()).resolves.toBeUndefined();
    await expect(pull()).resolves.toBeUndefined();
    vi.stubGlobal('fetch', vi.fn(async () => new Response('bad', { status: 500 })));
    await expect(sync()).resolves.toBeUndefined();
  });

  it('applies confirmed challenges from the server', async () => {
    withEnv(true);
    useStore.setState({
      progress: { ...progress, challenges: { c1: { done: true, confirmed: false }, c2: { done: false, confirmed: false } } },
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(async (u: string) =>
        u.includes('/rest/v1/challenges')
          ? json([
              { challenge_id: 'c1', confirmed: true },
              { challenge_id: 'c2', confirmed: false },
            ])
          : json([]),
      ),
    );
    await pull();
    const c = useStore.getState().progress.challenges;
    expect(c.c1).toEqual({ done: true, confirmed: true });
    expect(c.c2.confirmed).toBe(false);
  });
});
