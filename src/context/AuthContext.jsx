import { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  subscribeToAuthState,
  loginUser,
  loginWithGoogle as loginWithGoogleService,
  resolveGoogleRedirectResult,
  registerUser,
  logoutUser,
  sendResetPasswordEmail,
} from '../services/firebase/authService.js';
import { isAdminEmail } from '../utils/validators.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');

  useEffect(() => {
    resolveGoogleRedirectResult().then((redirectUser) => {
      if (redirectUser) {
        setUser(redirectUser);
        setAuthModalOpen(false);
      }
    });

    const unsubscribe = subscribeToAuthState((firebaseUser) => {
      setUser(firebaseUser || null);
      setLoading(false);
    });

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const isAdmin = useMemo(
    () => Boolean(user?.email && isAdminEmail(user.email)),
    [user]
  );

  const openAuthModal = useCallback((mode = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const login = useCallback(async (email, password, rememberMe = true) => {
    const loggedUser = await loginUser(email, password, rememberMe);
    setUser(loggedUser);
    setAuthModalOpen(false);
    return loggedUser;
  }, []);

  const loginWithGoogle = useCallback(async (rememberMe = true) => {
    const googleUser = await loginWithGoogleService(rememberMe);
    if (googleUser) {
      setUser(googleUser);
      setAuthModalOpen(false);
    }
    return googleUser;
  }, []);

  const register = useCallback(async (payload) => {
    const newUser = await registerUser(payload);
    setUser(newUser);
    setAuthModalOpen(false);
    return newUser;
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    setUser(null);
  }, []);

  const resetPassword = useCallback(async (email) => {
    await sendResetPasswordEmail(email);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAdmin,
      authModalOpen,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      setAuthModalMode,
      login,
      loginWithGoogle,
      register,
      logout,
      resetPassword,
    }),
    [
      user,
      loading,
      isAdmin,
      authModalOpen,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      login,
      loginWithGoogle,
      register,
      logout,
      resetPassword,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
