import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { subscribeToTrips, deleteTrip } from '../../services/firebase/tripsService.js';
import { ROUTES } from '../../constants/routes.js';
import { parseListField } from '../../utils/formatters.js';
import { sanitizeUrl } from '../../utils/validators.js';
import { SafeImage } from '../../components/common/SafeImage.jsx';
import { showConfirmDialog, showMemeAlert } from '../../utils/alerts.js';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';

export function AdminToursPage() {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeToTrips(
      (data) => {
        setTrips(data);
        setLoading(false);
      },
      () => {
        setError('Error al cargar los viajes.');
        setLoading(false);
      }
    );

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const handleEdit = (tripId) => {
    navigate(`${ROUTES.ADMIN_NEW_TOUR}?edit=${encodeURIComponent(tripId)}`);
  };

  const handleDelete = async (tripId, title) => {
    const confirmed = await showConfirmDialog({
      title: '¿Eliminar viaje?',
      text: `¿Estás seguro de que quieres eliminar "${title}"?`,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (!confirmed) return;

    try {
      await deleteTrip(tripId);
      await showMemeAlert({
        text: 'Viaje eliminado exitosamente.',
        imageKey: 'DELETED',
        alt: 'deleted.jpg',
      });
    } catch {
      await showMemeAlert({
        text: 'Hubo un error al eliminar el viaje.',
        imageKey: 'ERROR',
      });
    }
  };

  if (loading) {
    return <LoadingSpinner label="Cargando viajes..." />;
  }

  return (
    <section aria-label="Saved tours">
      <h1 className="panel-heading">Viajes Guardados</h1>

      {error && <p className="error-banner">{error}</p>}

      {!error && trips.length === 0 && (
        <p className="empty-state">No hay viajes guardados todavía.</p>
      )}

      {!error && trips.length > 0 && (
        <div id="viajesContainer" className="data-cards-grid">
          {trips.map((trip) => {
            const activities = parseListField(trip.actividades);
            const dates = parseListField(trip.fechasDisponibles);
            const safeMap = sanitizeUrl(trip.ubicacion);

            return (
              <article key={trip.id} className="data-card">
                <SafeImage
                  src={trip.imagenUrl}
                  alt={trip.titulo || 'Viaje'}
                  title={trip.titulo}
                  category={trip.categoria}
                  className="data-card-img"
                />
                <div className="data-card-body">
                  <h3 className="data-card-title">{trip.titulo}</h3>
                  <p>{trip.descripcion}</p>
                  <p>
                    <strong>Categoría:</strong> {trip.categoria}
                  </p>
                  <p>
                    <strong>Precio:</strong> ${trip.precio}
                  </p>

                  {activities.length > 0 && (
                    <div>
                      <p>
                        <strong>Actividades:</strong>
                      </p>
                      <ul className="data-card-list">
                        {activities.map((item, idx) => (
                          <li key={`${item}-${idx}`}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div>
                    <p>
                      <strong>Fechas Disponibles:</strong>
                    </p>
                    <ul className="data-card-list">
                      {dates.length > 0 ? (
                        dates.map((fecha, idx) => <li key={`${fecha}-${idx}`}>{fecha}</li>)
                      ) : (
                        <li>No disponible</li>
                      )}
                    </ul>
                  </div>

                  {safeMap && (
                    <p>
                      <strong>Ubicación:</strong>{' '}
                      <a
                        href={safeMap}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="data-card-link"
                      >
                        Ver en Google Maps
                      </a>
                    </p>
                  )}

                  <div className="data-card-actions">
                    <button
                      type="button"
                      className="btn-warning-panel"
                      onClick={() => handleEdit(trip.id)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn-danger-panel"
                      onClick={() => handleDelete(trip.id, trip.titulo)}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
