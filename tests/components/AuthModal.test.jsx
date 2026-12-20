import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthModal } from '../../src/components/navigation/AuthModal.jsx';
import { AuthContext } from '../../src/context/AuthContext.jsx';

vi.mock('../../src/utils/alerts.js', () => ({
  showMemeAlert: vi.fn().mockResolvedValue({}),
}));

function renderAuthModal(overrides = {}) {
  const value = {
    user: null,
    loading: false,
    isAdmin: false,
    authModalOpen: true,
    authModalMode: 'login',
    openAuthModal: vi.fn(),
    closeAuthModal: vi.fn(),
    setAuthModalMode: vi.fn(),
    login: vi.fn().mockResolvedValue({ uid: '1' }),
    loginWithGoogle: vi.fn().mockResolvedValue({ uid: 'g1', displayName: 'Google User' }),
    register: vi.fn().mockResolvedValue({ uid: '2' }),
    logout: vi.fn(),
    resetPassword: vi.fn().mockResolvedValue(),
    ...overrides,
  };

  return {
    ...value,
    ...render(
      <AuthContext.Provider value={value}>
        <AuthModal />
      </AuthContext.Provider>
    ),
  };
}

describe('AuthModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not render when closed', () => {
    renderAuthModal({ authModalOpen: false });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('submits valid login credentials with rememberMe enabled by default', async () => {
    const user = userEvent.setup();
    const { login } = renderAuthModal({ authModalMode: 'login' });

    const rememberCheckbox = screen.getByLabelText(/remember me/i);
    expect(rememberCheckbox).toBeChecked();

    await user.type(screen.getByPlaceholderText(/enter your email/i), 'test@example.com');
    await user.type(screen.getByPlaceholderText(/enter your password/i), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Log In' }));

    expect(login).toHaveBeenCalledWith('test@example.com', 'secret123', true);
  });

  it('toggles password visibility in login form', async () => {
    const user = userEvent.setup();
    renderAuthModal({ authModalMode: 'login' });

    const passwordInput = screen.getByPlaceholderText(/enter your password/i);
    expect(passwordInput).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: /show password/i }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: /hide password/i }));
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('triggers Google Sign-In from login modal', async () => {
    const user = userEvent.setup();
    const { loginWithGoogle } = renderAuthModal({ authModalMode: 'login' });

    await user.click(screen.getByRole('button', { name: /continue with google/i }));
    expect(loginWithGoogle).toHaveBeenCalledWith(true);
  });

  it('silently ignores cancelled Google popup without showing an error alert', async () => {
    const user = userEvent.setup();
    const loginWithGoogle = vi.fn().mockRejectedValue({ code: 'auth/popup-closed-by-user' });
    renderAuthModal({ authModalMode: 'login', loginWithGoogle });

    await user.click(screen.getByRole('button', { name: /continue with google/i }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('validates password mismatch in signup mode', async () => {
    const user = userEvent.setup();
    const { register } = renderAuthModal({ authModalMode: 'signup' });

    await user.type(screen.getByPlaceholderText(/enter your name/i), 'Luis');
    await user.type(screen.getByPlaceholderText(/add your email/i), 'luis@example.com');
    await user.type(screen.getByPlaceholderText(/add your password/i), 'abcdef');
    await user.type(screen.getByPlaceholderText(/confirm password/i), 'xyz123');
    await user.click(screen.getByRole('button', { name: 'Register' }));

    expect(register).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(/passwords do not match/i);
  });

  it('switches modes and sends password reset email', async () => {
    const user = userEvent.setup();
    const { setAuthModalMode, resetPassword } = renderAuthModal({ authModalMode: 'login' });

    await user.click(screen.getByRole('button', { name: /forgot your password/i }));
    expect(setAuthModalMode).toHaveBeenCalledWith('reset');

    renderAuthModal({ authModalMode: 'reset', resetPassword });
    await user.type(screen.getAllByPlaceholderText(/enter your email/i).at(-1), 'reset@example.com');
    await user.click(screen.getByRole('button', { name: /send reset email/i }));
    expect(resetPassword).toHaveBeenCalledWith('reset@example.com');
  });

  it('closes on Escape key and close button', async () => {
    const user = userEvent.setup();
    const { closeAuthModal } = renderAuthModal();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(closeAuthModal).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /close authentication modal/i }));
    expect(closeAuthModal).toHaveBeenCalledTimes(2);
  });
});
