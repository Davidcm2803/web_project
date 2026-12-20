import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  setDoc,
} from 'firebase/firestore';
import { db } from './config.js';

export async function getCartItems(userId) {
  if (!userId) return [];
  const snapshot = await getDocs(collection(db, 'carrito', userId, 'tours'));
  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  }));
}

export async function addTourToCart(userId, tourItem) {
  if (!userId) {
    throw new Error('User must be authenticated to add items to cart.');
  }
  const ref = await addDoc(collection(db, 'carrito', userId, 'tours'), tourItem);
  return { id: ref.id, ...tourItem };
}

export async function removeTourFromCart(userId, itemId) {
  if (!userId || !itemId) return;
  await deleteDoc(doc(db, 'carrito', userId, 'tours', itemId));
}

export async function getPurchaseHistory(userId) {
  if (!userId) return [];
  const snapshot = await getDocs(collection(db, 'compras', userId, 'comprados'));
  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  }));
}

export async function completeCartCheckout(userId, paymentMeta = {}) {
  if (!userId) {
    throw new Error('User must be authenticated to complete checkout.');
  }
  const cartRef = collection(db, 'carrito', userId, 'tours');
  const snapshot = await getDocs(cartRef);

  if (snapshot.empty) {
    return { empty: true, purchases: [] };
  }

  const purchases = [];
  for (const docSnap of snapshot.docs) {
    const data = docSnap.data();
    const purchaseRecord = {
      ...data,
      purchasedAt: new Date().toISOString(),
      paymentTokenId: paymentMeta.tokenId || null,
    };
    await setDoc(doc(db, 'compras', userId, 'comprados', docSnap.id), purchaseRecord);
    await deleteDoc(docSnap.ref);
    purchases.push({ id: docSnap.id, ...purchaseRecord });
  }

  return { empty: false, purchases };
}
