import { describe, it, expect } from 'vitest';
import {
  parsePrice,
  formatCurrency,
  formatColonesInput,
  parseListField,
  generateStars,
  getRandomItems,
  filterBelongTours,
  filterDiscountTours,
  filterDestinationTours,
  filterPublicTours,
  searchTripsLocally,
  getTodayDateString,
  slugifyDestination,
} from '../../src/utils/formatters.js';

const SAMPLE_TRIPS = [
  { id: '1', titulo: 'Museo Nacional', descripcion: 'Historia de Costa Rica', categoria: 'Museo', precio: 25 },
  { id: '2', titulo: 'Tour de Comida Tica', descripcion: 'Mercado Central', categoria: 'Comida', precio: 50 },
  { id: '3', titulo: 'Oferta Teatro', descripcion: 'Descuento especial', categoria: 'Descuento', precio: 30 },
  { id: '4', titulo: 'La Carpio', descripcion: 'Destino urbano', categoria: 'Destino', precio: 15 },
];

describe('formatters', () => {
  it('parses prices from numbers and formatted strings', () => {
    expect(parsePrice(80)).toBe(80);
    expect(parsePrice('$80')).toBe(80);
    expect(parsePrice('$1,250.50')).toBe(1250.5);
    expect(parsePrice('Precio no disponible')).toBe(0);
    expect(parsePrice(null)).toBe(0);
  });

  it('formats currency with two decimal places', () => {
    expect(formatCurrency(80)).toBe('$80.00');
    expect(formatCurrency('$12.5')).toBe('$12.50');
  });

  it('formats colones input with dot thousand separators', () => {
    expect(formatColonesInput('1000000')).toBe('1.000.000');
    expect(formatColonesInput('abc50000')).toBe('50.000');
    expect(formatColonesInput('')).toBe('');
  });

  it('formats today date string as YYYY-MM-DD', () => {
    const fixedDate = new Date(2026, 4, 7); // May 7, 2026
    expect(getTodayDateString(fixedDate)).toBe('2026-05-07');
  });

  it('parses list fields from arrays, newlines or commas', () => {
    expect(parseListField(['A', ' B '])).toEqual(['A', 'B']);
    expect(parseListField('One\nTwo\r\nThree')).toEqual(['One', 'Two', 'Three']);
    expect(parseListField('Café, Museo, Parque')).toEqual(['Café', 'Museo', 'Parque']);
    expect(parseListField('')).toEqual([]);
    expect(parseListField(null)).toEqual([]);
  });

  it('generates star strings clamped between 0 and 5', () => {
    expect(generateStars(3)).toBe('★★★☆☆');
    expect(generateStars(5)).toBe('★★★★★');
    expect(generateStars(10)).toBe('★★★★★');
    expect(generateStars(-2)).toBe('☆☆☆☆☆');
  });

  it('returns random items without mutating the source array', () => {
    const source = [1, 2, 3, 4, 5];
    const picked = getRandomItems(source, 3);
    expect(picked).toHaveLength(3);
    expect(source).toEqual([1, 2, 3, 4, 5]);
    picked.forEach((item) => expect(source).toContain(item));
    expect(getRandomItems(source, 0)).toEqual([]);
  });

  it('filters belong, discount, destination and public tours properly', () => {
    expect(filterBelongTours(SAMPLE_TRIPS).map((t) => t.id)).toEqual(['1', '2']);
    expect(filterDiscountTours(SAMPLE_TRIPS).map((t) => t.id)).toEqual(['3']);
    expect(filterDestinationTours(SAMPLE_TRIPS).map((t) => t.id)).toEqual(['4']);
    expect(filterPublicTours(SAMPLE_TRIPS, 'all').map((t) => t.id)).toEqual(['1', '2', '3']);
    expect(filterPublicTours(SAMPLE_TRIPS, 'Museo').map((t) => t.id)).toEqual(['1']);
  });

  it('performs accent- and case-insensitive local search', () => {
    expect(searchTripsLocally(SAMPLE_TRIPS, 'museo').map((t) => t.id)).toEqual(['1']);
    expect(searchTripsLocally(SAMPLE_TRIPS, 'mercado').map((t) => t.id)).toEqual(['2']);
    expect(searchTripsLocally(SAMPLE_TRIPS, 'teátró').map((t) => t.id)).toEqual(['3']);
    expect(searchTripsLocally(SAMPLE_TRIPS, '').length).toBe(0);
  });

  it('slugifies known destination names consistently', () => {
    expect(slugifyDestination('La Carpio')).toBe('carpio');
    expect(slugifyDestination('Hatillo')).toBe('hatillo');
    expect(slugifyDestination('León XIII')).toBe('leonXIII');
    expect(slugifyDestination('Desampakistan')).toBe('desampa');
  });
});
