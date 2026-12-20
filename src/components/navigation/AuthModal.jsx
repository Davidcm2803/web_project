import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { isValidEmail, validatePassword } from '../../utils/validators.js';
import { getAuthErrorMessage, isSilentPopupClose } from '../../utils/authErrors.js';
import { showMemeAlert } from '../../utils/alerts.js';

function GoogleIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-.9 2.4-2 3.1l3.2 2.5c1.9-1.7 3-4.3 3-7.3 0-.7-.1-1.4-.2-2.2H12z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 5-.9 6.7-2.4l-3.2-2.5c-.9.6-2.1 1-3.5 1-2.7 0-4.9-1.8-5.7-4.2H3v2.6C4.7 19.9 8.1 22 12 22z"
      />
      <path
        fill="#FBBC05"
        d="M6.3 13.9c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9V7.5H3C2.4 8.8 2 10.4 2 12s.4 3.2 1 4.5l3.3-2.6z"
      />
      <path
        fill="#4285F4"
        d="M12 5.9c1.5 0 2.8.5 3.9 1.5l2.9-2.9C17 2.9 14.7 2 12 2 8.1 2 4.7 4.1 3 7.5l3.3 2.6C7.1 7.7 9.3 5.9 12 5.9z"
      />
    </svg>
  );
}

