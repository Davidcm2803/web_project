import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Chart,
  PieController,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { getAllTrips } from '../../services/firebase/tripsService.js';
import { CHART_CATEGORIES } from '../../constants/categories.js';

Chart.register(PieController, ArcElement, Tooltip, Legend);

export function TripsStatsChart() {
  const canvasRef = useRef(null);
  const chartInstanceRef = useRef(null);
  const [counts, setCounts] = useState(() =>
    Object.fromEntries(CHART_CATEGORIES.map((c) => [c.key, 0]))
  );
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const trips = await getAllTrips();
      const nextCounts = Object.fromEntries(CHART_CATEGORIES.map((c) => [c.key, 0]));
      trips.forEach((trip) => {
        if (trip.categoria in nextCounts) {
          nextCounts[trip.categoria] += 1;
        }
      });
      setCounts(nextCounts);
    } catch {
      // Keep previous counts
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    if (!canvasRef.current) return undefined;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return undefined;

    chartInstanceRef.current = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: CHART_CATEGORIES.map((c) => c.label),
        datasets: [
          {
            label: 'Categorías de Viajes',
            data: CHART_CATEGORIES.map((c) => counts[c.key] || 0),
            backgroundColor: CHART_CATEGORIES.map((c) => c.color),
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
          },
          tooltip: {
            callbacks: {
              label: (item) => `${item.label}: ${item.raw} viajes`,
            },
          },
        },
      },
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [counts]);

  return (
    <div className="stats-card">
      <h2>Estadísticas de Viajes</h2>

      <div className="stats-chart-wrapper">
        <canvas ref={canvasRef} id="pieChart" />
      </div>

      <div className="stats-category-counts" id="categoryCounts">
        {CHART_CATEGORIES.map((cat) => (
          <p key={cat.key}>
            <strong>{cat.label}:</strong> {counts[cat.key] || 0}
          </p>
        ))}
      </div>

      <button
        type="button"
        className="admin-green-btn"
        onClick={loadStats}
        disabled={loading}
      >
        {loading ? 'Actualizando...' : 'Actualizar'}
      </button>
    </div>
  );
}
