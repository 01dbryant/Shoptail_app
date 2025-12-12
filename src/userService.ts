// userService.ts
import { auth, db } from './firebase';
import { doc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { deleteUser } from 'firebase/auth';

export async function getUserProfile(uid: string) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : null;
}

export async function updateUserProfile(uid: string, data: Partial<{ displayName: string; address: any }>) {
  await updateDoc(doc(db, 'users', uid), data);
}

export async function deleteAccount(uid: string) {
  // Delete Firestore doc first
  await deleteDoc(doc(db, 'users', uid));
  // Delete Auth user (must be the current user)
  if (auth.currentUser && auth.currentUser.uid === uid) {
    await deleteUser(auth.currentUser);
  }
}