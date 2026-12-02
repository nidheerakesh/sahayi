import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { defaultSettings, useStore } from '../../store';
import Frame from './Frame';

const el = (c: HTMLElement, id: string) => c.querySelector(`[data-sim="${id}"]`) as HTMLElement;

describe('fake phone frame', () => {
  beforeEach(() => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'en' } });
  });

  afterEach(cleanup);

  it('shows the status bar and the nav buttons', () => {
    const { container } = render(<Frame start="home" hl={null} onTap={() => {}} />);
    expect(screen.getByRole('group', { name: 'Practice phone' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Wi-Fi' })).toBeInTheDocument();
    expect(el(container, 'nav-back')).not.toBeNull();
    expect(el(container, 'nav-home')).not.toBeNull();
  });

  it('never renders a text input', () => {
    const { container } = render(<Frame start="home" hl={null} onTap={() => {}} />);
    expect(container.querySelectorAll('input, textarea, select')).toHaveLength(0);
  });

  it('reports the data-sim id of a tapped element', () => {
    const onTap = vi.fn();
    const { container } = render(<Frame start="home" hl={null} onTap={onTap} />);
    fireEvent.click(el(container, 'nav-home'));
    expect(onTap).toHaveBeenCalledWith('nav-home');
  });

  it('highlights the element named by hl', () => {
    const { container } = render(<Frame start="home" hl="nav-back" onTap={() => {}} />);
    expect(el(container, 'nav-back')).toHaveClass('sim-hl');
    expect(el(container, 'nav-home')).not.toHaveClass('sim-hl');
  });
});
