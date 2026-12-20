import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminAuthCarousel } from '../../components/admin/AdminAuthCarousel.jsx';
import { ROUTES } from '../../constants/routes.js';
import { isValidEmail, validatePassword } from '../../utils/validators.js';
import { showMemeAlert } from '../../utils/alerts.js';

export function AdminRegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Full name is required.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!validatePassword(password)) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    await showMemeAlert({
      title: 'Solicitud recibida',
      text: 'Las cuentas de administrador deben ser aprobadas y habilitadas manualmente por un administrador existente desde Firebase.',
      imageKey: 'ONLY_ADMINS',
    });
  };

  return (
    <div className="admin-auth-page">
      <div className="admin-auth-left">
        <Link to={ROUTES.HOME}>
          <img src="/icon.png" alt="Chepe Trips logo" className="admin-auth-logo" />
        </Link>

        <form id="sellerRegister" className="admin-auth-form" onSubmit={handleSubmit} noValidate>
          <h3>Admin Portal</h3>
          <hr />
          <h3 className="admin-auth-subtitle">Register</h3>

          <div className="form-field">
            <input
              type="text"
              id="Name"
              name="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <label htmlFor="Name">Full Name</label>
          </div>

          <div className="form-field">
            <input
              type="email"
              id="Email"
              name="Email"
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <label htmlFor="Password">Password</label>
          </div>

          <div className="form-field">
            <input
              type="password"
              id="ConfirmPassword"
              name="ConfirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <label htmlFor="ConfirmPassword">Confirm Password</label>
          </div>

          {error && (
            <p className="form-error" role="alert" style={{ marginBottom: 8 }}>
              {error}
            </p>
          )}

          <button type="submit" className="admin-submit-btn">
            Register
          </button>

          <div className="admin-auth-links">
            <p>
              Have already an account?{' '}
              <Link to={ROUTES.ADMIN_LOGIN} className="admin-auth-link">
                Login here
              </Link>
            </p>
          </div>
        </form>
      </div>

      <AdminAuthCarousel />
    </div>
  );
}
