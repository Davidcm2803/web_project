import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ProtectedRoute, AdminRoute } from '../../src/components/common/ProtectedRoute.jsx';
import { AuthContext } from '../../src/context/AuthContext.jsx';

function renderWithAuth(ui, { user = null, isAdmin = false, loading = false, initialRoute = '/protected' } = {}) {
  const value = {
    user,
    isAdmin,
    loading,
    authModalOpen: false,
    authModalMode: 'login',
    openAuthModal: vi.fn(),
    closeAuthModal: vi.fn(),
    setAuthModalMode: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    resetPassword: vi.fn(),
  };

  return render(
    <AuthContext.Provider value={value}>
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route path="/" element={<div>Home Redirect</div>} />
          <Route path="/admin/login" element={<div>Admin Login Redirect</div>} />
          <Route path="/protected" element={ui} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('ProtectedRoute & AdminRoute', () => {
  it('redirects unauthenticated users away from ProtectedRoute', () => {
    renderWithAuth(
      <ProtectedRoute>
        <div>Secret User Page</div>
      </ProtectedRoute>,
      { user: null }
    );
    expect(screen.getByText('Home Redirect')).toBeInTheDocument();
  });

  it('allows authenticated users into ProtectedRoute', () => {
    renderWithAuth(
      <ProtectedRoute>
        <div>Secret User Page</div>
      </ProtectedRoute>,
      { user: { uid: 'u1' } }
    );
    expect(screen.getByText('Secret User Page')).toBeInTheDocument();
  });

  it('redirects regular users away from AdminRoute to /admin/login', () => {
    renderWithAuth(
      <AdminRoute>
        <div>Admin Dashboard</div>
      </AdminRoute>,
      { user: { uid: 'u1', email: 'regular@user.com' }, isAdmin: false }
    );
    expect(screen.getByText('Admin Login Redirect')).toBeInTheDocument();
  });

  it('allows authorized admins into AdminRoute', () => {
    renderWithAuth(
      <AdminRoute>
        <div>Admin Dashboard</div>
      </AdminRoute>,
      { user: { uid: 'a1', email: 'admin@chepeadmin.com' }, isAdmin: true }
    );
    expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
  });
});
