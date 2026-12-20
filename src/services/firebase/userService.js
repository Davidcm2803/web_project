import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './config.js';

export async function getOrCreateUserProfile(user) {
  if (!user?.uid) return null;

  const userDocRef = doc(db, 'users', user.uid);
  const userDoc = await getDoc(userDocRef);

  if (!userDoc.exists()) {
    const defaultProfile = {
      email: user.email || '',
      phone: '',
      destination: 'Costa Rica, San José',
      travelMode: '1',
      budget: '',
    };
    await setDoc(userDocRef, defaultProfile);
    return defaultProfile;
  }

  return userDoc.data();
}

export async function updateUserProfile(userId, profileData) {
  if (!userId) throw new Error('Missing user ID.');
  await setDoc(doc(db, 'users', userId), profileData, { merge: true });
}
