import { createContext, useState, useEffect, useCallback, useMemo, useContext } from 'react';
import { AuthContext } from './AuthContext.jsx';
import {
  getCartItems,
  addTourToCart,
  removeTourFromCart,
} from '../services/firebase/cartService.js';

export const CartContext = createContext(null);

export function CartProvider({ children }) {
  const auth = useContext(AuthContext);
  const userId = auth?.user?.uid || null;

  const [cartItems, setCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!userId) {
      setCartItems([]);
      return [];
    }
    setCartLoading(true);
    try {
      const items = await getCartItems(userId);
      setCartItems(items);
      return items;
    } finally {
      setCartLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refreshCart().catch(() => {
      setCartItems([]);
    });
  }, [refreshCart]);

  const addItem = useCallback(
    async (tourItem) => {
      if (!userId) {
        throw new Error('User must be logged in.');
      }
      const created = await addTourToCart(userId, tourItem);
      setCartItems((prev) => [...prev, created]);
      return created;
    },
    [userId]
  );

  const removeItem = useCallback(
    async (itemId) => {
      if (!userId) return;
      await removeTourFromCart(userId, itemId);
      setCartItems((prev) => prev.filter((item) => item.id !== itemId));
    },
    [userId]
  );

  const clearLocalCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const value = useMemo(
    () => ({
      cartItems,
      cartCount: cartItems.length,
      cartLoading,
      refreshCart,
      addItem,
      removeItem,
      clearLocalCart,
    }),
    [cartItems, cartLoading, refreshCart, addItem, removeItem, clearLocalCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
