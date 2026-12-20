import { describe, it, expect } from 'vitest';
import {
  isValidEmail,
  isSafeHttpUrl,
  sanitizeUrl,
  validatePassword,
  isAdminEmail,
  validateTourForm,
  validateLocalEventForm,
  validateContactForm,
  validateReviewForm,
  validateProfileForm,
} from '../../src/utils/validators.js';

describe('validators', () => {
  describe('isValidEmail', () => {
    it('accepts valid email addresses', () => {
      expect(isValidEmail('user@example.com')).toBe(true);
      expect(isValidEmail(' admin@chepeadmin.com ')).toBe(true);
    });

    it('rejects invalid email addresses', () => {
      expect(isValidEmail('')).toBe(false);
      expect(isValidEmail('not-an-email')).toBe(false);
      expect(isValidEmail('missing@domain')).toBe(false);
      expect(isValidEmail(null)).toBe(false);
    });
  });

  describe('isSafeHttpUrl & sanitizeUrl', () => {
    it('allows http and https URLs only', () => {
      expect(isSafeHttpUrl('https://maps.google.com/?q=9.93,-84.08')).toBe(true);
      expect(isSafeHttpUrl('http://example.com/image.jpg')).toBe(true);
      expect(sanitizeUrl(' https://example.com/a.jpg ')).toBe('https://example.com/a.jpg');
    });

    it('blocks dangerous protocols and malformed URLs', () => {
      expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
      expect(isSafeHttpUrl('JAVASCRIPT:alert(1)')).toBe(false);
      expect(isSafeHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
      expect(isSafeHttpUrl('vbscript:msgbox(1)')).toBe(false);
      expect(isSafeHttpUrl('not-a-url')).toBe(false);
      expect(isSafeHttpUrl('')).toBe(false);
      expect(sanitizeUrl('javascript:alert(1)')).toBeNull();
    });
  });

  describe('validatePassword', () => {
    it('enforces minimum length of 6 characters', () => {
      expect(validatePassword('12345')).toBe(false);
      expect(validatePassword('123456')).toBe(true);
      expect(validatePassword('securePass!')).toBe(true);
      expect(validatePassword(null)).toBe(false);
    });
  });

  describe('isAdminEmail', () => {
    it('matches emails case-insensitively against allowlist', () => {
      expect(isAdminEmail('ADMIN@chepeadmin.com', ['admin@chepeadmin.com'])).toBe(true);
      expect(isAdminEmail('davidcm2803@gmail.com')).toBe(true);
      expect(isAdminEmail('user@example.com', ['admin@chepeadmin.com'])).toBe(false);
      expect(isAdminEmail('', ['admin@chepeadmin.com'])).toBe(false);
    });
  });

  describe('validateTourForm', () => {
    const validTour = {
      titulo: 'Tour Teatro Nacional',
      descripcion: 'Recorrido histórico por San José',
      precio: '45',
      actividades: 'Visita guiada, Café',
      categoria: 'Teatro',
      ubicacion: 'https://maps.google.com/?q=9.9333,-84.0769',
      fechasDisponibles: '2026-12-20,2026-12-22',
      imagenUrl: 'https://example.com/teatro.jpg',
    };

    it('passes for valid tour data', () => {
      expect(validateTourForm(validTour).isValid).toBe(true);
    });

    it('rejects negative prices and unsafe URLs', () => {
      const result = validateTourForm({
        ...validTour,
        precio: '-10',
        ubicacion: 'javascript:alert(1)',
        imagenUrl: 'data:image/svg+xml,<svg/>',
      });
      expect(result.isValid).toBe(false);
      expect(result.errors.precio).toBeDefined();
      expect(result.errors.ubicacion).toBeDefined();
      expect(result.errors.imagenUrl).toBeDefined();
    });
  });

  describe('validateLocalEventForm', () => {
    it('validates required fields and safe location URL', () => {
      const valid = validateLocalEventForm({
        titulo: 'Festival de la Luz',
        descripcion: 'Desfile nocturno',
        actividades: 'Carrozas, Conciertos',
        categoria: 'Gratis',
        ubicacion: 'https://maps.google.com/?q=9.93,-84.08',
        fecha: '2026-12-15',
      });
      expect(valid.isValid).toBe(true);

      const invalid = validateLocalEventForm({
        titulo: '',
        ubicacion: 'ftp://bad.url',
      });
      expect(invalid.isValid).toBe(false);
      expect(invalid.errors.titulo).toBeDefined();
      expect(invalid.errors.ubicacion).toBeDefined();
      expect(invalid.errors.fecha).toBeDefined();
    });
  });

  describe('validateContactForm', () => {
    it('validates name, email and message length', () => {
      expect(
        validateContactForm({
          name: 'Ana',
          email: 'ana@example.com',
          message: 'Hola, quiero información sobre tours.',
        }).isValid
      ).toBe(true);

      const invalid = validateContactForm({
        name: '',
        email: 'bad',
        message: 'hi',
      });
      expect(invalid.isValid).toBe(false);
      expect(invalid.errors.name).toBeDefined();
      expect(invalid.errors.email).toBeDefined();
      expect(invalid.errors.message).toBeDefined();
    });
  });

  describe('validateReviewForm', () => {
    it('accepts integer stars from 1 to 5 and rejects out-of-range ratings', () => {
      expect(
        validateReviewForm({ name: 'Carlos', text: 'Excelente tour!', stars: 5 }).isValid
      ).toBe(true);

      const invalid = validateReviewForm({ name: '', text: 'ok', stars: 7 });
      expect(invalid.isValid).toBe(false);
      expect(invalid.errors.name).toBeDefined();
      expect(invalid.errors.text).toBeDefined();
      expect(invalid.errors.stars).toBeDefined();
    });
  });

  describe('validateProfileForm', () => {
    it('requires fullname, valid email, phone and validates optional password', () => {
      expect(
        validateProfileForm({
          fullname: 'María Pérez',
          email: 'maria@example.com',
          phone: '8888-8888',
          newPassword: '',
        }).isValid
      ).toBe(true);

      const invalid = validateProfileForm({
        fullname: '',
        email: 'invalid',
        phone: '',
        newPassword: '123',
      });
      expect(invalid.isValid).toBe(false);
      expect(invalid.errors.email).toBeDefined();
      expect(invalid.errors.required).toBeDefined();
      expect(invalid.errors.newPassword).toBeDefined();
    });
  });
});
