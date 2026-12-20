import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../navigation/Navbar.jsx';
import { AuthModal } from '../navigation/AuthModal.jsx';
import { Footer } from './Footer.jsx';
import { useAuth } from '../../hooks/useAuth.js';

export function PublicLayout() {
  const location = useLocation();
  const { openAuthModal } = useAuth();

  useEffect(() => {
    if (location.state?.openLogin) {
      openAuthModal('login');
    }
  }, [location.state, openAuthModal]);

  return (
    <>
      <Navbar />
      <AuthModal />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
