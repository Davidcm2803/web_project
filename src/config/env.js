const env = import.meta.env;

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || '',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: env.VITE_FIREBASE_APP_ID || '',
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID || '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

export const stripePublicKey = env.VITE_STRIPE_PUBLIC_KEY || '';

export const emailJsConfig = {
  publicKey: env.VITE_EMAILJS_PUBLIC_KEY || '',
  serviceId: env.VITE_EMAILJS_SERVICE_ID || '',
  templateId: env.VITE_EMAILJS_TEMPLATE_ID || '',
};

const rawAdminEmails =
  env.VITE_ADMIN_EMAILS || 'admin@chepeadmin.com,davidcm2803@gmail.com';

export const adminEmails = rawAdminEmails
  .split(',')
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);
