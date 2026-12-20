import { useMemo, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTrips } from '../hooks/useTrips.js';
import { SectionTitle } from '../components/common/SectionTitle.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import {
  filterDestinationTours,
  buildTourDetailUrl,
  slugifyDestination,
} from '../utils/formatters.js';
import { sanitizeUrl } from '../utils/validators.js';

export function DestinationsPage() {
  const { trips, loading, error } = useTrips();
  const navigate = useNavigate();
  const location = useLocation();

  const destinations = useMemo(() => filterDestinationTours(trips), [trips]);
  const activeHash = location.hash ? location.hash.slice(1) : '';

  useEffect(() => {
    if (!activeHash || destinations.length === 0) return;
    const element = document.getElementById(activeHash);
    if (element && typeof element.scrollIntoView === 'function') {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeHash, destinations]);

  const handleViewTours = (destination) => {
    navigate(buildTourDetailUrl(destination), { state: { tour: destination } });
  };

  return (
    <section aria-label="Popular destinations">
      <SectionTitle
        title="POPULAR DESTINATIONS"
        subtitle="View the most popular tours"
        compact
      />

      {loading && <LoadingSpinner label="Loading destinations..." />}
      {error && <p className="error-banner">{error}</p>}

      {!loading && !error && destinations.length === 0 && (
        <p className="empty-state">No destinations available right now.</p>
      )}

      {!loading && !error && destinations.length > 0 && (
        <div className="Destinations">
          {destinations.map((dest, index) => {
            const slug = slugifyDestination(dest.titulo);
            const safeImg = sanitizeUrl(dest.imagenUrl) || '/asset/xd.png';
            const isHighlighted = Boolean(activeHash && slug === activeHash);

            return (
              <article
                key={dest.id || `${dest.titulo}-${index}`}
                id={slug || undefined}
                className={`Destination ${isHighlighted ? 'is-highlighted' : ''}`}
              >
                <img src={safeImg} alt={dest.titulo || 'Destination'} loading="lazy" />
                <div className="location-static">{dest.titulo}</div>
                <div className="overlay">
                  <h2 className="location-overlay">{dest.titulo}</h2>
                  <button
                    type="button"
                    className="view-tours-btn"
                    onClick={() => handleViewTours(dest)}
                  >
                    View Tours
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
