import { Link } from 'react-router-dom';
import { buildTourDetailUrl, parsePrice } from '../../utils/formatters.js';
import { SafeImage } from './SafeImage.jsx';

export function TourCard({ tour, variant = 'grid' }) {
  const detailPath = buildTourDetailUrl(tour);
  const priceDisplay = `$${parsePrice(tour.precio)}`;

  if (variant === 'gallery') {
    return (
      <article className="Event searchable">
        <SafeImage
          src={tour.imagenUrl}
          alt={tour.titulo || 'Tour'}
          title={tour.titulo}
          category={tour.categoria}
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
      </article>
    );
  }

  if (variant === 'carousel') {
    return (
      <div className="image-item">
        <SafeImage
          src={tour.imagenUrl}
          alt={tour.titulo || 'Tour'}
          title={tour.titulo}
          category={tour.categoria}
          className="carousel-image"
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
      <SafeImage
        src={tour.imagenUrl}
        alt={tour.titulo || 'Tour'}
        title={tour.titulo}
        category={tour.categoria}
        className="card-image"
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
