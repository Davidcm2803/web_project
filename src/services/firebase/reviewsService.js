import { collection, getDocs, addDoc } from 'firebase/firestore';
import { db } from './config.js';

const COLLECTION_NAME = 'reseñas';

export async function getReviews() {
  const snapshot = await getDocs(collection(db, COLLECTION_NAME));
  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  }));
}

export async function addReview({ name, text, stars }) {
  const payload = {
    name: String(name).trim(),
    text: String(text).trim(),
    stars: Math.max(1, Math.min(5, Number.parseInt(stars, 10) || 1)),
    createdAt: new Date().toISOString(),
  };
  const ref = await addDoc(collection(db, COLLECTION_NAME), payload);
  return { id: ref.id, ...payload };
}
