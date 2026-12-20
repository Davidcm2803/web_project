import { describe, it, expect } from 'vitest';
import { getAuthErrorMessage, isSilentPopupClose } from '../../src/utils/authErrors.js';

describe('authErrors', () => {
  it('maps Firebase error codes to helpful Spanish messages', () => {
    expect(getAuthErrorMessage({ code: 'auth/invalid-credential' })).toMatch(
      /correo o contraseña incorrectos/i
    );
    expect(getAuthErrorMessage({ code: 'auth/email-already-in-use' })).toMatch(
      /ya está registrado/i
    );
    expect(getAuthErrorMessage({ code: 'auth/unauthorized-domain' })).toMatch(
      /no está autorizado/i
    );
    expect(getAuthErrorMessage({ code: 'auth/operation-not-allowed' })).toMatch(
      /google no está habilitado/i
    );
  });

  it('falls back to error message or generic text', () => {
    expect(getAuthErrorMessage({ message: 'Custom error' })).toBe('Custom error');
    expect(getAuthErrorMessage(null, 'Fallback msg')).toBe('Fallback msg');
  });

  it('identifies silent Google popup dismissals', () => {
    expect(isSilentPopupClose({ code: 'auth/popup-closed-by-user' })).toBe(true);
    expect(isSilentPopupClose({ code: 'auth/cancelled-popup-request' })).toBe(true);
    expect(isSilentPopupClose({ code: 'auth/popup-blocked' })).toBe(false);
    expect(isSilentPopupClose({ code: 'auth/network-request-failed' })).toBe(false);
  });
});
