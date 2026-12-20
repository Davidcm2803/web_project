import { Link } from 'react-router-dom';
import { buildTourDetailUrl, parsePrice } from '../../utils/formatters.js';
import { sanitizeUrl } from '../../utils/validators.js';

export function TourCard({ tour, variant = 'grid' }) {
  const safeImage = sanitizeUrl(tour.imagenUrl) || '/asset/xd.png';
  const detailPath = buildTourDetailUrl(tour);
  const priceDisplay = `$${parsePrice(tour.precio)}`;

  if (variant === 'gallery') {
    return (
      <article className="Event searchable">
        <img src={safeImage} alt={tour.titulo || 'Tour'} loading="lazy" />
        <div className="overlay">
          <div className="box-galery">
            <p>From</p>
            <h4>{priceDisplay}</h4>
          </div>
          <h2 className="location">
            <Link
              to={detailPath}
              state={{ tour }}
              className="tour-card-link"
            >
              {tour.titulo}
            </Link>
          </h2>
        </div>
      </article>
    );
  }

  if (variant === 'carousel') {
    return (
      <div className="image-item">
        <img
          src={safeImage}
          alt={tour.titulo || 'Tour'}
          className="carousel-image"
          loading="lazy"
        />
        <div className="overlay">
          <div className="box-galery">
            <p>From</p>
            <h4>{priceDisplay}</h4>
          </div>
          <h2 className="location">
            <Link
              to={detailPath}
              state={{ tour }}
              className="tour-card-link"
            >
              {tour.titulo}
            </Link>
          </h2>
        </div>
      </div>
    );
  }

  return (
    <article className="card-item">
      <img
        src={safeImage}
        alt={tour.titulo || 'Tour'}
        className="card-image"
        loading="lazy"
      />
      <div className="overlay">
        <div className="price-box">
          <p>From</p>
          <h4>{priceDisplay}</h4>
        </div>
        <h2 className="location">
          <Link
            to={detailPath}
            state={{ tour }}
            className="tour-card-link"
          >
            {tour.titulo}
          </Link>
        </h2>
      </div>
    </article>
  );
}
