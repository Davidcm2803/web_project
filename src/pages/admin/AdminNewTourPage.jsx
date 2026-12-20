import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  addTrip,
  updateTrip,
  getTripById,
} from '../../services/firebase/tripsService.js';
import { ADMIN_TOUR_CATEGORIES } from '../../constants/categories.js';
import { ROUTES } from '../../constants/routes.js';
import { validateTourForm } from '../../utils/validators.js';
import { showMemeAlert } from '../../utils/alerts.js';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';

const INITIAL_FORM = {
  titulo: '',
  descripcion: '',
  precio: '',
  actividades: '',
  categoria: '',
  ubicacion: '',
  fechasDisponibles: '',
  imagenUrl: '',
};

export function AdminNewTourPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const editId = searchParams.get('edit');

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(Boolean(editId));
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!editId) {
      setFormData(INITIAL_FORM);
      setLoading(false);
      return undefined;
    }

    let active = true;
    setLoading(true);
    getTripById(editId)
      .then((trip) => {
        if (!active) return;
        if (!trip) {
          showMemeAlert({
            text: 'El viaje no existe.',
            imageKey: 'NOT_EXISTS',
            alt: 'no-existe.jpg',
          });
          navigate(ROUTES.ADMIN_TOURS, { replace: true });
          return;
        }
        setFormData({
          titulo: trip.titulo || '',
          descripcion: trip.descripcion || '',
          precio: trip.precio !== undefined ? String(trip.precio) : '',
          actividades: Array.isArray(trip.actividades)
            ? trip.actividades.join('\n')
            : trip.actividades || '',
          categoria: trip.categoria || '',
          ubicacion: trip.ubicacion || '',
          fechasDisponibles: trip.fechasDisponibles || '',
          imagenUrl: trip.imagenUrl || '',
        });
      })
      .catch(() => {
        if (active) {
          showMemeAlert({
            text: 'Hubo un error al obtener los datos del viaje.',
            imageKey: 'ERROR',
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [editId, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validation = validateTourForm(formData);
    setErrors(validation.errors);

    if (!validation.isValid) {
      if (validation.errors.imagenUrl || validation.errors.ubicacion) {
        await showMemeAlert({
          text: 'Por favor, ingresa URLs válidas (http/https) para la imagen y la ubicación.',
          imageKey: 'WRONG_DATA',
          alt: 'wrong-data-meme.jpg',
        });
      }
      return;
    }

    const payload = {
      titulo: formData.titulo.trim(),
      descripcion: formData.descripcion.trim(),
      precio: Number.parseFloat(formData.precio),
      actividades: formData.actividades.trim(),
      categoria: formData.categoria,
      ubicacion: formData.ubicacion.trim(),
      fechasDisponibles: formData.fechasDisponibles.trim(),
      imagenUrl: formData.imagenUrl.trim(),
    };

    setSubmitting(true);
    try {
      if (editId) {
        await updateTrip(editId, payload);
        await showMemeAlert({
          text: 'Viaje actualizado con éxito.',
          imageKey: 'UPDATED',
          alt: 'updated.jpg',
        });
        navigate(ROUTES.ADMIN_TOURS);
      } else {
        await addTrip(payload);
        setFormData(INITIAL_FORM);
        await showMemeAlert({
          text: 'Viaje guardado con éxito.',
          imageKey: 'SUCCESS',
          alt: 'the-success-kid.jpg',
        });
      }
    } catch {
      await showMemeAlert({
        text: editId
          ? 'Hubo un error al actualizar el viaje.'
          : 'Hubo un error al guardar el viaje.',
        imageKey: 'ERROR',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Cargando tour..." />;
  }

  return (
    <div className="panel-card">
      <h1 className="panel-heading">
        {editId ? 'Editar Viaje' : 'Planifica tu Viaje'}
      </h1>

      <form id="viajeForm" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="titulo">Título</label>
          <input
            type="text"
            id="titulo"
            name="titulo"
            value={formData.titulo}
            onChange={handleChange}
            required
          />
          {errors.titulo && <span className="form-error">{errors.titulo}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="descripcion">Descripción</label>
          <textarea
            id="descripcion"
            name="descripcion"
            rows="3"
            value={formData.descripcion}
            onChange={handleChange}
            required
          />
          {errors.descripcion && (
            <span className="form-error">{errors.descripcion}</span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="precio">Precio</label>
          <input
            type="number"
            id="precio"
            name="precio"
            min="0"
            step="0.01"
            value={formData.precio}
            onChange={handleChange}
            required
          />
          {errors.precio && <span className="form-error">{errors.precio}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="actividades">Actividades</label>
          <textarea
            id="actividades"
            name="actividades"
            rows="3"
            value={formData.actividades}
            onChange={handleChange}
            required
          />
          {errors.actividades && (
            <span className="form-error">{errors.actividades}</span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="categoria">Categoría</label>
          <select
            id="categoria"
            name="categoria"
            value={formData.categoria}
            onChange={handleChange}
            required
          >
            <option value="" disabled>
              Selecciona una categoría
            </option>
            {ADMIN_TOUR_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category === 'Destino'
                  ? 'Destino (solo saldrá en la página de destinos)'
                  : category}
              </option>
            ))}
          </select>
          {errors.categoria && <span className="form-error">{errors.categoria}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="ubicacion">Ubicación (URL de Google Maps)</label>
          <input
            type="url"
            id="ubicacion"
            name="ubicacion"
            placeholder="https://maps.google.com/?q=latitude,longitude"
            value={formData.ubicacion}
            onChange={handleChange}
            required
          />
          {errors.ubicacion && <span className="form-error">{errors.ubicacion}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="fechasDisponibles">Fechas Disponibles</label>
          <input
            type="text"
            id="fechasDisponibles"
            name="fechasDisponibles"
            placeholder="Ej: 2026-12-10,2026-12-12"
            value={formData.fechasDisponibles}
            onChange={handleChange}
            required
          />
          <span className="form-hint">
            Introduce fechas separadas por comas (YYYY-MM-DD).
          </span>
          {errors.fechasDisponibles && (
            <span className="form-error">{errors.fechasDisponibles}</span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="imagenUrl">URL de la imagen</label>
          <input
            type="url"
            id="imagenUrl"
            name="imagenUrl"
            placeholder="https://example.com/image.jpg"
            value={formData.imagenUrl}
            onChange={handleChange}
            required
          />
          {errors.imagenUrl && <span className="form-error">{errors.imagenUrl}</span>}
        </div>

        <div className="panel-actions-center">
          {editId && (
            <button
              type="button"
              className="btn-secondary-panel"
              onClick={() => navigate(ROUTES.ADMIN_TOURS)}
            >
              Cancelar
            </button>
          )}
          <button
            type="submit"
            className="btn-primary-panel"
            disabled={submitting}
          >
            {submitting
              ? 'Guardando...'
              : editId
                ? 'Actualizar Viaje'
                : 'Guardar Viaje'}
          </button>
        </div>
      </form>
    </div>
  );
}
