import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { defaultProgress, defaultSettings, useStore } from '../../store';
import Feature from './index';

const url = 'https://proj.supabase.co';

describe('family admin page', () => {
  beforeEach(() => {
    useStore.setState({ settings: defaultSettings, progress: defaultProgress });
    sessionStorage.clear();
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    sessionStorage.clear();
  });

  const mount = () =>
    render(
      <MemoryRouter>
        <Feature />
      </MemoryRouter>,
    );

  it('shows the optional setup message when env vars are missing', () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    mount();
    expect(screen.getByRole('link', { name: 'supabase/README.md' })).toBeInTheDocument();
    expect(screen.queryByTestId('family-login')).toBeNull();
  });

  it('shows the sign-in form when configured and signed out', () => {
    vi.stubEnv('VITE_SUPABASE_URL', url);
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-test-key');
    mount();
    expect(screen.getByTestId('family-login')).toBeInTheDocument();
  });

  it('signs in, keeps the token in sessionStorage and loads the dashboard', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', url);
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-test-key');
    vi.stubGlobal(
      'fetch',
      vi.fn(async (u: string) => {
        const body = u.includes('grant_type=password')
          ? { access_token: 'tok-test' }
          : [];
        return new Response(JSON.stringify(body), { status: 200 });
      }),
    );
    mount();
    fireEvent.change(screen.getByTestId('family-email'), { target: { value: 'admin@example.test' } });
    fireEvent.change(screen.getByTestId('family-password'), { target: { value: 'pw-test' } });
    fireEvent.click(screen.getByTestId('family-signin'));
    await waitFor(() => expect(screen.getByTestId('family-signout')).toBeInTheDocument());
    expect(sessionStorage.getItem('sahayi-family-token')).toBe('tok-test');
    expect(localStorage.getItem('sahayi-family-token')).toBeNull();
  });
});
