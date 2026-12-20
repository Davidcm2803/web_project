import emailjs from '@emailjs/browser';
import { emailJsConfig } from '../config/env.js';

export async function sendContactEmail({ name, email, message }) {
  if (
    !emailJsConfig.publicKey ||
    !emailJsConfig.serviceId ||
    !emailJsConfig.templateId
  ) {
    throw new Error('EmailJS configuration is incomplete. Check environment variables.');
  }

  return emailjs.send(
    emailJsConfig.serviceId,
    emailJsConfig.templateId,
    {
      from_name: name.trim(),
      from_email: email.trim(),
      message: message.trim(),
    },
    {
      publicKey: emailJsConfig.publicKey,
    }
  );
}
