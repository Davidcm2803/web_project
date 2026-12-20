import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { isValidEmail, validatePassword } from '../../utils/validators.js';
import { showMemeAlert } from '../../utils/alerts.js';

export function AuthModal() {
  const {
    authModalOpen,
    authModalMode,
    closeAuthModal,
    setAuthModalMode,
    login,
    register,
    resetPassword,
  } = useAuth();

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [resetEmail, setResetEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (!isValidEmail(loginEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await login(loginEmail, loginPassword);
      setLoginEmail('');
      setLoginPassword('');
      await showMemeAlert({
        text: 'Login successful!',
        imageKey: 'VALIDATING',
        alt: 'validadndo-datos.jpeg',
      });
    } catch {
      setErrorMessage('Invalid email or password. Please try again.');
      await showMemeAlert({
        text: 'Invalid email or password. Please try again.',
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
      setErrorMessage(error?.message || 'Unable to register account.');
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
      setErrorMessage(error?.message || 'Failed to send reset email.');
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
            <div className="input_box">
              <i className="fa-regular fa-envelope" aria-hidden="true" />
              <input
                type="email"
                placeholder="Enter your email"
                id="login-email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
            </div>
            <div className="input_box">
              <i className="fa-solid fa-lock" aria-hidden="true" />
              <input
                type="password"
                placeholder="Enter your password"
                id="login-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
              />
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
            <button className="button" type="submit" disabled={submitting}>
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
            <div className="input_box">
              <i className="fa-regular fa-user" aria-hidden="true" />
              <input
                type="text"
                id="signup-name"
                placeholder="Enter your name"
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
                value={signupEmail}
                onChange={(e) => setSignupEmail(e.target.value)}
                required
              />
            </div>
            <div className="input_box">
              <i className="fa-solid fa-lock" aria-hidden="true" />
              <input
                type="password"
                id="signup-password"
                placeholder="Add your password"
                value={signupPassword}
                onChange={(e) => setSignupPassword(e.target.value)}
                required
              />
            </div>
            <div className="input_box">
              <i className="fa-solid fa-lock" aria-hidden="true" />
              <input
                type="password"
                id="confirm-password"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            {errorMessage && (
              <div id="signup-error-message" className="error-message" role="alert">
                {errorMessage}
              </div>
            )}
            <button type="submit" className="button" disabled={submitting}>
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
            <button type="submit" className="button" disabled={submitting}>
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
