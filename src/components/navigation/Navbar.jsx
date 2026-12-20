import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useCart } from '../../context/CartContext.jsx';
import { useClickOutside } from '../../hooks/useClickOutside.js';
import { ROUTES } from '../../constants/routes.js';
import { DESTINATION_LINKS } from '../../constants/categories.js';
import { showMemeAlert } from '../../utils/alerts.js';
import { isSafeImageSrc } from '../../utils/imageResolver.js';

export function Navbar() {
  const { user, isAdmin, openAuthModal, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [destinationsOpen, setDestinationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.photoURL]);

  const safePhotoUrl =
    user?.photoURL && isSafeImageSrc(user.photoURL) && !avatarFailed
      ? user.photoURL
      : null;

  const dropdownRef = useRef(null);
  const userMenuRef = useRef(null);
  const searchInputRef = useRef(null);

  useClickOutside(dropdownRef, () => setDestinationsOpen(false), destinationsOpen);
  useClickOutside(userMenuRef, () => setUserMenuOpen(false), userMenuOpen);

  // Close all menus when navigating to a new route or hash
  useEffect(() => {
    setMenuOpen(false);
    setDestinationsOpen(false);
    setUserMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.hash, location.search]);

  // Keyboard Escape closes open overlays
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setDestinationsOpen(false);
        setUserMenuOpen(false);
        setSearchOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Auto-focus search input when opened
  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmed = searchText.trim();

    if (!trimmed) {
      showMemeAlert({
        text: 'Por favor, ingresa un término de búsqueda.',
        imageKey: 'NOTHING_HERE',
        alt: 'peroaqui-nohay-nada.jpg',
      });
      return;
    }

    setSearchOpen(false);
    setMenuOpen(false);
    setSearchText('');
    navigate(`${ROUTES.SEARCH}?searchQuery=${encodeURIComponent(trimmed)}`);
  };

  const handleUserButtonClick = () => {
    if (user) {
      setUserMenuOpen((prev) => !prev);
    } else {
      setMenuOpen(false);
      openAuthModal('login');
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setUserMenuOpen(false);
      setMenuOpen(false);
      await showMemeAlert({
        text: 'Logged out successfully.',
        imageKey: 'LOGOUT_YODA',
        alt: 'cerrar-sesion-yoda.jpeg',
      });
    } catch {
      showMemeAlert({
        text: 'Failed to log out. Please try again.',
        imageKey: 'ERROR',
      });
    }
  };

  return (
    <header className="header">
      <div className="header-inner">
        <div className="box-logo">
          <Link to={ROUTES.HOME} className="logo">
            Chepe Trips
          </Link>
        </div>

        <button
          type="button"
          className="hamburger-btn"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <i className={menuOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars'} aria-hidden="true" />
        </button>

        <div
          className={`mobile-nav-backdrop ${menuOpen ? 'is-open' : ''}`}
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
        />

        <nav
          id="primary-navigation"
          aria-label="Main navigation"
          className={`navbar ${menuOpen ? 'is-open' : ''}`}
        >
          <NavLink
            to={ROUTES.HOME}
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Home
          </NavLink>

          <div
            ref={dropdownRef}
            className={`dropdown ${destinationsOpen ? 'is-open' : ''}`}
          >
            <div className="dropdown-mobile-row">
              <NavLink
                to={ROUTES.DESTINATIONS}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Destinations
              </NavLink>
              <button
                type="button"
                className="dropdown-trigger-btn"
                aria-label="Toggle Destinations submenu"
                aria-expanded={destinationsOpen}
                onClick={() => setDestinationsOpen((prev) => !prev)}
              >
                <i className="fa-solid fa-chevron-down" aria-hidden="true" />
              </button>
            </div>

            <div className="dropdown-menu" role="menu">
              <div className="dropdown-content">
                <img
                  src="/asset/planetario.jpg"
                  alt="Planetario"
                  className="dropdown-image"
                />
                <div className="dropdown-text">
                  <h2>Destinations in San José</h2>
                  {DESTINATION_LINKS.map((item) => (
                    <Link
                      key={item.hash}
                      to={`${ROUTES.DESTINATIONS}${item.hash}`}
                      role="menuitem"
                      onClick={() => {
                        setDestinationsOpen(false);
                        setMenuOpen(false);
                      }}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <NavLink
            to={ROUTES.TOURS}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Tours
          </NavLink>

          <NavLink
            to={ROUTES.CONTACTS}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Contact
          </NavLink>

          <div className="nav-actions">
            <NavLink
              to={ROUTES.PAYMENT}
              className={({ isActive }) => `cart-link ${isActive ? 'active' : ''}`}
              aria-label={`Shopping cart (${cartCount} items)`}
            >
              <i className="fa-solid fa-cart-shopping" aria-hidden="true" />
              {user && cartCount > 0 && (
                <span className="cart-badge" aria-hidden="true">
                  {cartCount}
                </span>
              )}
            </NavLink>

            <div className="user-menu-wrapper" ref={userMenuRef}>
              <button
                type="button"
                className={`nav-icon-btn ${user ? 'authenticated' : ''}`}
                aria-label={user ? 'Open user menu' : 'Log in'}
                aria-expanded={user ? userMenuOpen : undefined}
                aria-haspopup={user ? 'menu' : undefined}
                onClick={handleUserButtonClick}
              >
                {safePhotoUrl ? (
                  <img
                    src={safePhotoUrl}
                    alt={user.displayName || 'User avatar'}
                    className="nav-user-avatar"
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                  />
                ) : (
                  <i className="fa-solid fa-user" aria-hidden="true" />
                )}
              </button>

              {user && userMenuOpen && (
                <div className="user-dropdown" role="menu">
                  <div className="user-dropdown-name">
                    {user.displayName || user.email}
                  </div>
                  <ul>
                    <li>
                      <Link
                        to={ROUTES.USER_PROFILE}
                        className="user-dropdown-link"
                        role="menuitem"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        My Profile
                      </Link>
                    </li>
                    {isAdmin && (
                      <li>
                        <Link
                          to={ROUTES.ADMIN_DASHBOARD}
                          className="user-dropdown-link"
                          role="menuitem"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          Admin Panel
                        </Link>
                      </li>
                    )}
                    <li>
                      <button
                        type="button"
                        className="user-dropdown-logout"
                        role="menuitem"
                        onClick={handleLogout}
                      >
                        Log Out
                      </button>
                    </li>
                  </ul>
                </div>
              )}
            </div>

            <button
              type="button"
              className="nav-icon-btn"
              aria-label="Open search"
              aria-expanded={searchOpen}
              onClick={() => {
                setSearchOpen(true);
                setMenuOpen(false);
              }}
            >
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
            </button>
          </div>
        </nav>

        <div className={`searchBox ${searchOpen ? 'active' : ''}`} aria-hidden={!searchOpen}>
          <form className="searchBox-form" onSubmit={handleSearchSubmit}>
            <input
              ref={searchInputRef}
              id="searchInput"
              type="text"
              placeholder="Search here..."
              aria-label="Search tours"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <button type="submit" className="nav-icon-btn" aria-label="Submit search">
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="nav-icon-btn"
              aria-label="Close search"
              onClick={() => setSearchOpen(false)}
            >
              <i className="fa-solid fa-xmark" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
