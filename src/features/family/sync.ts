import { useEffect, useSyncExternalStore } from 'react';
import { useStore } from '../../store';
import type { Progress } from '../../store';
import { deviceId } from './device';

export type Notice = { id: string; text_ml: string; text_en: string; created_at: string };

type Cfg = { url: string; key: string };

const cfg = (): Cfg | undefined => {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  return url && key ? { url, key } : undefined;
};

const active = (): Cfg | undefined => (useStore.getState().settings.sync ? cfg() : undefined);

export const configured = (): boolean => !!cfg();

export const enabled = (): boolean => !!active();

export const rows = (p: Progress, dev: string, now = Date.now()) => ({
  lessons: Object.entries(p.lessons).map(([id, l]) => ({
    device: dev,
    lesson_id: id,
    opened: l.opened,
    done: l.done,
    stars: l.stars,
    done_at: l.doneAt ?? null,
    last_opened: l.lastOpened ?? null,
    updated_at: new Date(now).toISOString(),
  })),
  challenges: Object.entries(p.challenges).map(([id, c]) => ({
    device: dev,
    challenge_id: id,
    done: c.done,
    confirmed: c.confirmed,
  })),
});

const call = (c: Cfg, path: string, init: RequestInit = {}) =>
  fetch(`${c.url}${path}`, {
    ...init,
    headers: {
      apikey: c.key,
      authorization: `Bearer ${c.key}`,
      'x-device': deviceId(),
      'content-type': 'application/json',
      ...(init.headers as Record<string, string> | undefined),
    },
  }).then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r;
  });

const guard = (f: () => Promise<void>) => f().catch(() => undefined);

const upsert = (c: Cfg, path: string, body: unknown[]) =>
  body.length
    ? call(c, `/rest/v1/${path}`, {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify(body),
      })
    : Promise.resolve();

export const push = () =>
  guard(async () => {
    const c = active();
    if (!c) return;
    const r = rows(useStore.getState().progress, deviceId());
    await upsert(c, 'progress?on_conflict=device,lesson_id', r.lessons);
    await upsert(c, 'challenges?on_conflict=device,challenge_id', r.challenges);
  });

const applyConfirmed = async (c: Cfg) => {
  const r = await call(c, `/rest/v1/challenges?device=eq.${deviceId()}&select=challenge_id,confirmed`);
  const list = (await r.json()) as { challenge_id: string; confirmed: boolean }[];
  const st = useStore.getState();
  for (const x of list) {
    if (x.confirmed && !st.progress.challenges[x.challenge_id]?.confirmed) {
      st.setChallenge(x.challenge_id, { confirmed: true });
    }
  }
};

let notice: Notice | null = null;
const noticeListeners = new Set<() => void>();

const setNotice = (n: Notice | null) => {
  if (n?.id === notice?.id) return;
  notice = n;
  noticeListeners.forEach((f) => f());
};

const subscribeNotice = (f: () => void) => {
  noticeListeners.add(f);
  return () => {
    noticeListeners.delete(f);
  };
};

const applyNotice = async (c: Cfg) => {
  const r = await call(c, '/rest/v1/notices?select=id,text_ml,text_en,created_at&order=created_at.desc&limit=1');
  const list = (await r.json()) as Notice[];
  setNotice(Array.isArray(list) ? (list[0] ?? null) : null);
};

export const useNotice = (): Notice | null => useSyncExternalStore(subscribeNotice, () => notice, () => null);

export const pull = () =>
  guard(async () => {
    const c = active();
    if (!c) return;
    await guard(() => applyConfirmed(c));
    await guard(() => applyNotice(c));
  });

export const sync = async (): Promise<void> => {
  await pull();
  await push();
};

let timer: ReturnType<typeof setTimeout> | undefined;

const later = () => {
  if (!enabled()) return;
  clearTimeout(timer);
  timer = setTimeout(() => {
    timer = undefined;
    void sync();
  }, 5000);
};

export const startSync = (): (() => void) => {
  const unsub = useStore.subscribe((s, p) => {
    if (s.progress !== p.progress || s.settings.sync !== p.settings.sync) later();
  });
  const online = () => {
    clearTimeout(timer);
    void sync();
  };
  window.addEventListener('online', online);
  void sync();
  return () => {
    unsub();
    window.removeEventListener('online', online);
    clearTimeout(timer);
  };
};

export function FamilySync() {
  useEffect(() => startSync(), []);
  return null;
}
