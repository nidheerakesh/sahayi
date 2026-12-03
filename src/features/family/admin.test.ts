import { afterEach, describe, expect, it, vi } from 'vitest';
import { lessonsByLevel } from '../../lib/content';
import { confirm, deviceLevels, devicesOf, getToken, login, setToken, stuck } from './admin';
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

  it('confirm sends a PATCH that sets confirmed true for one challenge', async () => {
    env();
    const f = vi.fn<(u: string, i?: RequestInit) => Promise<Response>>(async () => new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', f);
    await confirm('tok-1', 'dev-1', 'l1-phone-buttons');
    const [u, init] = f.mock.calls[0] as [string, RequestInit];
    expect(u).toBe(`${url}/rest/v1/challenges?device=eq.dev-1&challenge_id=eq.l1-phone-buttons`);
    expect(init.method).toBe('PATCH');
    expect(init.body).toBe('{"confirmed":true}');
    const h = init.headers as Record<string, string>;
    expect(h.authorization).toBe('Bearer tok-1');
    expect(h.apikey).toBe(key);
  });

  it('confirm rejects on a server error', async () => {
    env();
    vi.stubGlobal('fetch', vi.fn(async () => new Response('no', { status: 403 })));
    await expect(confirm('tok-1', 'dev-1', 'c1')).rejects.toThrow('403');
  });

  it('login posts email and password and returns the access token', async () => {
    env();
    const f = vi.fn<(u: string, i?: RequestInit) => Promise<Response>>(
      async () => new Response(JSON.stringify({ access_token: 'tok-9' }), { status: 200 }),
    );
    vi.stubGlobal('fetch', f);
    const t = await login('admin@example.test', 'pw-test');
    expect(t).toBe('tok-9');
    const [u, init] = f.mock.calls[0] as [string, RequestInit];
    expect(u).toBe(`${url}/auth/v1/token?grant_type=password`);
    expect(JSON.parse(String(init.body))).toEqual({ email: 'admin@example.test', password: 'pw-test' });
  });

  it('keeps the token in sessionStorage only', () => {
    setToken('tok-secret');
    expect(getToken()).toBe('tok-secret');
    expect(sessionStorage.length).toBe(1);
    expect(localStorage.length).toBe(0);
    setToken(null);
    expect(getToken()).toBeNull();
  });
});
