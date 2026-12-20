import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { AdminAuthCarousel } from '../../components/admin/AdminAuthCarousel.jsx';
import { ROUTES } from '../../constants/routes.js';
import { isAdminEmail, isValidEmail } from '../../utils/validators.js';
import { getAuthErrorMessage, isSilentPopupClose } from '../../utils/authErrors.js';
import { showMemeAlert } from '../../utils/alerts.js';

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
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

export function AdminLoginPage() {
  const { user, isAdmin, login, loginWithGoogle, logout, resetPassword } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);

  useEffect(() => {
    if (user && isAdmin) {
      navigate(ROUTES.ADMIN_DASHBOARD, { replace: true });
    }
  }, [user, isAdmin, navigate]);

  const verifyAdminAndRedirect = async (loggedUser, fallbackEmail = '') => {
    if (isAdminEmail(loggedUser?.email || fallbackEmail)) {
      await showMemeAlert({
        text: 'Welcome, Admin!',
        imageKey: 'WELCOME_ADMIN',
        alt: 'welcome-to-administration.jpg',
      });
      navigate(ROUTES.ADMIN_DASHBOARD, { replace: true });
    } else {
      await logout();
      await showMemeAlert({
        text: 'Access denied. This portal is for administrators only.',
        imageKey: 'ONLY_ADMINS',
        alt: 'only-admins.jpg',
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isValidEmail(email)) {
      await showMemeAlert({
        text: 'Please enter a valid email address.',
        imageKey: 'WRONG_EMAIL',
      });
      return;
    }

    setSubmitting(true);
    try {
      const loggedUser = await login(email, password, true);
      await verifyAdminAndRedirect(loggedUser, email);
    } catch (error) {
      await showMemeAlert({
        text: getAuthErrorMessage(error, 'Invalid email or password. Please try again.'),
        imageKey: 'INCORRECT_LOGIN',
        alt: 'incorrect-login.jpeg',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleSubmitting(true);
    try {
      const googleUser = await loginWithGoogle(true);
      if (googleUser) {
        await verifyAdminAndRedirect(googleUser);
      }
    } catch (error) {
      if (isSilentPopupClose(error)) {
        return;
      }
      await showMemeAlert({
        text: getAuthErrorMessage(error, 'Could not sign in with Google.'),
        imageKey: 'INCORRECT_LOGIN',
      });
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!isValidEmail(email)) {
      await showMemeAlert({
        text: 'Please enter your admin email above first.',
        imageKey: 'WRONG_EMAIL',
      });
      return;
    }

    try {
      await resetPassword(email);
      await showMemeAlert({
        text: 'We have sent you a forgot password email.',
        imageKey: 'MESSAGE_SENT',
      });
    } catch (error) {
      await showMemeAlert({
        text: getAuthErrorMessage(
          error,
          'Could not send reset email. Please verify your email address.'
        ),
        imageKey: 'ERROR',
      });
    }
  };

  const isBusy = submitting || googleSubmitting;

  return (
    <div className="admin-auth-page">
      <div className="admin-auth-left">
        <Link to={ROUTES.HOME}>
          <img src="/icon.png" alt="Chepe Trips logo" className="admin-auth-logo" />
        </Link>

        <form id="sellerlogin" className="admin-auth-form" onSubmit={handleSubmit} noValidate>
          <h3>Admin Portal</h3>
          <hr />
          <h3 className="admin-auth-subtitle">Log in</h3>

          <button
            type="button"
            className="admin-google-btn"
            onClick={handleGoogleLogin}
            disabled={isBusy}
          >
            <GoogleIcon />
            <span>{googleSubmitting ? 'Connecting...' : 'Sign in with Google'}</span>
          </button>

          <div className="admin-auth-divider" aria-hidden="true">
            <span>or</span>
          </div>

          <div className="form-field">
            <input
              type="email"
              id="Email"
              name="Email"
              autoComplete="email"
              placeholder="123@acme.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <label htmlFor="Email">Email address</label>
          </div>

          <div className="form-field">
            <div className="admin-password-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                id="Password"
                name="Password"
                autoComplete="current-password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="admin-pw-toggle"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                <i
                  className={showPassword ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye'}
                  aria-hidden="true"
                />
              </button>
            </div>
            <label htmlFor="Password">Password</label>
          </div>

          <button type="submit" className="admin-submit-btn" disabled={isBusy}>
            {submitting ? 'Logging in...' : 'Login'}
          </button>

          <div className="admin-auth-links">
            <button
              type="button"
              className="admin-auth-muted-btn"
              onClick={handleForgotPassword}
            >
              Forgot password?
            </button>
            <p>
              Don&apos;t have a seller account?{' '}
              <Link to={ROUTES.ADMIN_REGISTER} className="admin-auth-link">
                Register here
              </Link>
            </p>
          </div>
        </form>
      </div>

      <AdminAuthCarousel />
    </div>
  );
}
