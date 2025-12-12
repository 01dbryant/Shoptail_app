// authService.ts
import { auth, db } from './firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile, onAuthStateChanged, User, deleteUser } from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';

export async function registerUser(email: string, password: string, displayName?: string) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName) await updateProfile(cred.user, { displayName });

  await setDoc(doc(db, 'users', cred.user.uid), {
    email,
    displayName: displayName ?? '',
    address: { street: '', city: '', state: '', zip: '' },
    role: 'user',
    createdAt: serverTimestamp(),
  });

  return cred.user;
}

export async function loginUser(email: string, password: string) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function logoutUser() {
  await signOut(auth);
}

/**
 * Subscribe to authentication state changes
 * @param callback Function called with user when auth state changes
 * @returns Unsubscribe function
 */
export function subscribeToAuthChanges(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

// ============ USER CRUD OPERATIONS ============

/**
 * READ: Fetch user profile from Firestore by UID
 * @param uid User ID
 * @returns User profile data or null if not found
 */
export async function getUserProfile(uid: string) {
  const userDoc = await getDoc(doc(db, 'users', uid));
  if (!userDoc.exists()) return null;
  return { id: userDoc.id, ...userDoc.data() };
}

/**
 * UPDATE: Update user profile in both Firebase Auth and Firestore
 * @param uid User ID
 * @param updates Object containing fields to update (displayName, address)
 */
export async function updateUserProfile(
  uid: string,
  updates: {
    displayName?: string;
    address?: { street?: string; city?: string; state?: string; zip?: string };
  }
) {
  // Update Firebase Auth displayName if provided
  if (updates.displayName && auth.currentUser) {
    await updateProfile(auth.currentUser, { displayName: updates.displayName });
  }

  // Update Firestore document
  const userRef = doc(db, 'users', uid);
  const updateData: any = { updatedAt: serverTimestamp() };

  if (updates.displayName !== undefined) {
    updateData.displayName = updates.displayName;
  }

  if (updates.address) {
    // Fetch current address to merge changes
    const currentDoc = await getDoc(userRef);
    const currentAddress = currentDoc.data()?.address || {};
    updateData.address = { ...currentAddress, ...updates.address };
  }

  await updateDoc(userRef, updateData);
}

/**
 * DELETE: Delete user from both Firebase Auth and Firestore
 * @param uid User ID
 * @param currentUser Current authenticated user (must match uid)
 */
export async function deleteUserAccount(uid: string, currentUser: User) {
  if (currentUser.uid !== uid) {
    throw new Error('Cannot delete another user\'s account');
  }

  // Delete Firestore document first
  await deleteDoc(doc(db, 'users', uid));

  // Delete Firebase Auth user
  await deleteUser(currentUser);
}