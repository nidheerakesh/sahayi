import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { defaultSettings, useStore } from '../../../store';
import Frame from '../Frame';
import { isTarget } from '../targets';

const sims = (c: HTMLElement) => [...c.querySelectorAll('[data-sim]')].map((e) => e.getAttribute('data-sim') ?? '');
const el = (c: HTMLElement, id: string) => c.querySelector(`[data-sim="${id}"]`) as HTMLElement;

describe('mock apps', () => {
  beforeEach(() => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'en' } });
  });

  afterEach(cleanup);

  describe('home', () => {
    it('shows seven app tiles, all known sim targets', () => {
      const { container } = render(<Frame start="home" hl={null} onTap={() => {}} />);
      const ids = sims(container);
      for (const app of ['phone', 'contacts', 'messages', 'chat', 'camera', 'settings', 'pay']) {
        expect(ids).toContain(`app-${app}`);
      }
      expect(ids.every(isTarget)).toBe(true);
    });

    it('reports a tile tap', () => {
      const onTap = vi.fn();
      const { container } = render(<Frame start="home" hl={null} onTap={onTap} />);
      fireEvent.click(el(container, 'app-phone'));
      expect(onTap).toHaveBeenCalledWith('app-phone');
    });

    it('shows the app names as labels', () => {
      render(<Frame start="home" hl={null} onTap={() => {}} />);
      expect(screen.getByText('Settings')).toBeInTheDocument();
    });
  });
});
