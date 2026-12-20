import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { AdminAuthCarousel } from '../../components/admin/AdminAuthCarousel.jsx';
import { ROUTES } from '../../constants/routes.js';
import { isAdminEmail, isValidEmail } from '../../utils/validators.js';
import { showMemeAlert } from '../../utils/alerts.js';

export function AdminLoginPage() {
  const { user, isAdmin, login, logout, resetPassword } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user && isAdmin) {
      navigate(ROUTES.ADMIN_DASHBOARD, { replace: true });
    }
  }, [user, isAdmin, navigate]);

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
      const loggedUser = await login(email, password);

      if (isAdminEmail(loggedUser?.email || email)) {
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
    } catch {
      await showMemeAlert({
        text: 'Invalid email or password. Please try again.',
        imageKey: 'INCORRECT_LOGIN',
        alt: 'incorrect-login.jpeg',
      });
    } finally {
      setSubmitting(false);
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
    } catch {
      await showMemeAlert({
        text: 'Could not send reset email. Please verify your email address.',
        imageKey: 'ERROR',
      });
    }
  };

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

          <div className="form-field">
            <input
              type="email"
              id="Email"
              name="Email"
              placeholder="123@acme.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <label htmlFor="Email">Email address</label>
          </div>

          <div className="form-field">
            <input
              type="password"
              id="Password"
              name="Password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <label htmlFor="Password">Password</label>
          </div>

          <button type="submit" className="admin-submit-btn" disabled={submitting}>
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
