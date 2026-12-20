import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { useCart } from '../context/CartContext.jsx';
import {
  completeCartCheckout,
  getPurchaseHistory,
} from '../services/firebase/cartService.js';
import { getStripePromise } from '../services/stripeService.js';
import { SERVICE_FEE } from '../constants/categories.js';
import { ROUTES } from '../constants/routes.js';
import { parsePrice, formatCurrency } from '../utils/formatters.js';
import { showMemeAlert } from '../utils/alerts.js';
import { SafeImage } from '../components/common/SafeImage.jsx';
import { AuthModal } from '../components/navigation/AuthModal.jsx';

export function PaymentPage() {
  const { user, loading: authLoading, openAuthModal } = useAuth();
  const { cartItems, cartLoading, removeItem, clearLocalCart } = useCart();

  const [sortOrder, setSortOrder] = useState('desc');
  const [cardholderName, setCardholderName] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [purchaseHistory, setPurchaseHistory] = useState([]);
  const [stripeError, setStripeError] = useState('');

  const cardContainerRef = useRef(null);
  const stripeRef = useRef(null);
  const cardElementRef = useRef(null);
  const alertShownRef = useRef(false);

  // Prompt login once if visitor is unauthenticated
  useEffect(() => {
    if (!authLoading && !user && !alertShownRef.current) {
      alertShownRef.current = true;
      showMemeAlert({
        text: 'Por favor, inicia sesión para agregar al carrito.',
        imageKey: 'LOGIN_FOR_CART',
        alt: 'login-para-usar-carrito.jpeg',
      });
    }
  }, [authLoading, user]);

  // Mount Stripe Card Element lazily and clean up on unmount
  useEffect(() => {
    const promise = getStripePromise();
    if (!promise || !cardContainerRef.current) return undefined;

    let mounted = true;
    promise
      .then((stripeInstance) => {
        if (!mounted || !stripeInstance || !cardContainerRef.current) return;
        stripeRef.current = stripeInstance;
        const elements = stripeInstance.elements();
        const cardElement = elements.create('card');
        cardElement.mount(cardContainerRef.current);
        cardElementRef.current = cardElement;
      })
      .catch(() => {
        if (mounted) {
          setStripeError('Unable to load payment widget right now.');
        }
      });

    return () => {
      mounted = false;
      if (cardElementRef.current) {
        try {
          cardElementRef.current.unmount();
        } catch {
          // Ignore unmount race
        }
        cardElementRef.current = null;
      }
    };
  }, []);

  const sortedItems = useMemo(() => {
    const copy = [...cartItems];
    copy.sort((a, b) => {
      const priceA = parsePrice(a.price);
      const priceB = parsePrice(b.price);
      return sortOrder === 'asc' ? priceA - priceB : priceB - priceA;
    });
    return copy;
  }, [cartItems, sortOrder]);

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + parsePrice(item.price), 0),
    [cartItems]
  );

  const total = cartItems.length > 0 ? subtotal + SERVICE_FEE : 0;

  const handleRemove = async (itemId) => {
    try {
      await removeItem(itemId);
    } catch {
      showMemeAlert({
        text: 'Error al eliminar el producto del carrito.',
        imageKey: 'ERROR',
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!user) {
      await showMemeAlert({
        text: 'Por favor, inicia sesión para realizar el pago.',
        imageKey: 'PLEASE_LOGIN',
      });
      return;
    }

    if (cartItems.length === 0) {
      await showMemeAlert({
        text: 'El carrito está vacío.',
        imageKey: 'EMPTY_CART',
        alt: 'empty-cart.jpg',
      });
      return;
    }

    setSubmitting(true);
    try {
      let tokenId = null;

      if (stripeRef.current && cardElementRef.current) {
        const { token, error } = await stripeRef.current.createToken(
          cardElementRef.current,
          {
            name: cardholderName.trim() || undefined,
            address_zip: postalCode.trim() || undefined,
          }
        );

        if (error) {
          await showMemeAlert({
            text: `Error: ${error.message}`,
            imageKey: 'ERROR',
            alt: 'errorrrrrrrrrrrrrrrrrrrrr.jpeg',
          });
          setSubmitting(false);
          return;
        }
        tokenId = token?.id || null;
      }

      const result = await completeCartCheckout(user.uid, { tokenId });
      if (result.empty) {
        await showMemeAlert({
          text: 'El carrito está vacío.',
          imageKey: 'EMPTY_CART',
          alt: 'empty-cart.jpg',
        });
        return;
      }

      clearLocalCart();
      setPaymentCompleted(true);
      const history = await getPurchaseHistory(user.uid).catch(() => result.purchases);
      setPurchaseHistory(history);

      await showMemeAlert({
        text: 'Pago realizado con exito',
        imageKey: 'SUCCESS',
        alt: 'the-success-kid.jpg',
      });
    } catch {
      await showMemeAlert({
        text: 'Error al registrar la compra. Intenta de nuevo.',
        imageKey: 'ERROR',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="payment-page" aria-label="Shopping cart and checkout">
      <AuthModal />
      <div className="payment-shell">
        <div className="payment-grid">
          <div>
            <Link to={ROUTES.HOME} className="payment-back-link">
              <i className="fas fa-long-arrow-alt-left" aria-hidden="true" /> Home Page
            </Link>
            <hr className="payment-divider" />

            <div className="payment-header-bar">
              <div>
                <p>Shopping cart</p>
                <p id="cart-count">You have {cartItems.length} items in your cart</p>
              </div>
              <div>
                <label htmlFor="sort-price">
                  Sort by:
                  <select
                    id="sort-price"
                    className="payment-sort-select"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                  >
                    <option value="desc">Price: High to Low</option>
                    <option value="asc">Price: Low to High</option>
                  </select>
                </label>
              </div>
            </div>

            {!authLoading && !user && (
              <div className="payment-login-banner">
                <span>Inicia sesión para ver y pagar tu carrito.</span>
                <button
                  type="button"
                  className="payment-login-btn"
                  onClick={() => openAuthModal('login')}
                >
                  Iniciar sesión / Google
                </button>
              </div>
            )}

            {cartLoading ? (
              <p>Loading cart...</p>
            ) : sortedItems.length === 0 ? (
              <p className="empty-state">Your cart is empty.</p>
            ) : (
              <div id="product-list" className="payment-items-grid">
                {sortedItems.map((product) => (
                  <article key={product.id} className="payment-item-card">
                    <SafeImage
                      src={product.image}
                      alt={product.title || 'Tour'}
                      title={product.title}
                    />
                    <div className="payment-item-body">
                      <h5>{product.title}</h5>
                      <p>
                        <strong>Precio:</strong> {product.price}
                      </p>
                      <p>
                        <strong>Fecha:</strong> {product.date}
                      </p>
                      <button
                        type="button"
                        className="payment-remove-btn"
                        onClick={() => handleRemove(product.id)}
                      >
                        <i className="fas fa-trash-alt" aria-hidden="true" /> Eliminar
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="payment-card-panel">
            <h5>Card details</h5>
            <div className="payment-card-icons" aria-hidden="true">
              <i className="fab fa-cc-mastercard" />
              <i className="fab fa-cc-visa" />
              <i className="fab fa-cc-amex" />
              <i className="fab fa-cc-paypal" />
            </div>

            <form id="payment-form" onSubmit={handleSubmit}>
              <div className="payment-form-group">
                <input
                  type="text"
                  id="typeName"
                  className="payment-input"
                  placeholder="Cardholder's Name"
                  value={cardholderName}
                  onChange={(e) => setCardholderName(e.target.value)}
                />
                <label htmlFor="typeName">Cardholder&apos;s Name</label>
              </div>

              <div className="payment-form-group">
                <div
                  id="card-element"
                  ref={cardContainerRef}
                  className="stripe-card-element"
                />
                {stripeError && <p className="form-error">{stripeError}</p>}
              </div>

              <div className="payment-form-group">
                <input
                  type="text"
                  id="postal-code"
                  className="payment-input"
                  placeholder="Postal Code"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                />
                <label htmlFor="postal-code">Postal Code</label>
              </div>

              <hr className="payment-divider" />

              <div className="payment-summary-row">
                <span>Subtotal</span>
                <span id="subtotal">{formatCurrency(subtotal)}</span>
              </div>

              <div className="payment-summary-row">
                <span>Services</span>
                <span>{formatCurrency(cartItems.length > 0 ? SERVICE_FEE : 0)}</span>
              </div>

              <div className="payment-summary-row payment-summary-total">
                <span>Total (Incl. taxes)</span>
                <span id="total">{formatCurrency(total)}</span>
              </div>

              <button
                type="submit"
                id="checkout-button"
                className="payment-checkout-btn"
                disabled={submitting}
              >
                <span id="checkout-amount">{formatCurrency(total)}</span>
                <span>
                  {submitting ? 'Processing...' : 'Checkout'}{' '}
                  <i className="fas fa-long-arrow-alt-right" aria-hidden="true" />
                </span>
              </button>
            </form>
          </div>
        </div>

        {paymentCompleted && (
          <section className="payment-history-section" aria-label="Purchase history">
            <h4>Historial de Compras</h4>
            {purchaseHistory.length === 0 ? (
              <p>No has comprado nada aún.</p>
            ) : (
              <div id="historial-compras" className="payment-items-grid">
                {purchaseHistory.map((item) => (
                  <article key={item.id} className="payment-item-card">
                    <SafeImage
                      src={item.image}
                      alt={item.title || 'Purchased tour'}
                      title={item.title}
                    />
                    <div className="payment-item-body">
                      <h5>{item.title}</h5>
                      <p>
                        <strong>Precio:</strong> {item.price}
                      </p>
                      <p>
                        <strong>Fecha:</strong> {item.date}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </section>
  );
}
