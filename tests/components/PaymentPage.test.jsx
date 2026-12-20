import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { PaymentPage } from '../../src/pages/PaymentPage.jsx';
import { AuthContext } from '../../src/context/AuthContext.jsx';
import { CartContext } from '../../src/context/CartContext.jsx';

vi.mock('../../src/services/stripeService.js', () => ({
  getStripePromise: () => null,
}));

vi.mock('../../src/utils/alerts.js', () => ({
  showMemeAlert: vi.fn().mockResolvedValue({}),
}));

function renderPayment({ user = { uid: 'u1' }, cartItems = [], removeItem = vi.fn() } = {}) {
  const authValue = {
    user,
    loading: false,
    isAdmin: false,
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

  const cartValue = {
    cartItems,
    cartCount: cartItems.length,
    cartLoading: false,
    refreshCart: vi.fn(),
    addItem: vi.fn(),
    removeItem,
    clearLocalCart: vi.fn(),
  };

  return {
    removeItem,
    ...render(
      <AuthContext.Provider value={authValue}>
        <CartContext.Provider value={cartValue}>
          <MemoryRouter>
            <PaymentPage />
          </MemoryRouter>
        </CartContext.Provider>
      </AuthContext.Provider>
    ),
  };
}

describe('PaymentPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows empty cart state and zero totals', () => {
    renderPayment({ cartItems: [] });
    expect(screen.getByText(/you have 0 items in your cart/i)).toBeInTheDocument();
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
    expect(screen.getAllByText('$0.00').length).toBeGreaterThanOrEqual(2);
  });

  it('calculates subtotal, $10 service fee and total, sorts items and removes an item', async () => {
    const user = userEvent.setup();
    const removeItem = vi.fn().mockResolvedValue();
    const items = [
      { id: 'c1', title: 'Cheap Tour', price: '$20', date: '2026-12-20', image: 'https://example.com/1.jpg' },
      { id: 'c2', title: 'Expensive Tour', price: '$80', date: '2026-12-21', image: 'https://example.com/2.jpg' },
    ];

    renderPayment({ cartItems: items, removeItem });

    expect(screen.getByText(/you have 2 items in your cart/i)).toBeInTheDocument();
    expect(document.getElementById('subtotal')).toHaveTextContent('$100.00');
    expect(document.getElementById('total')).toHaveTextContent('$110.00');
    expect(document.getElementById('checkout-amount')).toHaveTextContent('$110.00');

    // Default desc order: Expensive Tour first
    let headings = screen.getAllByRole('heading', { level: 5 }).map((el) => el.textContent);
    expect(headings.slice(0, 2)).toEqual(['Expensive Tour', 'Cheap Tour']);

    // Sort asc: Cheap Tour first
    await user.selectOptions(screen.getByLabelText(/sort by/i), 'asc');
    headings = screen.getAllByRole('heading', { level: 5 }).map((el) => el.textContent);
    expect(headings.slice(0, 2)).toEqual(['Cheap Tour', 'Expensive Tour']);

    // Remove first item (Cheap Tour)
    const removeButtons = screen.getAllByRole('button', { name: /eliminar/i });
    await user.click(removeButtons[0]);
    expect(removeItem).toHaveBeenCalledWith('c1');
  });
});
