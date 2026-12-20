import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { searchTripsByQuery } from '../services/firebase/tripsService.js';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { SafeImage } from '../components/common/SafeImage.jsx';
import { buildTourDetailUrl } from '../utils/formatters.js';

export function SearchResultsPage() {
  const [searchParams] = useSearchParams();
  const queryText = (searchParams.get('searchQuery') || '').trim();

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(Boolean(queryText));
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!queryText) {
      setResults([]);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    searchTripsByQuery(queryText)
      .then((matches) => {
        if (active) setResults(matches);
      })
      .catch(() => {
        if (active) setError('Error searching tours. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [queryText]);

  return (
    <section className="search-results-section" aria-label="Search results">
      {!queryText && <p className="empty-state">Please enter a search term.</p>}

      {queryText && (
        <>
          <h1 className="search-results-heading">Search Results for: {queryText}</h1>

          {loading && <LoadingSpinner label="Searching tours..." />}
          {error && <p className="error-banner">{error}</p>}

          {!loading && !error && results.length === 0 && (
            <div className="no-results-box">
              <h2>No results found, sorry :p</h2>
              <img src="/asset/MemeAlerts/no-results.jpg" alt="No results found" />
            </div>
          )}

          {!loading && !error && results.length > 0 && (
            <div className="search-results-list">
              {results.map((trip, index) => (
                <article
                  key={trip.id || `${trip.titulo}-${index}`}
                  className="search-result-item"
                >
                  <SafeImage
                    src={trip.imagenUrl}
                    alt={trip.titulo || 'Tour'}
                    title={trip.titulo}
                    category={trip.categoria}
                    className="search-result-thumb"
                  />
                  <div className="search-result-content">
                    <h2>
                      <Link to={buildTourDetailUrl(trip)} state={{ tour: trip }}>
                        {trip.titulo}
                      </Link>
                    </h2>
                    <p>{trip.descripcion}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
