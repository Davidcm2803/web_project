import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile,
  updateEmail,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from './config.js';

export function subscribeToAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function loginUser(email, password) {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return credential.user;
}

export async function registerUser({ name, email, password }) {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const user = credential.user;

  if (name && name.trim()) {
    await updateProfile(user, { displayName: name.trim() });
  }

  await setDoc(
    doc(db, 'users', user.uid),
    {
      fullname: name?.trim() || '',
      email: user.email || email.trim(),
      phone: '',
      destination: 'Costa Rica, San José',
      travelMode: '1',
      budget: '',
      createdAt: new Date().toISOString(),
    },
    { merge: true }
  );

  return user;
}

export async function logoutUser() {
  await signOut(auth);
}

export async function sendResetPasswordEmail(email) {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function reauthenticateCurrentUser(currentPassword) {
  const user = auth.currentUser;
  if (!user || !user.email) {
    throw new Error('No authenticated user found.');
  }
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
}

export async function updateUserEmail(newEmail) {
  const user = auth.currentUser;
  if (!user) throw new Error('No authenticated user found.');
  await updateEmail(user, newEmail.trim());
}

export async function updateUserPassword(newPassword) {
  const user = auth.currentUser;
  if (!user) throw new Error('No authenticated user found.');
  await updatePassword(user, newPassword);
}

export async function updateUserDisplayName(displayName) {
  const user = auth.currentUser;
  if (!user) throw new Error('No authenticated user found.');
  await updateProfile(user, { displayName: displayName.trim() });
}
