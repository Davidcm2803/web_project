import Swal from 'sweetalert2';
import { MEME_ALERTS } from '../constants/memeAlerts.js';

export function showMemeAlert({ text, imageKey, alt, title }) {
  const imageUrl = imageKey ? MEME_ALERTS[imageKey] : undefined;

  return Swal.fire({
    title,
    text,
    ...(imageUrl
      ? {
          imageUrl,
          imageWidth: 400,
          imageHeight: 200,
          imageAlt: alt || text,
        }
      : {}),
    confirmButtonColor: '#ff9900',
  });
}

export async function showConfirmDialog({
  title = '¿Estás seguro?',
  text = '',
  confirmButtonText = 'Sí, continuar',
  cancelButtonText = 'Cancelar',
}) {
  const result = await Swal.fire({
    title,
    text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d9534f',
    cancelButtonColor: '#6c757d',
    confirmButtonText,
    cancelButtonText,
  });

  return Boolean(result.isConfirmed);
}