export function AuthModal() {
  const {
    authModalOpen,
    authModalMode,
    closeAuthModal,
    setAuthModalMode,
    login,
    loginWithGoogle,
    register,
    resetPassword,
  } = useAuth();

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [resetEmail, setResetEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);

  useEffect(() => {
    setErrorMessage('');
    setSuccessMessage('');
  }, [authModalMode, authModalOpen]);

  useEffect(() => {
    if (!authModalOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        closeAuthModal();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  const isBusy = submitting || googleSubmitting;

  const handleGoogleSignIn = async () => {
    setErrorMessage('');
    setGoogleSubmitting(true);
    try {
      const googleUser = await loginWithGoogle(rememberMe);
      if (googleUser) {
        const label = googleUser.displayName || googleUser.email || 'viajero';
        await showMemeAlert({
          text: `¡Bienvenido, ${label}!`,
          imageKey: 'VALIDATING',
          alt: 'validadndo-datos.jpeg',
        });
      }
    } catch (error) {
      if (isSilentPopupClose(error)) {
        return;
      }
      setErrorMessage(getAuthErrorMessage(error, 'No se pudo iniciar sesión con Google.'));
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (!isValidEmail(loginEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await login(loginEmail, loginPassword, rememberMe);
      setLoginEmail('');
      setLoginPassword('');
      await showMemeAlert({
        text: 'Login successful!',
        imageKey: 'VALIDATING',
        alt: 'validadndo-datos.jpeg',
      });
    } catch (error) {
      const friendly = getAuthErrorMessage(
        error,
        'Invalid email or password. Please try again.'
      );
      setErrorMessage(friendly);
      await showMemeAlert({
        text: friendly,
        imageKey: 'INCORRECT_LOGIN',
        alt: 'incorrect-login.jpeg',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignupSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (!signupName.trim()) {
      setErrorMessage('Please enter your name.');
      return;
    }
    if (!isValidEmail(signupEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!validatePassword(signupPassword)) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }
    if (signupPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: signupName,
        email: signupEmail,
        password: signupPassword,
      });
      const registeredName = signupName.trim();
      setSignupName('');
      setSignupEmail('');
      setSignupPassword('');
      setConfirmPassword('');
      await showMemeAlert({
        text: `Signup successful! Welcome, ${registeredName}!`,
        imageKey: 'SIGNUP_SUCCESS',
        alt: 'sign-up-successful.jpeg',
      });
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error, 'Unable to register account.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!isValidEmail(resetEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword(resetEmail);
      setSuccessMessage('Password reset email sent. Check your inbox.');
      setResetEmail('');
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error, 'Failed to send reset email.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="auth-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Account authentication"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
    >
      <div className="form_container">
        <button
          type="button"
          className="form_close"
          aria-label="Close authentication modal"
          onClick={closeAuthModal}
        >
          <i className="fa-solid fa-xmark" aria-hidden="true" />
        </button>

        {authModalMode === 'login' && (
          <form id="login-form" onSubmit={handleLoginSubmit} noValidate>
            <h2>Log In</h2>

            <button
              type="button"
              className="google-auth-btn"
              onClick={handleGoogleSignIn}
              disabled={isBusy}
            >
              <GoogleIcon />
              <span>{googleSubmitting ? 'Connecting...' : 'Continue with Google'}</span>
            </button>

            <div className="auth-divider" aria-hidden="true">
              <span>or</span>
            </div>

            <div className="input_box">
              <i className="fa-regular fa-envelope" aria-hidden="true" />
              <input
                type="email"
                placeholder="Enter your email"
                id="login-email"
                autoComplete="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
            </div>

            <div className="input_box input_box--password">
              <i className="fa-solid fa-lock" aria-hidden="true" />
              <input
                type={showLoginPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                id="login-password"
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="pw_toggle_btn"
                aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowLoginPassword((prev) => !prev)}
              >
                <i
                  className={showLoginPassword ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye'}
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="option_field">
              <span className="checkbox">
                <input
                  type="checkbox"
                  id="remember-me"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <label htmlFor="remember-me">Remember me</label>
              </span>
              <button
                type="button"
                className="form_link_btn"
                onClick={() => setAuthModalMode('reset')}
              >
                Forgot your password?
              </button>
            </div>

            {errorMessage && (
              <div className="error-message" role="alert">
                {errorMessage}
              </div>
            )}

            <button className="button" type="submit" disabled={isBusy}>
              {submitting ? 'Logging in...' : 'Log In'}
            </button>

            <div className="login_signup">
              Don&apos;t have an account?{' '}
              <button
                type="button"
                className="form_link_btn"
                onClick={() => setAuthModalMode('signup')}
              >
                Sign Up
              </button>
            </div>
          </form>
        )}

        {authModalMode === 'signup' && (
          <form id="signup-form" onSubmit={handleSignupSubmit} noValidate>
            <h2>Register</h2>

            <button
              type="button"
              className="google-auth-btn"
              onClick={handleGoogleSignIn}
              disabled={isBusy}
            >
              <GoogleIcon />
              <span>{googleSubmitting ? 'Connecting...' : 'Continue with Google'}</span>
            </button>

            <div className="auth-divider" aria-hidden="true">
              <span>or</span>
            </div>

            <div className="input_box">
              <i className="fa-regular fa-user" aria-hidden="true" />
              <input
                type="text"
                id="signup-name"
                placeholder="Enter your name"
                autoComplete="name"
                value={signupName}
                onChange={(e) => setSignupName(e.target.value)}
                required
              />
            </div>

            <div className="input_box">
              <i className="fa-regular fa-envelope" aria-hidden="true" />
              <input
                type="email"
                id="signup-email"
                placeholder="Add your email"
                autoComplete="email"
                value={signupEmail}
                onChange={(e) => setSignupEmail(e.target.value)}
                required
              />
            </div>

            <div className="input_box input_box--password">
              <i className="fa-solid fa-lock" aria-hidden="true" />
              <input
                type={showSignupPassword ? 'text' : 'password'}
                id="signup-password"
                placeholder="Add your password"
                autoComplete="new-password"
                value={signupPassword}
                onChange={(e) => setSignupPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="pw_toggle_btn"
                aria-label={showSignupPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowSignupPassword((prev) => !prev)}
              >
                <i
                  className={showSignupPassword ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye'}
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="input_box input_box--password">
              <i className="fa-solid fa-lock" aria-hidden="true" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirm-password"
                placeholder="Confirm password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="pw_toggle_btn"
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                onClick={() => setShowConfirmPassword((prev) => !prev)}
              >
                <i
                  className={showConfirmPassword ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye'}
                  aria-hidden="true"
                />
              </button>
            </div>

            {errorMessage && (
              <div id="signup-error-message" className="error-message" role="alert">
                {errorMessage}
              </div>
            )}

            <button type="submit" className="button" disabled={isBusy}>
              {submitting ? 'Registering...' : 'Register'}
            </button>

            <div className="login_signup">
              Already have an account?{' '}
              <button
                type="button"
                className="form_link_btn"
                onClick={() => setAuthModalMode('login')}
              >
                Log In
              </button>
            </div>
          </form>
        )}

        {authModalMode === 'reset' && (
          <form id="reset-password-form" onSubmit={handleResetSubmit} noValidate>
            <h2>Reset Password</h2>
            <div className="input_box">
              <i className="fa-regular fa-envelope" aria-hidden="true" />
              <input
                type="email"
                id="reset-email"
                placeholder="Enter your email"
                autoComplete="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                required
              />
            </div>
            {errorMessage && (
              <div id="reset-error-message" className="error-message" role="alert">
                {errorMessage}
              </div>
            )}
            {successMessage && (
              <div className="success-message" role="status">
                {successMessage}
              </div>
            )}
            <button type="submit" className="button" disabled={isBusy}>
              {submitting ? 'Sending...' : 'Send Reset Email'}
            </button>
            <div className="login_signup">
              Remember your password?{' '}
              <button
                type="button"
                className="form_link_btn"
                onClick={() => setAuthModalMode('login')}
              >
                Log In
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
