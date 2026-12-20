import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { Navbar } from '../../src/components/navigation/Navbar.jsx';
import { AuthContext } from '../../src/context/AuthContext.jsx';
import { CartContext } from '../../src/context/CartContext.jsx';

vi.mock('../../src/utils/alerts.js', () => ({
  showMemeAlert: vi.fn().mockResolvedValue({}),
  showConfirmDialog: vi.fn().mockResolvedValue(true),
}));

import { showMemeAlert } from '../../src/utils/alerts.js';

function renderNavbar({
  initialRoute = '/',
  user = null,
  isAdmin = false,
  cartCount = 0,
  openAuthModal = vi.fn(),
  logout = vi.fn().mockResolvedValue(),
} = {}) {
  const authValue = {
    user,
    loading: false,
    isAdmin,
    authModalOpen: false,
    authModalMode: 'login',
    openAuthModal,
    closeAuthModal: vi.fn(),
    setAuthModalMode: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout,
    resetPassword: vi.fn(),
  };

  const cartValue = {
    cartItems: [],
    cartCount,
    cartLoading: false,
    refreshCart: vi.fn(),
    addItem: vi.fn(),
    removeItem: vi.fn(),
    clearLocalCart: vi.fn(),
  };

  return {
    openAuthModal,
    logout,
    ...render(
      <AuthContext.Provider value={authValue}>
        <CartContext.Provider value={cartValue}>
          <MemoryRouter initialEntries={[initialRoute]}>
            <Navbar />
            <Routes>
              <Route path="/" element={<div>Home View</div>} />
              <Route path="/tours" element={<div>Tours View</div>} />
              <Route path="/destinations" element={<div>Destinations View</div>} />
              <Route path="/contacts" element={<div>Contacts View</div>} />
              <Route path="/search" element={<div>Search View</div>} />
              <Route path="/payment" element={<div>Payment View</div>} />
              <Route path="/user" element={<div>User Profile View</div>} />
            </Routes>
          </MemoryRouter>
        </CartContext.Provider>
      </AuthContext.Provider>
    ),
  };
}

describe('Navbar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('marks the active route link', () => {
    renderNavbar({ initialRoute: '/tours' });
    const toursLink = screen.getByRole('link', { name: 'Tours' });
    const homeLink = screen.getByRole('link', { name: 'Home' });
    expect(toursLink).toHaveClass('active');
    expect(homeLink).not.toHaveClass('active');
  });

  it('toggles mobile hamburger menu and closes it on Escape and navigation', async () => {
    const user = userEvent.setup();
    renderNavbar({ initialRoute: '/' });

    const hamburger = screen.getByRole('button', { name: /open navigation menu/i });
    const nav = screen.getByRole('navigation', { name: /main navigation/i });

    expect(hamburger).toHaveAttribute('aria-expanded', 'false');
    await user.click(hamburger);
    expect(hamburger).toHaveAttribute('aria-expanded', 'true');
    expect(nav).toHaveClass('is-open');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(nav).not.toHaveClass('is-open');

    await user.click(screen.getByRole('button', { name: /open navigation menu/i }));
    expect(nav).toHaveClass('is-open');

    await user.click(screen.getByRole('link', { name: 'Tours' }));
    expect(nav).not.toHaveClass('is-open');
    expect(screen.getByText('Tours View')).toBeInTheDocument();
  });

  it('toggles destinations submenu with keyboard/click button', async () => {
    const user = userEvent.setup();
    renderNavbar();

    const trigger = screen.getByRole('button', { name: /toggle destinations submenu/i });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menuitem', { name: 'La Carpio' })).toBeInTheDocument();
  });

  it('shows meme alert when submitting empty search and navigates on valid query', async () => {
    const user = userEvent.setup();
    renderNavbar();

    await user.click(screen.getByRole('button', { name: /open search/i }));
    await user.click(screen.getByRole('button', { name: /submit search/i }));
    expect(showMemeAlert).toHaveBeenCalledWith(
      expect.objectContaining({ imageKey: 'NOTHING_HERE' })
    );

    const searchInput = screen.getByLabelText(/search tours/i);
    await user.type(searchInput, 'Museo{Enter}');
    expect(screen.getByText('Search View')).toBeInTheDocument();
  });

  it('opens auth modal when unauthenticated user clicks user button', async () => {
    const user = userEvent.setup();
    const { openAuthModal } = renderNavbar({ user: null });

    await user.click(screen.getByRole('button', { name: /log in/i }));
    expect(openAuthModal).toHaveBeenCalledWith('login');
  });

  it('shows user dropdown, cart badge and triggers logout when authenticated', async () => {
    const user = userEvent.setup();
    const mockUser = { uid: 'u1', displayName: 'Sofía', email: 'sofia@test.com' };
    const { logout } = renderNavbar({ user: mockUser, cartCount: 3 });

    expect(screen.getByRole('link', { name: /shopping cart \(3 items\)/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /open user menu/i }));

    expect(screen.getByText('Sofía')).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'My Profile' })).toBeInTheDocument();

    await user.click(screen.getByRole('menuitem', { name: 'Log Out' }));
    expect(logout).toHaveBeenCalledTimes(1);
    expect(showMemeAlert).toHaveBeenCalledWith(
      expect.objectContaining({ imageKey: 'LOGOUT_YODA' })
    );
  });

  it('renders user Google avatar photo when photoURL is valid', () => {
    const mockUser = {
      uid: 'g1',
      displayName: 'Google Viajero',
      email: 'g@test.com',
      photoURL: 'https://lh3.googleusercontent.com/a/photo.jpg',
    };
    renderNavbar({ user: mockUser });

    const avatar = screen.getByAltText('Google Viajero');
    expect(avatar).toHaveAttribute('src', mockUser.photoURL);
    expect(avatar).toHaveAttribute('referrerpolicy', 'no-referrer');
  });

  it('shows Admin Panel link only when user is an admin', async () => {
    const user = userEvent.setup();
    renderNavbar({
      user: { uid: 'u1', displayName: 'Regular', email: 'regular@test.com' },
      isAdmin: false,
    });
    await user.click(screen.getByRole('button', { name: /open user menu/i }));
    expect(screen.queryByRole('menuitem', { name: 'Admin Panel' })).not.toBeInTheDocument();

    renderNavbar({
      user: { uid: 'a1', displayName: 'Dav Castillo', email: 'davidcm2803@gmail.com' },
      isAdmin: true,
    });
    const userButtons = screen.getAllByRole('button', { name: /open user menu/i });
    await user.click(userButtons[userButtons.length - 1]);
    expect(screen.getByRole('menuitem', { name: 'Admin Panel' })).toBeInTheDocument();
  });
});
