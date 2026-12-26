import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { isApiConfigured } from '../../services/api.js';

export function AdminLoginPage() {
  const { admin, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/admin/properties';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Admin Login | Homes Eleven';
  }, []);

  if (!loading && admin) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(trimmedEmail, password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-brand">
          <span className="brand-mark">
            H<span>11</span>
          </span>
          <span className="brand-copy">
            <strong>HOMES ELEVEN</strong>
            <small>ADMIN PORTAL</small>
          </span>
        </div>

        <h1>Sign in</h1>
        <p className="admin-login-subtitle">
          Manage property listings, pricing tables, images, and buyer enquiries.
        </p>

        {!isApiConfigured ? (
          <div className="form-status form-status-error" role="alert">
            <code>VITE_API_BASE_URL</code> is not set in <code>client/.env</code>.
            Add <code>VITE_API_BASE_URL=http://localhost:5000</code> and restart
            Vite to connect to the backend.
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="admin-login-form" noValidate>
          <label htmlFor="admin-email">Email address</label>
          <input
            id="admin-email"
            type="email"
            autoComplete="email"
            placeholder="Homeseleven07@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error ? (
            <div className="form-status form-status-error" role="alert">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            className="btn btn-blue form-submit"
            disabled={submitting || !isApiConfigured}
          >
            {submitting ? 'Signing in...' : 'Sign in to Dashboard'} <span>↗</span>
          </button>
        </form>

        <Link to="/" className="admin-back-home">
          ← Back to Homes Eleven website
        </Link>
      </div>
    </div>
  );
}
