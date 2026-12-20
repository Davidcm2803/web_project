import { describe, it, expect } from 'vitest';
import {
  DEFAULT_TOUR_FALLBACK,
  isSafeImageSrc,
  getFallbackTourImage,
  resolveTourImage,
} from '../../src/utils/imageResolver.js';

describe('imageResolver', () => {
  describe('isSafeImageSrc', () => {
    it('accepts http(s) URLs and safe internal asset paths', () => {
      expect(isSafeImageSrc('https://example.com/photo.jpg')).toBe(true);
      expect(isSafeImageSrc('http://example.com/photo.jpg')).toBe(true);
      expect(isSafeImageSrc('/asset/tours/teatro-nacional.jpg')).toBe(true);
      expect(isSafeImageSrc('/admin-images/admin1.jpg')).toBe(true);
      expect(isSafeImageSrc('/icon.png')).toBe(true);
    });

    it('rejects dangerous schemes and path traversal', () => {
      expect(isSafeImageSrc('javascript:alert(1)')).toBe(false);
      expect(isSafeImageSrc('data:text/html,<script>alert(1)</script>')).toBe(false);
      expect(isSafeImageSrc('/asset/../../etc/passwd')).toBe(false);
      expect(isSafeImageSrc('')).toBe(false);
      expect(isSafeImageSrc(null)).toBe(false);
    });
  });

  describe('getFallbackTourImage', () => {
    it('selects matching local San Jose photo by title', () => {
      expect(getFallbackTourImage({ title: 'Teatro Nacional' })).toBe(
        '/asset/tours/teatro-nacional.jpg'
      );
      expect(getFallbackTourImage({ title: 'Calle de la Amargura' })).toBe(
        '/asset/tours/calle-amargura.jpg'
      );
      expect(getFallbackTourImage({ title: 'Catedral Metropolitana' })).toBe(
        '/asset/tours/catedral-metropolitana.jpg'
      );
      expect(getFallbackTourImage({ title: 'Parque Metropolitano' })).toBe(
        '/asset/tours/parque-metropolitano.jpg'
      );
    });

    it('falls back by category and defaults to San Jose scenic photo', () => {
      expect(getFallbackTourImage({ title: 'Tour X', category: 'Destino' })).toBe(
        '/admin-images/admin4.jpg'
      );
      expect(getFallbackTourImage({ title: 'Tour Y', category: 'Museo' })).toBe(
        '/asset/planetario.jpg'
      );
      expect(getFallbackTourImage({ title: 'Algo', category: 'Otra' })).toBe(
        DEFAULT_TOUR_FALLBACK
      );
    });
  });

  describe('resolveTourImage', () => {
    it('replaces known broken 404 and 429 Firestore URLs with local photos', () => {
      expect(
        resolveTourImage(
          'https://amprensa.com/wp-content/uploads/2017/10/san-jose-costa-rica-copyright-david-ingram.jpg',
          { title: 'Teatro Nacional' }
        )
      ).toBe('/asset/tours/teatro-nacional.jpg');

      expect(
        resolveTourImage(
          'https://www.crhoy.com/wp-content/uploads/2018/11/Calle-de-la-Amargura-San-Pedro-11.jpg',
          { title: 'Calle de la Amargura' }
        )
      ).toBe('/asset/tours/calle-amargura.jpg');

      expect(
        resolveTourImage(
          'https://upload.wikimedia.org/wikipedia/commons/a/ae/Metropolitan_Cathedral_in_San_Jose%2C_Costa_Rica.jpg',
          { title: 'Catedral Metropolitana' }
        )
      ).toBe('/asset/tours/catedral-metropolitana.jpg');

      expect(
        resolveTourImage(
          'https://upload.wikimedia.org/wikipedia/commons/d/d3/La_Sabana-Costa_Rica.jpg',
          { title: 'Parque Metropolitano' }
        )
      ).toBe('/asset/tours/parque-metropolitano.jpg');
    });

    it('replaces legacy meme xd.png and invalid URLs with local fallback', () => {
      expect(resolveTourImage('/asset/xd.png', { title: 'Teatro Nacional' })).toBe(
        '/asset/tours/teatro-nacional.jpg'
      );
      expect(resolveTourImage('javascript:alert(1)', { category: 'Tour' })).toBe(
        '/admin-images/admin1.jpg'
      );
      expect(resolveTourImage('', { category: 'Destino' })).toBe(
        '/admin-images/admin4.jpg'
      );
    });

    it('preserves valid working external URLs', () => {
      const okUrl = 'https://i.ibb.co/QFGhYTN/san-jose-central-market-entrance.jpg';
      expect(resolveTourImage(okUrl, { title: 'Mercado Central' })).toBe(okUrl);
    });
  });
});
