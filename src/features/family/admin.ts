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

const codesKey = 'sahayi-family-codes';
const levels = [1, 2, 3, 4, 5];
const uuid = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

const cfg = () => {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  return url && key ? { url, key } : undefined;
};

export const parseCode = (s: string): string | null => s.match(uuid)?.[0].toLowerCase() ?? null;

export const getCodes = (): string[] => {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(codesKey) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && parseCode(x) === x) : [];
  } catch {
    return [];
  }
};

export const setCodes = (c: string[]) => {
  try {
    if (c.length) localStorage.setItem(codesKey, JSON.stringify(c));
    else localStorage.removeItem(codesKey);
  } catch {
    return;
  }
};

export const addCode = (c: string): string[] => {
  const cur = getCodes();
  const res = cur.includes(c) ? cur : [...cur, c];
  setCodes(res);
  return res;
};

const req = async (path: string, init: RequestInit, code: string) => {
  const c = cfg();
  if (!c) throw new Error('config');
  const r = await fetch(`${c.url}${path}`, {
    ...init,
    headers: {
      apikey: c.key,
      authorization: `Bearer ${c.key}`,
      'x-device': code,
      'content-type': 'application/json',
      ...(init.headers as Record<string, string> | undefined),
    },
  });
  if (!r.ok) throw new Error(String(r.status));
  return r;
};

const loadOne = async (code: string): Promise<Data> => {
  const cols = 'device,lesson_id,opened,done,stars,done_at,last_opened,updated_at';
  const [p, c] = await Promise.all([
    req(`/rest/v1/progress?select=${cols}`, {}, code).then((r) => r.json()),
    req('/rest/v1/challenges?select=device,challenge_id,done,confirmed', {}, code).then((r) => r.json()),
  ]);
  return { progress: p as ProgRow[], challenges: c as ChRow[] };
};

export const load = async (codes: string[]): Promise<Data> => {
  const all = await Promise.all(codes.map(loadOne));
  return { progress: all.flatMap((d) => d.progress), challenges: all.flatMap((d) => d.challenges) };
};

export const stuck = (rows: ProgRow[]): ProgRow[] => rows.filter((r) => r.opened > 2 && !r.done);

export const deviceLevels = (rows: ProgRow[], dev: string) =>
  levels.map((level) => ({
    level,
    done: rows.filter((r) => r.device === dev && r.done && lessonById(r.lesson_id)?.level === level).length,
    total: lessonsByLevel(level).length,
  }));

export const devicesOf = (rows: ProgRow[]): string[] => [...new Set(rows.map((r) => r.device))];

export const confirm = (device: string, id: string) =>
  req(
    `/rest/v1/challenges?device=eq.${encodeURIComponent(device)}&challenge_id=eq.${encodeURIComponent(id)}`,
    { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ confirmed: true }) },
    device,
  ).then(() => undefined);

export const postNotice = (codes: string[], text_ml: string, text_en: string) =>
  Promise.all(
    codes.map((device) =>
      req(
        '/rest/v1/notices',
        { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ device, text_ml, text_en }) },
        device,
      ),
    ),
  ).then(() => undefined);
