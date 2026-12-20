import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useClickOutside } from '../../hooks/useClickOutside.js';
import { ROUTES } from '../../constants/routes.js';

export function UserLayout() {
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
    await logout();
    navigate(ROUTES.HOME);
  };

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Usuario';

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
            <h4>Mi Perfil</h4>
            <img src="/icon.png" alt="Chepe Trips Icon" />
          </div>
          <button
            type="button"
            className="dashboard-sidebar-close"
            aria-label="Cerrar menú lateral"
            onClick={() => setSidebarOpen(false)}
          >
            &times;
          </button>
        </div>

        <ul className="dashboard-nav">
          <li>
            <NavLink
              to={ROUTES.USER_PROFILE}
              end
              className={({ isActive }) =>
                `dashboard-nav-link ${isActive ? 'active' : ''}`
              }
            >
              Inicio
            </NavLink>
          </li>
          <li>
            <NavLink
              to={ROUTES.USER_HISTORY}
              className={({ isActive }) =>
                `dashboard-nav-link ${isActive ? 'active' : ''}`
              }
            >
              Registro
            </NavLink>
          </li>
        </ul>
      </aside>

      <div className="dashboard-main">
        <nav className="dashboard-topbar" aria-label="User navigation">
          <div className="dashboard-topbar-left">
            <button
              type="button"
              className="dashboard-menu-btn"
              aria-label="Abrir menú lateral"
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
              <span id="dropdownUserName">{displayName}</span>
            </button>

            {dropdownOpen && (
              <div className="dashboard-user-dropdown" role="menu">
                <Link to={ROUTES.HOME} className="dashboard-dropdown-item" role="menuitem">
                  Página Principal
                </Link>
                <button
                  type="button"
                  id="logout"
                  className="dashboard-dropdown-item"
                  role="menuitem"
                  onClick={handleLogout}
                >
                  Cerrar sesión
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
