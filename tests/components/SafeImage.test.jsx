import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SafeImage } from '../../src/components/common/SafeImage.jsx';
import { DEFAULT_TOUR_FALLBACK } from '../../src/utils/imageResolver.js';

describe('SafeImage', () => {
  it('sets no-referrer on external URLs and falls back on error without looping', () => {
    render(
      <SafeImage
        src="https://example.com/broken.jpg"
        alt="Teatro Nacional"
        title="Teatro Nacional"
        category="Teatro"
      />
    );

    const img = screen.getByAltText('Teatro Nacional');
    expect(img).toHaveAttribute('src', 'https://example.com/broken.jpg');
    expect(img).toHaveAttribute('referrerpolicy', 'no-referrer');

    // First error switches to title/category local fallback
    fireEvent.error(img);
    expect(img).toHaveAttribute('src', '/asset/tours/teatro-nacional.jpg');
    expect(img).not.toHaveAttribute('referrerpolicy');

    // Second error switches to default fallback and stops
    fireEvent.error(img);
    expect(img).toHaveAttribute('src', DEFAULT_TOUR_FALLBACK);

    fireEvent.error(img);
    expect(img).toHaveAttribute('src', DEFAULT_TOUR_FALLBACK);
  });

  it('immediately uses local photo for known broken Firestore URLs', () => {
    render(
      <SafeImage
        src="https://www.crhoy.com/wp-content/uploads/2018/11/Calle-de-la-Amargura-San-Pedro-11.jpg"
        alt="Calle de la Amargura"
        title="Calle de la Amargura"
      />
    );

    const img = screen.getByAltText('Calle de la Amargura');
    expect(img).toHaveAttribute('src', '/asset/tours/calle-amargura.jpg');
  });
});
