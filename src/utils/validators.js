import { adminEmails } from '../config/env.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  return EMAIL_PATTERN.test(email.trim());
}

export function isSafeHttpUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeUrl(url) {
  return isSafeHttpUrl(url) ? url.trim() : null;
}

export function validatePassword(password) {
  return typeof password === 'string' && password.length >= 6;
}

export function isAdminEmail(email, allowedList = adminEmails) {
  if (typeof email !== 'string' || !Array.isArray(allowedList)) return false;
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  return allowedList.map((item) => item.trim().toLowerCase()).includes(normalized);
}

export function validateTourForm(data = {}) {
  const errors = {};
  const titulo = String(data.titulo ?? '').trim();
  const descripcion = String(data.descripcion ?? '').trim();
  const precioNum = Number(data.precio);
  const actividades = String(data.actividades ?? '').trim();
  const categoria = String(data.categoria ?? '').trim();
  const ubicacion = String(data.ubicacion ?? '').trim();
  const fechasDisponibles = String(data.fechasDisponibles ?? '').trim();
  const imagenUrl = String(data.imagenUrl ?? '').trim();

  if (!titulo) errors.titulo = 'El título es obligatorio.';
  if (!descripcion) errors.descripcion = 'La descripción es obligatoria.';
  if (!Number.isFinite(precioNum) || precioNum <= 0) {
    errors.precio = 'El precio debe ser un número mayor que 0.';
  }
  if (!actividades) errors.actividades = 'Agrega al menos una actividad.';
  if (!categoria) errors.categoria = 'Selecciona una categoría.';
  if (!isSafeHttpUrl(ubicacion)) {
    errors.ubicacion = 'Ingresa una URL http(s) válida para la ubicación.';
  }
  if (!fechasDisponibles) {
    errors.fechasDisponibles = 'Indica las fechas disponibles.';
  }
  if (!isSafeHttpUrl(imagenUrl)) {
    errors.imagenUrl = 'Ingresa una URL http(s) válida para la imagen.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateLocalEventForm(data = {}) {
  const errors = {};
  const titulo = String(data.titulo ?? '').trim();
  const descripcion = String(data.descripcion ?? '').trim();
  const actividades = String(data.actividades ?? '').trim();
  const categoria = String(data.categoria ?? '').trim();
  const ubicacion = String(data.ubicacion ?? '').trim();
  const fecha = String(data.fecha ?? '').trim();

  if (!titulo) errors.titulo = 'El título es obligatorio.';
  if (!descripcion) errors.descripcion = 'La descripción es obligatoria.';
  if (!actividades) errors.actividades = 'Agrega al menos una actividad.';
  if (!categoria) errors.categoria = 'Selecciona una categoría.';
  if (!isSafeHttpUrl(ubicacion)) {
    errors.ubicacion = 'Ingresa una URL http(s) válida para la ubicación.';
  }
  if (!fecha) errors.fecha = 'Selecciona una fecha válida.';

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateContactForm(data = {}) {
  const errors = {};
  const name = String(data.name ?? '').trim();
  const email = String(data.email ?? '').trim();
  const message = String(data.message ?? '').trim();

  if (!name) errors.name = 'Name is required.';
  if (!isValidEmail(email)) errors.email = 'Please enter a valid email address.';
  if (!message || message.length < 5) {
    errors.message = 'Please enter a message (at least 5 characters).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateReviewForm(data = {}) {
  const errors = {};
  const name = String(data.name ?? '').trim();
  const text = String(data.text ?? '').trim();
  const stars = Number(data.stars);

  if (!name || name.length > 80) {
    errors.name = 'Ingresa un nombre válido (máximo 80 caracteres).';
  }
  if (!text || text.length < 3 || text.length > 600) {
    errors.text = 'La reseña debe tener entre 3 y 600 caracteres.';
  }
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    errors.stars = 'La calificación debe estar entre 1 y 5 estrellas.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateProfileForm(data = {}) {
  const errors = {};
  const fullname = String(data.fullname ?? '').trim();
  const email = String(data.email ?? '').trim();
  const phone = String(data.phone ?? '').trim();
  const newPassword = String(data.newPassword ?? '');

  if (!isValidEmail(email)) {
    errors.email = 'Por favor ingresa un correo electrónico válido.';
  }
  if (!fullname || !email || !phone) {
    errors.required = 'Los campos obligatorios (Nombre, Email, Teléfono) son requeridos.';
  }
  if (newPassword && !validatePassword(newPassword)) {
    errors.newPassword = 'La contraseña debe tener al menos 6 caracteres.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
