import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useClickOutside } from '../../hooks/useClickOutside.js';
import { ROUTES } from '../../constants/routes.js';
import { showMemeAlert } from '../../utils/alerts.js';

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useClickOutside(dropdownRef, () => setDropdownOpen(false), dropdownOpen);

  useEffect(() => {
    setSidebarOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate(ROUTES.HOME);
    } catch {
      showMemeAlert({
        text: 'Failed to log out. Please try again.',
        imageKey: 'ERROR',
      });
    }
  };

  const displayName = user?.displayName || user?.email || 'Admin';

  return (
    <div className="dashboard-shell">
      <div
        className={`dashboard-backdrop ${sidebarOpen ? 'is-open' : ''}`}
        aria-hidden="true"
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`dashboard-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="dashboard-sidebar-header">
          <div className="dashboard-sidebar-brand">
            <h4>Administration</h4>
            <img src="/icon.png" alt="Chepe Trips Icon" />
          </div>
          <button
            type="button"
            className="dashboard-sidebar-close"
            aria-label="Close admin sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            &times;
          </button>
        </div>

        <ul className="dashboard-nav">
          <li>
            <NavLink
              to={ROUTES.ADMIN_DASHBOARD}
              end
              className={({ isActive }) =>
                `dashboard-nav-link ${isActive ? 'active' : ''}`
              }
            >
              Home
            </NavLink>
          </li>
          <li>
            <NavLink
              to={ROUTES.ADMIN_NEW_TOUR}
              className={({ isActive }) =>
                `dashboard-nav-link ${isActive ? 'active' : ''}`
              }
            >
              Nuevo Tour
            </NavLink>
          </li>
          <li>
            <NavLink
              to={ROUTES.ADMIN_NEW_EVENT}
              className={({ isActive }) =>
                `dashboard-nav-link ${isActive ? 'active' : ''}`
              }
            >
              Nuevo Tour Local
            </NavLink>
          </li>
          <li>
            <NavLink
              to={ROUTES.ADMIN_TOURS}
              className={({ isActive }) =>
                `dashboard-nav-link ${isActive ? 'active' : ''}`
              }
            >
              My tours
            </NavLink>
          </li>
        </ul>
      </aside>

      <div className="dashboard-main">
        <nav className="dashboard-topbar" aria-label="Admin navigation">
          <div className="dashboard-topbar-left">
            <button
              type="button"
              className="dashboard-menu-btn"
              aria-label="Open admin sidebar"
              onClick={() => setSidebarOpen(true)}
            >
              <i className="fa-solid fa-bars" aria-hidden="true" />
            </button>
            <Link to={ROUTES.HOME} className="dashboard-brand">
              Chepetrips
            </Link>
          </div>

          <div className="dashboard-user-menu" ref={dropdownRef}>
            <button
              type="button"
              className="dashboard-user-btn"
              aria-expanded={dropdownOpen}
              onClick={() => setDropdownOpen((prev) => !prev)}
            >
              <i className="fa-solid fa-circle-user" aria-hidden="true" />
              <span id="user-display-name">{displayName}</span>
            </button>

            {dropdownOpen && (
              <div className="dashboard-user-dropdown" role="menu">
                <Link to={ROUTES.HOME} className="dashboard-dropdown-item" role="menuitem">
                  Sitio Público
                </Link>
                <hr className="dashboard-dropdown-divider" />
                <button
                  type="button"
                  id="logout-btn"
                  className="dashboard-dropdown-item"
                  role="menuitem"
                  onClick={handleLogout}
                >
                  Log Out
                </button>
              </div>
            )}
          </div>
        </nav>

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
