// orderService.ts
import { db, auth } from './firebase';
import { collection, addDoc, query, where, getDocs, serverTimestamp } from 'firebase/firestore';

const ordersCol = collection(db, 'orders');

export async function placeOrder(items: Array<{ productId: string; title: string; price: number; qty: number }>) {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');

  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  const ref = await addDoc(ordersCol, {
    userId: user.uid,
    items,
    total,
    status: 'placed',
    createdAt: serverTimestamp(),
  });

  return ref.id;
}

export async function getUserOrders(uid: string) {
  const q = query(ordersCol, where('userId', '==', uid));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}