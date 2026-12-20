import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockGetDocs = vi.fn();
const mockGetDoc = vi.fn();
const mockAddDoc = vi.fn();
const mockUpdateDoc = vi.fn();
const mockDeleteDoc = vi.fn();
const mockCollection = vi.fn((...args) => ({ path: args.slice(1).join('/') }));
const mockDoc = vi.fn((...args) => ({ path: args.slice(1).join('/') }));

vi.mock('firebase/firestore', () => ({
  collection: (...args) => mockCollection(...args),
  doc: (...args) => mockDoc(...args),
  getDocs: (...args) => mockGetDocs(...args),
  getDoc: (...args) => mockGetDoc(...args),
  addDoc: (...args) => mockAddDoc(...args),
  updateDoc: (...args) => mockUpdateDoc(...args),
  deleteDoc: (...args) => mockDeleteDoc(...args),
  onSnapshot: vi.fn(),
}));

vi.mock('../../src/services/firebase/config.js', () => ({
  db: { __mock: true },
  auth: { __mock: true },
}));

import {
  getAllTrips,
  getTripById,
  addTrip,
  updateTrip,
  deleteTrip,
  searchTripsByQuery,
} from '../../src/services/firebase/tripsService.js';

describe('tripsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getAllTrips maps Firestore documents with their IDs', async () => {
    mockGetDocs.mockResolvedValue({
      docs: [
        { id: 't1', data: () => ({ titulo: 'Tour A', categoria: 'Museo' }) },
        { id: 't2', data: () => ({ titulo: 'Tour B', categoria: 'Arte' }) },
      ],
    });

    const trips = await getAllTrips();
    expect(trips).toEqual([
      { id: 't1', titulo: 'Tour A', categoria: 'Museo' },
      { id: 't2', titulo: 'Tour B', categoria: 'Arte' },
    ]);
  });

  it('getTripById returns null when document does not exist', async () => {
    mockGetDoc.mockResolvedValue({ exists: () => false });
    expect(await getTripById('missing')).toBeNull();
  });

  it('getTripById returns mapped document when it exists', async () => {
    mockGetDoc.mockResolvedValue({
      exists: () => true,
      id: 't1',
      data: () => ({ titulo: 'Tour A', precio: 50 }),
    });
    expect(await getTripById('t1')).toEqual({ id: 't1', titulo: 'Tour A', precio: 50 });
  });

  it('addTrip creates document and returns it with generated id', async () => {
    mockAddDoc.mockResolvedValue({ id: 'new-1' });
    const created = await addTrip({ titulo: 'New Tour', precio: 40 });
    expect(mockAddDoc).toHaveBeenCalledTimes(1);
    expect(created).toEqual({ id: 'new-1', titulo: 'New Tour', precio: 40 });
  });

  it('updateTrip updates target document', async () => {
    mockUpdateDoc.mockResolvedValue();
    const updated = await updateTrip('t1', { titulo: 'Updated Tour' });
    expect(mockUpdateDoc).toHaveBeenCalledWith({ path: 'viajes/t1' }, { titulo: 'Updated Tour' });
    expect(updated).toEqual({ id: 't1', titulo: 'Updated Tour' });
  });

  it('deleteTrip removes target document', async () => {
    mockDeleteDoc.mockResolvedValue();
    await deleteTrip('t1');
    expect(mockDeleteDoc).toHaveBeenCalledWith({ path: 'viajes/t1' });
  });

  it('searchTripsByQuery filters fetched trips case-insensitively', async () => {
    mockGetDocs.mockResolvedValue({
      docs: [
        { id: 't1', data: () => ({ titulo: 'Café Nocturno', descripcion: 'San José', categoria: 'Comida' }) },
        { id: 't2', data: () => ({ titulo: 'Museo del Jade', descripcion: 'Cultura', categoria: 'Museo' }) },
      ],
    });
    const matches = await searchTripsByQuery('cafe');
    expect(matches).toHaveLength(1);
    expect(matches[0].id).toBe('t1');
  });
});
