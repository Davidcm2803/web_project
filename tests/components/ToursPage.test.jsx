import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ToursPage } from '../../src/pages/ToursPage.jsx';

const mockGetAllTrips = vi.fn();

vi.mock('../../src/services/firebase/tripsService.js', () => ({
  getAllTrips: () => mockGetAllTrips(),
}));

describe('ToursPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('excludes Destino items and filters tours by selected category', async () => {
    const user = userEvent.setup();
    mockGetAllTrips.mockResolvedValue([
      { id: '1', titulo: 'Museo del Oro', categoria: 'Museo', precio: 20, imagenUrl: 'https://example.com/1.jpg' },
      { id: '2', titulo: 'Tour Gastronómico', categoria: 'Comida', precio: 40, imagenUrl: 'https://example.com/2.jpg' },
      { id: '3', titulo: 'La Carpio', categoria: 'Destino', precio: 10, imagenUrl: 'https://example.com/3.jpg' },
    ]);

    render(
      <MemoryRouter>
        <ToursPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Museo del Oro')).toBeInTheDocument();
    });
    expect(screen.getByText('Tour Gastronómico')).toBeInTheDocument();
    expect(screen.queryByText('La Carpio')).not.toBeInTheDocument();

    const filter = screen.getByLabelText(/filter by category/i);
    await user.selectOptions(filter, 'Comida');

    expect(screen.getByText('Tour Gastronómico')).toBeInTheDocument();
    expect(screen.queryByText('Museo del Oro')).not.toBeInTheDocument();

    await user.selectOptions(filter, 'Cine');
    expect(screen.getByText(/no tours found for this category/i)).toBeInTheDocument();
  });

  it('displays an error banner when loading fails', async () => {
    mockGetAllTrips.mockRejectedValue(new Error('Network error'));

    render(
      <MemoryRouter>
        <ToursPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/network error/i)).toBeInTheDocument();
    });
  });
});
