import { act, cleanup, render, renderHook, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

let need: () => void = () => undefined;
const upd = vi.fn(async () => undefined);

vi.mock('virtual:pwa-register', () => ({
  registerSW: (o: { onNeedRefresh: () => void }) => {
    need = o.onNeedRefresh;
    return upd;
  },
}));

import Pwa, { inLesson, useInstallPrompt } from './index';
import { VITE_BUILD_DATE, VITE_VERSION } from './version';

const show = (path: string) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Pwa />
    </MemoryRouter>,
  );
  act(() => need());
};

describe('pwa', () => {
  beforeEach(() => {
    cleanup();
    upd.mockClear();
  });

  it('shows the banner when an update waits', () => {
    show('/learn');
    expect(screen.getByTestId('update-banner')).toBeInTheDocument();
  });

  it('hides the banner on lesson routes', () => {
    show('/lesson/call-1');
    expect(screen.queryByTestId('update-banner')).toBeNull();
  });

  it('matches lesson paths only', () => {
    expect(inLesson('/lesson/x')).toBe(true);
    expect(inLesson('/learn')).toBe(false);
  });

  it('falls back to dev for version', () => {
    expect(VITE_VERSION).toBeTruthy();
    expect(VITE_BUILD_DATE).toBeTruthy();
  });

  it('captures beforeinstallprompt', async () => {
    const { result } = renderHook(() => useInstallPrompt());
    expect(result.current.canInstall).toBe(false);
    const e = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt: vi.fn(async () => undefined),
      userChoice: Promise.resolve({ outcome: 'accepted' as const }),
    });
    act(() => {
      window.dispatchEvent(e);
    });
    expect(result.current.canInstall).toBe(true);
    let ok = false;
    await act(async () => {
      ok = await result.current.install();
    });
    expect(ok).toBe(true);
    expect(result.current.installed).toBe(true);
  });
});
