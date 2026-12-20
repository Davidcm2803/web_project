import { useState } from 'react';
import { addLocalEvent } from '../../services/firebase/eventsService.js';
import { validateLocalEventForm } from '../../utils/validators.js';
import { showMemeAlert } from '../../utils/alerts.js';

const INITIAL_EVENT = {
  titulo: '',
  descripcion: '',
  actividades: '',
  categoria: 'Gratis',
  ubicacion: '',
  fecha: '',
};

export function AdminNewLocalEventPage() {
  const [formData, setFormData] = useState(INITIAL_EVENT);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validation = validateLocalEventForm(formData);
    setErrors(validation.errors);
    if (!validation.isValid) {
      if (validation.errors.ubicacion) {
        await showMemeAlert({
          text: 'Por favor, ingresa una URL válida (http/https) para la ubicación.',
          imageKey: 'WRONG_DATA',
        });
      }
      return;
    }

    setSubmitting(true);
    try {
      await addLocalEvent({
        titulo: formData.titulo.trim(),
        descripcion: formData.descripcion.trim(),
        actividades: formData.actividades.trim(),
        categoria: formData.categoria,
        ubicacion: formData.ubicacion.trim(),
        fecha: formData.fecha,
      });
      setFormData(INITIAL_EVENT);
      await showMemeAlert({
        text: 'Viaje guardado con éxito.',
        imageKey: 'SUCCESS',
        alt: 'the-success-kid.jpg',
      });
    } catch {
      await showMemeAlert({
        text: 'Hubo un error al guardar el viaje. Intenta nuevamente.',
        imageKey: 'ERROR',
        alt: 'errorrrrrrrrrrrrrrrrrrrrr.jpeg',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="panel-card">
      <h1 className="panel-heading">Planifica tu Viaje</h1>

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
            <option value="Gratis">Gratis</option>
          </select>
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
          <label htmlFor="fecha">Fecha del Viaje</label>
          <input
            type="date"
            id="fecha"
            name="fecha"
            value={formData.fecha}
            onChange={handleChange}
            required
          />
          {errors.fecha && <span className="form-error">{errors.fecha}</span>}
        </div>

        <div className="panel-actions-center">
          <button
            type="submit"
            className="btn-primary-panel"
            disabled={submitting}
          >
            {submitting ? 'Guardando...' : 'Guardar Viaje'}
          </button>
        </div>
      </form>
    </div>
  );
}
