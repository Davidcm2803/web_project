import { collection, getDocs, addDoc } from 'firebase/firestore';
import { db } from './config.js';

const COLLECTION_NAME = 'eventoLocal';

export async function getLocalEvents() {
  const snapshot = await getDocs(collection(db, COLLECTION_NAME));
  return snapshot.docs
    .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
    .filter((event) => Boolean(event.fecha));
}

export async function addLocalEvent(eventData) {
  const payload = {
    ...eventData,
    fechaCreacion: new Date(),
  };
  const ref = await addDoc(collection(db, COLLECTION_NAME), payload);
  return { id: ref.id, ...payload };
}
