import {
  collection,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
} from 'firebase/firestore';
import { db } from './config.js';
import { searchTripsLocally } from '../../utils/formatters.js';

const COLLECTION_NAME = 'viajes';

function mapTripDoc(docSnap) {
  return {
    id: docSnap.id,
    ...docSnap.data(),
  };
}

export async function getAllTrips() {
  const snapshot = await getDocs(collection(db, COLLECTION_NAME));
  return snapshot.docs.map(mapTripDoc);
}

export async function getTripById(tripId) {
  if (!tripId) return null;
  const docSnap = await getDoc(doc(db, COLLECTION_NAME, tripId));
  if (!docSnap.exists()) return null;
  return mapTripDoc(docSnap);
}

export function subscribeToTrips(onChange, onError) {
  return onSnapshot(
    collection(db, COLLECTION_NAME),
    (snapshot) => {
      onChange(snapshot.docs.map(mapTripDoc));
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function addTrip(tripData) {
  const ref = await addDoc(collection(db, COLLECTION_NAME), tripData);
  return { id: ref.id, ...tripData };
}

export async function updateTrip(tripId, tripData) {
  const docRef = doc(db, COLLECTION_NAME, tripId);
  await updateDoc(docRef, tripData);
  return { id: tripId, ...tripData };
}

export async function deleteTrip(tripId) {
  const docRef = doc(db, COLLECTION_NAME, tripId);
  await deleteDoc(docRef);
}

export async function searchTripsByQuery(queryText) {
  const allTrips = await getAllTrips();
  return searchTripsLocally(allTrips, queryText);
}
