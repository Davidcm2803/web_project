const AUTH_ERROR_MESSAGES = {
  'auth/invalid-credential':
    'Correo o contraseña incorrectos. Verifica tus datos o entra con Google.',
  'auth/user-not-found':
    'No encontramos una cuenta con ese correo. Puedes registrarte o continuar con Google.',
  'auth/wrong-password':
    'Contraseña incorrecta. Intenta de nuevo o usa "¿Olvidaste tu contraseña?".',
  'auth/invalid-email': 'Por favor ingresa un correo electrónico válido.',
  'auth/email-already-in-use':
    'Ese correo ya está registrado. Intenta iniciar sesión o usa Google.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/popup-closed-by-user':
    'Se cerró la ventana de Google antes de completar el inicio de sesión.',
  'auth/cancelled-popup-request': 'Inicio de sesión con Google cancelado.',
  'auth/popup-blocked':
    'Tu navegador bloqueó la ventana emergente. Redirigiendo a Google...',
  'auth/unauthorized-domain':
    'Este dominio no está autorizado en Firebase Authentication (agrega localhost / tu dominio en Authorized Domains).',
  'auth/operation-not-allowed':
    'El inicio de sesión con Google no está habilitado aún en Firebase Console.',
  'auth/too-many-requests':
    'Demasiados intentos seguidos. Espera un momento antes de volver a intentar.',
  'auth/network-request-failed':
    'Error de conexión. Verifica tu internet e intenta nuevamente.',
};

export function isSilentPopupClose(error) {
  const code = error?.code || '';
  return (
    code === 'auth/popup-closed-by-user' ||
    code === 'auth/cancelled-popup-request'
  );
}

export function getAuthErrorMessage(error, fallback = 'Ocurrió un error al autenticar.') {
  const code = error?.code || '';
  if (code && AUTH_ERROR_MESSAGES[code]) {
    return AUTH_ERROR_MESSAGES[code];
  }
  return error?.message || fallback;
}
