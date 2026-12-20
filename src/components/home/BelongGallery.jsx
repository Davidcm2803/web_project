import { useMemo } from 'react';
import { TourCard } from '../common/TourCard.jsx';
import { LoadingSpinner } from '../common/LoadingSpinner.jsx';
import { filterBelongTours, getRandomItems } from '../../utils/formatters.js';

export function BelongGallery({ trips, loading, error }) {
  const selectedTours = useMemo(() => {
    const filtered = filterBelongTours(trips);
    return getRandomItems(filtered, 7);
  }, [trips]);

  if (loading) {
    return <LoadingSpinner label="Loading tours..." />;
  }

  if (error) {
    return <p className="error-banner">Unable to load tours right now.</p>;
  }

  if (selectedTours.length === 0) {
    return <p className="empty-state">No tours available at the moment.</p>;
  }

  return (
    <section className="Gallery" aria-label="Featured tours">
      {selectedTours.map((tour, index) => (
        <TourCard
          key={tour.id || `${tour.titulo}-${index}`}
          tour={tour}
          variant="gallery"
        />
      ))}
    </section>
  );
}
