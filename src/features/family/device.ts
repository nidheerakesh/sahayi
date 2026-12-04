const key = 'sahayi-device';

let mem = '';

export const deviceId = (): string => {
  if (mem) return mem;
  try {
    mem = localStorage.getItem(key) ?? '';
    if (!mem) {
      mem = crypto.randomUUID();
      localStorage.setItem(key, mem);
    }
  } catch {
    mem = mem || crypto.randomUUID();
  }
  return mem;
};

export const familyLink = (): string => `${location.origin}${location.pathname}#/family?code=${deviceId()}`;
