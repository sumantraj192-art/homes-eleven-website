import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export function AdminLayout({
  title,
  subtitle,
  children,
  actions = null,
  newLeadsCount = 0,
}) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div className="container admin-header-inner">
          <div className="admin-header-left">
            <Link className="brand brand-footer" to="/admin/dashboard">
              <span className="brand-mark">
                H<span>11</span>
              </span>
              <span className="brand-copy">
                <strong>HOMES ELEVEN</strong>
                <small>ADMIN PORTAL</small>
              </span>
            </Link>
            <nav className="admin-nav" aria-label="Admin navigation">
              <NavLink
                to="/admin/dashboard"
                className={({ isActive }) => (isActive ? 'is-active' : '')}
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/admin/properties"
                className={({ isActive }) => (isActive ? 'is-active' : '')}
              >
                Properties
              </NavLink>
              <NavLink
                to="/admin/enquiries"
                className={({ isActive }) => (isActive ? 'is-active' : '')}
              >
                Enquiries
                {newLeadsCount > 0 ? (
                  <span className="admin-nav-badge">{newLeadsCount}</span>
                ) : null}
              </NavLink>
            </nav>
          </div>

          <div className="admin-header-right">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-site-link"
            >
              View Live Site ↗
            </a>
            {admin?.email ? (
              <span className="admin-user-email">{admin.email}</span>
            ) : null}
            <button
              type="button"
              className="admin-logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container admin-main">
        <div className="admin-page-head">
          <div>
            <h1>{title}</h1>
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          {actions ? <div className="admin-page-actions">{actions}</div> : null}
        </div>
        {children}
      </main>
    </div>
  );
}
