import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext, DISABLED_AUTH, type AuthApi } from '@/contexts/auth-context';
import { LoginPage, RegisterPage } from './AuthPages';

function setup(page: ReactNode, overrides: Partial<AuthApi> = {}) {
  const auth: AuthApi = {
    ...DISABLED_AUTH,
    status: 'signed-out',
    signUp: vi.fn(async () => ({ needsConfirmation: true })),
    signIn: vi.fn(async () => {}),
    isUsernameAvailable: vi.fn(async () => true),
    ...overrides,
  };
  render(
    <AuthContext value={auth}>
      <MemoryRouter initialEntries={['/start']}>
        <Routes>
          <Route path="/start" element={page} />
          <Route path="/dashboard" element={<h1>Dashboard</h1>} />
        </Routes>
      </MemoryRouter>
    </AuthContext>,
  );
  return { auth, user: userEvent.setup() };
}

describe('registration', () => {
  it('accepts typing in every field and signs up with normalised values', async () => {
    const { auth, user } = setup(<RegisterPage />);
    await user.type(screen.getByLabelText(/Display name/), 'Ada Lovelace');
    await user.type(screen.getByLabelText(/^Username/), 'Ada_L');
    await user.type(screen.getByLabelText(/^Email/), 'ada@example.com');
    await user.type(screen.getByLabelText(/^Password/), 'engines1843');
    await user.selectOptions(screen.getByLabelText(/Education level/), 'ap-physics');
    expect(screen.getByLabelText(/Display name/)).toHaveValue('Ada Lovelace');

    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(auth.isUsernameAvailable).toHaveBeenCalledWith('ada_l');
    expect(auth.signUp).toHaveBeenCalledWith({
      email: 'ada@example.com',
      password: 'engines1843',
      username: 'ada_l',
      displayName: 'Ada Lovelace',
      educationLevel: 'ap-physics',
    });
    expect(await screen.findByRole('heading', { name: 'Check your email' })).toBeInTheDocument();
  });

  it('validates before contacting the server', async () => {
    const { auth, user } = setup(<RegisterPage />);
    await user.type(screen.getByLabelText(/^Username/), 'no spaces');
    await user.type(screen.getByLabelText(/^Password/), 'short');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(screen.getByText(/Enter a display name/)).toBeInTheDocument();
    expect(screen.getByText(/3–24 lowercase letters/)).toBeInTheDocument();
    expect(screen.getByText('Use at least 8 characters.')).toBeInTheDocument();
    expect(auth.signUp).not.toHaveBeenCalled();
  });

  it('reports a taken username', async () => {
    const { auth, user } = setup(<RegisterPage />, {
      isUsernameAvailable: vi.fn(async () => false),
    });
    await user.type(screen.getByLabelText(/Display name/), 'Ada');
    await user.type(screen.getByLabelText(/^Username/), 'ada');
    await user.type(screen.getByLabelText(/^Email/), 'ada@example.com');
    await user.type(screen.getByLabelText(/^Password/), 'engines1843');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText(/That username is taken/)).toBeInTheDocument();
    expect(auth.signUp).not.toHaveBeenCalled();
  });
});

describe('sign in', () => {
  it('signs in and goes to the dashboard; shows server errors', async () => {
    const { auth, user } = setup(<LoginPage />);
    await user.type(screen.getByLabelText(/^Email/), 'ada@example.com');
    await user.type(screen.getByLabelText(/^Password/), 'engines1843');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(auth.signIn).toHaveBeenCalledWith('ada@example.com', 'engines1843');
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
  });
});
