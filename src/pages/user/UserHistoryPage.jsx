import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { getPurchaseHistory } from '../../services/firebase/cartService.js';
import { SafeImage } from '../../components/common/SafeImage.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';

export function UserHistoryPage() {
  const { user } = useAuth();
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.uid) return undefined;
    let active = true;

    getPurchaseHistory(user.uid)
      .then((data) => {
        if (active) setPurchases(data);
      })
      .catch(() => {
        if (active) setError('Error al cargar el historial de compras.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  if (loading) {
    return <LoadingSpinner label="Cargando historial de compras..." />;
  }

  return (
    <section aria-label="Purchase history">
      <h1 className="panel-heading">Historial de Compras</h1>

      {error && <p className="error-banner">{error}</p>}

      {!error && purchases.length === 0 && (
        <p className="empty-state">No tienes compras registradas.</p>
      )}

      {!error && purchases.length > 0 && (
        <div id="historial-compras" className="data-cards-grid">
          {purchases.map((item) => (
              <article key={item.id} className="data-card">
                <SafeImage
                  src={item.image}
                  alt={item.title || 'Compra'}
                  title={item.title}
                  className="data-card-img"
                />
              <div className="data-card-body">
                <h5 className="data-card-title">{item.title}</h5>
                <p>
                  <strong>Precio:</strong> {item.price}
                </p>
                <p>
                  <strong>Fecha:</strong> {item.date}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
