import { useState, useEffect, useMemo } from 'react';
import { useParams, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { useCart } from '../context/CartContext.jsx';
import { getTripById } from '../services/firebase/tripsService.js';
import { addReview } from '../services/firebase/reviewsService.js';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import {
  getTodayDateString,
  parseListField,
  parsePrice,
} from '../utils/formatters.js';
import { sanitizeUrl, validateReviewForm } from '../utils/validators.js';
import { resolveTourImage } from '../utils/imageResolver.js';
import { SafeImage } from '../components/common/SafeImage.jsx';
import { showMemeAlert } from '../utils/alerts.js';

export function EventDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { addItem } = useCart();

  const today = useMemo(() => getTodayDateString(), []);

  const [tour, setTour] = useState(() => location.state?.tour || null);
  const [loading, setLoading] = useState(() => !location.state?.tour && Boolean(id));
  const [selectedDate, setSelectedDate] = useState(today);
  const [ordering, setOrdering] = useState(false);

  const [reviewName, setReviewName] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [reviewStars, setReviewStars] = useState('5');
  const [reviewError, setReviewError] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  useEffect(() => {
    if (location.state?.tour) {
      setTour(location.state.tour);
      setLoading(false);
      return;
    }

    if (id) {
      let active = true;
      setLoading(true);
      getTripById(id)
        .then((fetched) => {
          if (active) setTour(fetched);
        })
        .catch(() => {
          if (active) setTour(null);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }

    // Legacy URLSearchParams fallback for backwards compatibility
    const queryTour = {
      titulo: searchParams.get('title') || 'Sin título',
      precio: searchParams.get('price') || '0',
      imagenUrl: searchParams.get('image') || '',
      descripcion: searchParams.get('description') || 'Descripción no disponible',
      categoria: searchParams.get('category') || 'Sin categoría',
      ubicacion: searchParams.get('location') || '',
      actividades: searchParams.get('activities') || '',
    };
    setTour(queryTour);
    setLoading(false);
  }, [id, location.state, searchParams]);

  const activities = useMemo(
    () => parseListField(tour?.actividades),
    [tour?.actividades]
  );

  const safeImageUrl = resolveTourImage(tour?.imagenUrl, {
    title: tour?.titulo,
    category: tour?.categoria,
  });
  const safeMapUrl = sanitizeUrl(tour?.ubicacion);
  const formattedPrice = `$${parsePrice(tour?.precio)}`;

  const handleOrder = async () => {
    if (!user) {
      await showMemeAlert({
        text: 'Por favor, inicia sesión para agregar al carrito.',
        imageKey: 'LOGIN_FOR_CART',
        alt: 'login-para-usar-carrito.jpeg',
      });
      return;
    }

    if (!selectedDate) {
      await showMemeAlert({
        text: 'Por favor, selecciona una fecha para el tour.',
        imageKey: 'WRONG_DATA',
      });
      return;
    }

    setOrdering(true);
    try {
      await addItem({
        title: tour?.titulo || 'Sin título',
        price: formattedPrice,
        description: tour?.descripcion || '',
        image: safeImageUrl,
        date: selectedDate,
      });

      await showMemeAlert({
        text: 'Tour agregado al carrito',
        imageKey: 'ADDED_TO_CART',
        alt: 'si-a-todo-pagar.jpeg',
      });
    } catch {
      await showMemeAlert({
        text: 'Hubo un error al agregar el tour al carrito. Intenta de nuevo.',
        imageKey: 'ERROR',
        alt: 'errorrrrrrrrrrrrrrrrrrrrr.jpeg',
      });
    } finally {
      setOrdering(false);
    }
  };

  const handleReviewSubmit = async (event) => {
    event.preventDefault();
    setReviewError('');

    const validation = validateReviewForm({
      name: reviewName,
      text: reviewText,
      stars: reviewStars,
    });

    if (!validation.isValid) {
      const firstError = Object.values(validation.errors)[0];
      setReviewError(firstError);
      return;
    }

    setReviewSubmitting(true);
    try {
      await addReview({
        name: reviewName,
        text: reviewText,
        stars: reviewStars,
      });
      setReviewName('');
      setReviewText('');
      setReviewStars('5');
      await showMemeAlert({
        text: '¡Gracias! Tu reseña fue enviada.',
        imageKey: 'SUCCESS',
      });
    } catch {
      setReviewError('No se pudo guardar tu reseña. Intenta de nuevo.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading tour details..." />;
  }

  if (!tour) {
    return (
      <div className="not-found-page">
        <h2>Tour not found</h2>
        <p>The tour you are looking for does not exist or has been removed.</p>
      </div>
    );
  }

  return (
    <div className="event-detail-page">
      <section className="event-detail-container">
        <div className="image-section">
          <SafeImage
            id="tour-image"
            src={tour?.imagenUrl}
            alt={tour.titulo || 'Tour Image'}
            title={tour.titulo}
            category={tour.categoria}
            loading="eager"
          />
        </div>

        <div className="event-detail-content">
          <div className="info">
            <span className="location-badge" id="tour-category">
              {tour.categoria || 'Sin categoría'}
            </span>

            <div className="header-row">
              <div className="text-content">
                <h1 id="tour-title">{tour.titulo || 'Sin título'}</h1>
                <p id="tour-description">
                  {tour.descripcion || 'Descripción no disponible'}
                </p>
              </div>

              <div className="order-box">
                <p className="price-text">from</p>
                <p>
                  <strong id="tour-price">{formattedPrice}</strong>
                </p>
                <p className="commission-text">
                  + commission for the order from one person
                </p>
                <button
                  type="button"
                  className="order-button"
                  onClick={handleOrder}
                  disabled={ordering}
                >
                  {ordering ? 'Adding...' : 'Order'}
                </button>
              </div>
            </div>
          </div>

          <div className="travel-plan">
            <h2>Actividades</h2>
            {activities.length > 0 ? (
              <ul id="tour-activities">
                {activities.map((activity, idx) => (
                  <li key={`${activity}-${idx}`}>{activity}</li>
                ))}
              </ul>
            ) : (
              <p>No hay actividades especificadas.</p>
            )}
          </div>

          <div className="calendar-section">
            <h3>Select your date</h3>
            <input
              type="date"
              id="tour-date"
              aria-label="Select tour date"
              min={today}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>

          {safeMapUrl && (
            <div className="map-links">
              <h3>Get directions to</h3>
              <a
                id="google-map-link"
                href={safeMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="map-link-button"
              >
                <i className="fas fa-map-marker-alt" aria-hidden="true" /> Open in Google Maps
              </a>
            </div>
          )}
        </div>
      </section>

      <section className="section_resenas" aria-label="Leave a review">
        <div className="reviews-container">
          <h2>Deja tu reseña</h2>
          <form className="review-form" id="reviewForm" onSubmit={handleReviewSubmit} noValidate>
            <input
              type="text"
              id="reviewName"
              placeholder="Tu nombre"
              value={reviewName}
              onChange={(e) => setReviewName(e.target.value)}
              required
            />
            <textarea
              id="reviewText"
              placeholder="Escribe tu reseña"
              rows="4"
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              required
            />
            <select
              id="reviewStars"
              aria-label="Rating stars"
              value={reviewStars}
              onChange={(e) => setReviewStars(e.target.value)}
            >
              <option value="1">1 Estrella</option>
              <option value="2">2 Estrellas</option>
              <option value="3">3 Estrellas</option>
              <option value="4">4 Estrellas</option>
              <option value="5">5 Estrellas</option>
            </select>
            {reviewError && (
              <p className="review-error" role="alert">
                {reviewError}
              </p>
            )}
            <button type="submit" disabled={reviewSubmitting}>
              {reviewSubmitting ? 'Enviando...' : 'Enviar Reseña'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
