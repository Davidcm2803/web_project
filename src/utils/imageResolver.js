export const DEFAULT_TOUR_FALLBACK = '/asset/vistaSanJose-transformed.jpeg';

const LOCAL_TOUR_PHOTOS = {
  TEATRO_NACIONAL: '/asset/tours/teatro-nacional.jpg',
  CALLE_AMARGURA: '/asset/tours/calle-amargura.jpg',
  CATEDRAL_METROPOLITANA: '/asset/tours/catedral-metropolitana.jpg',
  PARQUE_METROPOLITANO: '/asset/tours/parque-metropolitano.jpg',
};

const KNOWN_BROKEN_URL_PATTERNS = [
  {
    match: 'amprensa.com/wp-content/uploads/2017/10/san-jose-costa-rica-copyright-david-ingram.jpg',
    local: LOCAL_TOUR_PHOTOS.TEATRO_NACIONAL,
  },
  {
    match: 'crhoy.com/wp-content/uploads/2018/11/calle-de-la-amargura-san-pedro-11.jpg',
    local: LOCAL_TOUR_PHOTOS.CALLE_AMARGURA,
  },
  {
    match: 'metropolitan_cathedral_in_san_jose',
    local: LOCAL_TOUR_PHOTOS.CATEDRAL_METROPOLITANA,
  },
  {
    match: 'la_sabana-costa_rica',
    local: LOCAL_TOUR_PHOTOS.PARQUE_METROPOLITANO,
  },
];

function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function isSafeImageSrc(src) {
  if (typeof src !== 'string') return false;
  const trimmed = src.trim();
  if (!trimmed) return false;

  // Allow safe internal static asset paths
  if (
    (trimmed.startsWith('/asset/') ||
      trimmed.startsWith('/admin-images/') ||
      trimmed === '/icon.png') &&
    !trimmed.includes('..')
  ) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getFallbackTourImage({ title = '', category = '' } = {}) {
  const normalizedTitle = normalizeText(title);

  if (normalizedTitle.includes('teatro')) {
    return LOCAL_TOUR_PHOTOS.TEATRO_NACIONAL;
  }
  if (normalizedTitle.includes('amargura')) {
    return LOCAL_TOUR_PHOTOS.CALLE_AMARGURA;
  }
  if (normalizedTitle.includes('catedral')) {
    return LOCAL_TOUR_PHOTOS.CATEDRAL_METROPOLITANA;
  }
  if (
    normalizedTitle.includes('sabana') ||
    normalizedTitle.includes('metropolitano') ||
    normalizedTitle.includes('parque')
  ) {
    return LOCAL_TOUR_PHOTOS.PARQUE_METROPOLITANO;
  }

  const normalizedCategory = normalizeText(category);
  if (normalizedCategory === 'teatro') {
    return LOCAL_TOUR_PHOTOS.TEATRO_NACIONAL;
  }
  if (normalizedCategory === 'cultura tica') {
    return LOCAL_TOUR_PHOTOS.CATEDRAL_METROPOLITANA;
  }
  if (normalizedCategory === 'descuento') {
    return LOCAL_TOUR_PHOTOS.CALLE_AMARGURA;
  }
  if (normalizedCategory === 'destino') {
    return '/admin-images/admin4.jpg';
  }
  if (normalizedCategory === 'tour') {
    return '/admin-images/admin1.jpg';
  }
  if (normalizedCategory === 'museo' || normalizedCategory === 'arte') {
    return '/asset/planetario.jpg';
  }

  return DEFAULT_TOUR_FALLBACK;
}

export function resolveTourImage(imageUrl, { title = '', category = '' } = {}) {
  const fallback = getFallbackTourImage({ title, category });

  if (typeof imageUrl !== 'string' || !imageUrl.trim()) {
    return fallback;
  }

  const trimmed = imageUrl.trim();
  const lower = trimmed.toLowerCase();

  // Swap out known broken / rate-limited external URLs from Firestore
  for (const entry of KNOWN_BROKEN_URL_PATTERNS) {
    if (lower.includes(entry.match)) {
      return entry.local;
    }
  }

  // Never keep legacy meme placeholder as a tour photo
  if (lower.includes('/asset/xd.png')) {
    return fallback;
  }

  if (isSafeImageSrc(trimmed)) {
    return trimmed;
  }

  return fallback;
}
