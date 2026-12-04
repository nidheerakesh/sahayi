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

  it('shows Back, Home and Recents in the three button bar', () => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'en', nav: 'buttons' } });
    const { container } = render(<Frame start="home" hl={null} onTap={() => {}} />);
    expect(container.querySelectorAll('.sim-nav button')).toHaveLength(3);
    expect(container.querySelector('.sim-gnav')).toBeNull();
    expect(el(container, 'nav-recents')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Recent apps' })).toBeInTheDocument();
  });

  it('shows the gesture handle and an edge Back instead of the three buttons', () => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'en', nav: 'gestures' } });
    const { container } = render(<Frame start="home" hl={null} onTap={() => {}} />);
    expect(container.querySelector('.sim-gnav')).not.toBeNull();
    expect(container.querySelector('.sim-nav')).toBeNull();
    expect(el(container, 'nav-recents')).toBeNull();
    expect(screen.getByRole('button', { name: 'Back' })).toBe(el(container, 'nav-back'));
    expect(screen.getByRole('button', { name: 'Home' })).toBe(el(container, 'nav-home'));
    expect(el(container, 'nav-home')).toHaveClass('sim-handle');
  });

  it.each(['', 'buttons'] as const)('Back and Home work with the button bar (nav %j)', (nav) => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'en', nav } });
    const { container } = render(<Frame start="home" hl={null} onTap={() => {}} />);
    fireEvent.click(el(container, 'app-settings'));
    expect(el(container, 'app-settings')).toBeNull();
    fireEvent.click(el(container, 'nav-back'));
    expect(el(container, 'app-settings')).not.toBeNull();
    fireEvent.click(el(container, 'app-settings'));
    fireEvent.click(el(container, 'nav-home'));
    expect(el(container, 'app-settings')).not.toBeNull();
  });

  it('Back and Home work in gesture mode', () => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'en', nav: 'gestures' } });
    const onTap = vi.fn();
    const { container } = render(<Frame start="home" hl={null} onTap={onTap} />);
    fireEvent.click(el(container, 'app-settings'));
    expect(el(container, 'app-settings')).toBeNull();
    fireEvent.click(el(container, 'nav-back'));
    expect(el(container, 'app-settings')).not.toBeNull();
    fireEvent.click(el(container, 'app-settings'));
    fireEvent.click(el(container, 'nav-home'));
    expect(el(container, 'app-settings')).not.toBeNull();
    expect(onTap).toHaveBeenCalledWith('nav-back');
    expect(onTap).toHaveBeenCalledWith('nav-home');
  });

  it('highlights the gesture handle when hl names it', () => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'en', nav: 'gestures' } });
    const { container } = render(<Frame start="settings" hl="nav-home" onTap={() => {}} />);
    expect(el(container, 'nav-home')).toHaveClass('sim-hl');
    expect(el(container, 'nav-back')).not.toHaveClass('sim-hl');
  });
});
