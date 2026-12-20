import { useState, useEffect, useCallback } from 'react';
import { getAllTrips } from '../services/firebase/tripsService.js';

export function useTrips() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadTrips = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllTrips();
      setTrips(data);
    } catch (err) {
      setError(err?.message || 'Error loading tours.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTrips();
  }, [loadTrips]);

  return { trips, loading, error, reload: loadTrips };
}
