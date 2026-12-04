import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../App';
import Feature from './index';
import { defaultProgress, defaultSettings, useStore } from '../../store';

const reset = () => {
  useStore.setState({ settings: defaultSettings, progress: defaultProgress });
};

describe('phone setup screen', () => {
  beforeEach(reset);
  afterEach(cleanup);

  it('stores the chosen phone company', () => {
    render(
      <MemoryRouter>
        <Feature />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByTestId('brand-xiaomi'));
    expect(useStore.getState().settings.brand).toBe('xiaomi');
    expect(screen.getByTestId('brand-xiaomi')).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('brand-samsung')).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(screen.getByTestId('brand-other'));
    expect(useStore.getState().settings.brand).toBe('other');
  });

  it('stores the chosen bottom navigation', () => {
    render(
      <MemoryRouter>
        <Feature />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByTestId('nav-gestures'));
    expect(useStore.getState().settings.nav).toBe('gestures');
    expect(screen.getByTestId('nav-gestures')).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(screen.getByTestId('nav-buttons'));
    expect(useStore.getState().settings.nav).toBe('buttons');
  });

  it('styles only the chosen option as selected', () => {
    render(
      <MemoryRouter>
        <Feature />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByTestId('brand-vivo'));
    expect(screen.getByTestId('brand-vivo')).toHaveClass('on');
    expect(screen.getByTestId('brand-oppo')).toHaveClass('secondary');
  });

  it('save returns to Home when there is no history', () => {
    window.location.hash = '#/phone';
    render(<App />);
    fireEvent.click(screen.getByTestId('done'));
    expect(window.location.hash).toBe('#/');
    window.location.hash = '';
  });
});
