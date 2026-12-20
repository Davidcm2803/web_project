import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { EventDetailPage } from '../../src/pages/EventDetailPage.jsx';
import { AuthContext } from '../../src/context/AuthContext.jsx';
import { CartContext } from '../../src/context/CartContext.jsx';

const mockAddReview = vi.fn();
vi.mock('../../src/services/firebase/reviewsService.js', () => ({
  addReview: (...args) => mockAddReview(...args),
}));

vi.mock('../../src/services/firebase/tripsService.js', () => ({
  getTripById: vi.fn(),
}));

vi.mock('../../src/utils/alerts.js', () => ({
  showMemeAlert: vi.fn().mockResolvedValue({}),
}));

import { showMemeAlert } from '../../src/utils/alerts.js';

function renderEventDetail({ user = null, addItem = vi.fn().mockResolvedValue({}), tourState } = {}) {
  const defaultTour = {
    id: 'tour-1',
    titulo: 'Teatro Nacional',
    descripcion: 'Recorrido cultural por San José',
    precio: 35,
    categoria: 'Teatro',
    actividades: 'Entrada\nGuía experto',
    imagenUrl: 'https://example.com/teatro.jpg',
    ubicacion: 'javascript:alert(1)',
  };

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
    cartItems: [],
    cartCount: 0,
    cartLoading: false,
    refreshCart: vi.fn(),
    addItem,
    removeItem: vi.fn(),
    clearLocalCart: vi.fn(),
  };

  return {
    addItem,
    ...render(
      <AuthContext.Provider value={authValue}>
        <CartContext.Provider value={cartValue}>
          <MemoryRouter
            initialEntries={[
              { pathname: '/event-detail/tour-1', state: { tour: tourState || defaultTour } },
            ]}
          >
            <Routes>
              <Route path="/event-detail/:id" element={<EventDetailPage />} />
            </Routes>
          </MemoryRouter>
        </CartContext.Provider>
      </AuthContext.Provider>
    ),
  };
}

describe('EventDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders tour details and hides unsafe javascript: map links', () => {
    renderEventDetail();
    expect(screen.getByRole('heading', { name: 'Teatro Nacional' })).toBeInTheDocument();
    expect(screen.getByText('$35')).toBeInTheDocument();
    expect(screen.getByText('Entrada')).toBeInTheDocument();
    expect(screen.getByText('Guía experto')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /open in google maps/i })).not.toBeInTheDocument();
  });

  it('blocks ordering when unauthenticated and adds to cart when authenticated', async () => {
    const user = userEvent.setup();
    const { addItem } = renderEventDetail({ user: null });

    await user.click(screen.getByRole('button', { name: 'Order' }));
    expect(addItem).not.toHaveBeenCalled();
    expect(showMemeAlert).toHaveBeenCalledWith(
      expect.objectContaining({ imageKey: 'LOGIN_FOR_CART' })
    );

    const authAddItem = vi.fn().mockResolvedValue({ id: 'c1' });
    renderEventDetail({
      user: { uid: 'u1', email: 'a@b.com' },
      addItem: authAddItem,
    });

    const orderButtons = screen.getAllByRole('button', { name: 'Order' });
    await user.click(orderButtons[orderButtons.length - 1]);

    await waitFor(() => {
      expect(authAddItem).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Teatro Nacional',
          price: '$35',
        })
      );
    });
  });

  it('submits a valid review', async () => {
    const user = userEvent.setup();
    mockAddReview.mockResolvedValue({ id: 'r1' });

    renderEventDetail();
    await user.type(screen.getByPlaceholderText(/tu nombre/i), 'Daniel');
    await user.type(screen.getByPlaceholderText(/escribe tu reseña/i), 'Muy bonito lugar!');
    await user.selectOptions(screen.getByLabelText(/rating stars/i), '4');
    await user.click(screen.getByRole('button', { name: /enviar reseña/i }));

    await waitFor(() => {
      expect(mockAddReview).toHaveBeenCalledWith({
        name: 'Daniel',
        text: 'Muy bonito lugar!',
        stars: '4',
      });
    });
  });
});
