import { lessonById, lessonsByLevel } from '../../lib/content';

export type ProgRow = {
  device: string;
  lesson_id: string;
  opened: number;
  done: boolean;
  stars: number;
  done_at: number | null;
  last_opened: number | null;
  updated_at: string;
};

export type ChRow = { device: string; challenge_id: string; done: boolean; confirmed: boolean };

export type Data = { progress: ProgRow[]; challenges: ChRow[] };

const tokenKey = 'sahayi-family-token';
const levels = [1, 2, 3, 4, 5];

const cfg = () => {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  return url && key ? { url, key } : undefined;
};

export const getToken = (): string | null => {
  try {
    return sessionStorage.getItem(tokenKey);
  } catch {
    return null;
  }
};

export const setToken = (t: string | null) => {
  try {
    if (t) sessionStorage.setItem(tokenKey, t);
    else sessionStorage.removeItem(tokenKey);
  } catch {
    return;
  }
};

const req = async (path: string, init: RequestInit, token: string) => {
  const c = cfg();
  if (!c) throw new Error('config');
  const r = await fetch(`${c.url}${path}`, {
    ...init,
    headers: {
      apikey: c.key,
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
      ...(init.headers as Record<string, string> | undefined),
    },
  });
  if (!r.ok) throw new Error(String(r.status));
  return r;
};

export const login = async (email: string, password: string): Promise<string> => {
  const c = cfg();
  if (!c) throw new Error('config');
  const r = await fetch(`${c.url}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: c.key, 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!r.ok) throw new Error(String(r.status));
  const j = (await r.json()) as { access_token?: string };
  if (!j.access_token) throw new Error('token');
  return j.access_token;
};

export const load = async (token: string): Promise<Data> => {
  const cols = 'device,lesson_id,opened,done,stars,done_at,last_opened,updated_at';
  const [p, c] = await Promise.all([
    req(`/rest/v1/progress?select=${cols}`, {}, token).then((r) => r.json()),
    req('/rest/v1/challenges?select=device,challenge_id,done,confirmed', {}, token).then((r) => r.json()),
  ]);
  return { progress: p as ProgRow[], challenges: c as ChRow[] };
};

export const stuck = (rows: ProgRow[]): ProgRow[] => rows.filter((r) => r.opened > 2 && !r.done);

export const deviceLevels = (rows: ProgRow[], dev: string) =>
  levels.map((level) => ({
    level,
    done: rows.filter((r) => r.device === dev && r.done && lessonById(r.lesson_id)?.level === level).length,
    total: lessonsByLevel(level).length,
  }));

export const devicesOf = (rows: ProgRow[]): string[] => [...new Set(rows.map((r) => r.device))];

export const confirm = (token: string, device: string, id: string) =>
  req(
    `/rest/v1/challenges?device=eq.${encodeURIComponent(device)}&challenge_id=eq.${encodeURIComponent(id)}`,
    { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ confirmed: true }) },
    token,
  ).then(() => undefined);

export const postNotice = (token: string, text_ml: string, text_en: string) =>
  req(
    '/rest/v1/notices',
    { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ text_ml, text_en }) },
    token,
  ).then(() => undefined);
