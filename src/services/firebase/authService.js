import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile,
  updateEmail,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from './config.js';

async function applyPersistence(rememberMe = true) {
  try {
    await setPersistence(
      auth,
      rememberMe ? browserLocalPersistence : browserSessionPersistence
    );
  } catch {
    // Ignore persistence errors in unsupported environments (e.g., restricted storage or tests)
  }
}

async function syncUserProfileDoc(user) {
  if (!user?.uid) return;
  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);

    if (!snap.exists()) {
      await setDoc(
        userRef,
        {
          fullname: user.displayName || '',
          email: user.email || '',
          photoURL: user.photoURL || '',
          phone: '',
          destination: 'Costa Rica, San José',
          travelMode: '1',
          budget: '',
          createdAt: new Date().toISOString(),
        },
        { merge: true }
      );
    } else {
      await setDoc(
        userRef,
        {
          email: user.email || snap.data()?.email || '',
          fullname: snap.data()?.fullname || user.displayName || '',
          photoURL: user.photoURL || snap.data()?.photoURL || '',
        },
        { merge: true }
      );
    }
  } catch {
    // Do not block sign-in if Firestore profile sync fails
  }
}

export function isPasswordProviderUser(user) {
  if (!user || !Array.isArray(user.providerData)) return true;
  if (user.providerData.length === 0) return true;
  return user.providerData.some((provider) => provider?.providerId === 'password');
}

export function subscribeToAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function loginUser(email, password, rememberMe = true) {
  await applyPersistence(rememberMe);
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return credential.user;
}

export async function loginWithGoogle(rememberMe = true) {
  await applyPersistence(rememberMe);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  try {
    const credential = await signInWithPopup(auth, provider);
    await syncUserProfileDoc(credential.user);
    return credential.user;
  } catch (error) {
    if (error?.code === 'auth/popup-blocked') {
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw error;
  }
}

export async function resolveGoogleRedirectResult() {
  try {
    const result = await getRedirectResult(auth);
    if (result?.user) {
      await syncUserProfileDoc(result.user);
      return result.user;
    }
  } catch {
    // Swallow redirect check errors on normal page load
  }
  return null;
}

export async function registerUser({ name, email, password }) {
  await applyPersistence(true);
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
