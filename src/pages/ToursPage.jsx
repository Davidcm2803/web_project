import { useState, useMemo } from 'react';
import { useTrips } from '../hooks/useTrips.js';
import { SectionTitle } from '../components/common/SectionTitle.jsx';
import { TourCard } from '../components/common/TourCard.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { TOUR_CATEGORIES } from '../constants/categories.js';
import { filterPublicTours } from '../utils/formatters.js';

export function ToursPage() {
  const { trips, loading, error } = useTrips();
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredTours = useMemo(
    () => filterPublicTours(trips, selectedCategory),
    [trips, selectedCategory]
  );

  return (
    <>
      <SectionTitle
        title="POPULAR TOURS"
        subtitle="View the most popular tours"
        compact
      />

      <div className="filter-section">
        <label htmlFor="category-filter">Filter by Category:</label>
        <select
          id="category-filter"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="all">All</option>
          {TOUR_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <section className="cards-section" aria-label="Available tours">
        {loading && <LoadingSpinner label="Loading tours..." />}
        {error && <p className="error-banner">{error}</p>}

        {!loading && !error && filteredTours.length === 0 && (
          <p className="empty-state">No tours found for this category.</p>
        )}

        {!loading && !error && filteredTours.length > 0 && (
          <div className="tours-grid">
            {filteredTours.map((tour, index) => (
              <TourCard
                key={tour.id || `${tour.titulo}-${index}`}
                tour={tour}
                variant="grid"
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
