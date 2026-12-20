import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContactsPage } from '../../src/pages/ContactsPage.jsx';

const mockSendContactEmail = vi.fn();

vi.mock('../../src/services/emailService.js', () => ({
  sendContactEmail: (...args) => mockSendContactEmail(...args),
}));

vi.mock('../../src/utils/alerts.js', () => ({
  showMemeAlert: vi.fn().mockResolvedValue({}),
}));

import { showMemeAlert } from '../../src/utils/alerts.js';

describe('ContactsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows validation errors for invalid inputs without calling email service', async () => {
    const user = userEvent.setup();
    render(<ContactsPage />);

    await user.click(screen.getByRole('button', { name: /send message/i }));

    expect(mockSendContactEmail).not.toHaveBeenCalled();
    expect(screen.getByText(/name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/valid email address/i)).toBeInTheDocument();
  });

  it('submits valid contact form and shows success alert', async () => {
    const user = userEvent.setup();
    mockSendContactEmail.mockResolvedValue({ status: 200 });

    render(<ContactsPage />);

    await user.type(screen.getByLabelText(/name/i), 'Elena');
    await user.type(screen.getByLabelText(/email/i), 'elena@example.com');
    await user.type(screen.getByLabelText(/message/i), 'Quisiera reservar un tour nocturno.');
    await user.click(screen.getByRole('button', { name: /send message/i }));

    await waitFor(() => {
      expect(mockSendContactEmail).toHaveBeenCalledWith({
        name: 'Elena',
        email: 'elena@example.com',
        message: 'Quisiera reservar un tour nocturno.',
      });
    });

    expect(showMemeAlert).toHaveBeenCalledWith(
      expect.objectContaining({ imageKey: 'MESSAGE_SENT' })
    );
  });

  it('shows error meme alert when email sending fails', async () => {
    const user = userEvent.setup();
    mockSendContactEmail.mockRejectedValue(new Error('EmailJS failed'));

    render(<ContactsPage />);

    await user.type(screen.getByLabelText(/name/i), 'Elena');
    await user.type(screen.getByLabelText(/email/i), 'elena@example.com');
    await user.type(screen.getByLabelText(/message/i), 'Mensaje de prueba para fallo.');
    await user.click(screen.getByRole('button', { name: /send message/i }));

    await waitFor(() => {
      expect(showMemeAlert).toHaveBeenCalledWith(
        expect.objectContaining({ imageKey: 'ERROR' })
      );
    });
  });
});
