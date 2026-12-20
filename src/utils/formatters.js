export function parsePrice(priceValue) {
  if (typeof priceValue === 'number') {
    return Number.isFinite(priceValue) ? priceValue : 0;
  }
  if (typeof priceValue !== 'string') {
    return 0;
  }
  const cleaned = priceValue.replace(/[$,\s]/g, '');
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatCurrency(amount) {
  const value = parsePrice(amount);
  return `$${value.toFixed(2)}`;
}

export function formatColonesInput(rawValue) {
  const digits = String(rawValue ?? '').replace(/\D/g, '');
  if (!digits) return '';
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function getTodayDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseListField(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value !== 'string') {
    return [];
  }
  return value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function getRandomItems(array, count) {
  if (!Array.isArray(array) || count <= 0) return [];
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

export function generateStars(count) {
  const numeric = Number(count);
  const clamped = Number.isFinite(numeric)
    ? Math.max(0, Math.min(5, Math.round(numeric)))
    : 0;
  return '★'.repeat(clamped) + '☆'.repeat(5 - clamped);
}

function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function filterBelongTours(trips = []) {
  return trips.filter(
    (trip) => trip.categoria !== 'Descuento' && trip.categoria !== 'Destino'
  );
}

export function filterDiscountTours(trips = []) {
  return trips.filter((trip) => trip.categoria === 'Descuento');
}

export function filterDestinationTours(trips = []) {
  return trips.filter((trip) => trip.categoria === 'Destino');
}

export function filterPublicTours(trips = [], category = 'all') {
  const nonDestinations = trips.filter((trip) => trip.categoria !== 'Destino');
  if (!category || category === 'all') {
    return nonDestinations;
  }
  return nonDestinations.filter((trip) => trip.categoria === category);
}

export function searchTripsLocally(trips = [], searchQuery = '') {
  const needle = normalizeText(searchQuery);
  if (!needle) return [];

  return trips.filter((trip) => {
    const haystack = [
      trip.titulo,
      trip.descripcion,
      trip.categoria,
      Array.isArray(trip.actividades) ? trip.actividades.join(' ') : trip.actividades,
    ]
      .map(normalizeText)
      .join(' ');
    return haystack.includes(needle);
  });
}

export function buildTourDetailUrl(trip) {
  if (trip?.id) {
    return `/event-detail/${encodeURIComponent(trip.id)}`;
  }

  const params = new URLSearchParams();
  if (trip?.titulo) params.set('title', trip.titulo);
  if (trip?.precio !== undefined) params.set('price', String(trip.precio));
  if (trip?.imagenUrl) params.set('image', trip.imagenUrl);
  if (trip?.descripcion) params.set('description', trip.descripcion);
  if (trip?.categoria) params.set('category', trip.categoria);
  if (trip?.ubicacion) params.set('location', trip.ubicacion);
  if (trip?.actividades) {
    const list = parseListField(trip.actividades);
    params.set('activities', list.join('\n'));
  }
  if (trip?.fechasDisponibles) {
    params.set('fechasDisponibles', trip.fechasDisponibles);
  }
  return `/event-detail?${params.toString()}`;
}

export function slugifyDestination(title = '') {
  const normalized = normalizeText(title);
  if (normalized.includes('carpio')) return 'carpio';
  if (normalized.includes('hatillo')) return 'hatillo';
  if (normalized.includes('leon')) return 'leonXIII';
  if (normalized.includes('desampa')) return 'desampa';
  return normalized.replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}
