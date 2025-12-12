// productService.ts
import { db } from './firebase';
import { 
  collection, 
  addDoc, 
  getDocs, 
  getDoc,
  doc, 
  updateDoc, 
  deleteDoc, 
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  QueryDocumentSnapshot,
  DocumentData
} from 'firebase/firestore';

const productsCol = collection(db, 'products');

export interface Product {
  id?: string;
  title: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  inStock: boolean;
  createdAt?: any;
  updatedAt?: any;
}

// ============ CREATE ============

export async function createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) {
  return await addDoc(productsCol, {
    ...product,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

// ============ READ ============

/**
 * Get all products (use with caution - prefer paginated version)
 */
export async function listProducts() {
  const snap = await getDocs(productsCol);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Product));
}

/**
 * Get single product by ID
 */
export async function getProduct(id: string) {
  const snap = await getDoc(doc(db, 'products', id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Product;
}

/**
 * Get products with pagination
 * @param pageSize Number of products per page
 * @param lastDoc Last document from previous page (for next page)
 */
export async function getProductsPaginated(pageSize: number = 20, lastDoc?: QueryDocumentSnapshot<DocumentData>) {
  let q = query(productsCol, orderBy('createdAt', 'desc'), limit(pageSize));
  
  if (lastDoc) {
    q = query(productsCol, orderBy('createdAt', 'desc'), startAfter(lastDoc), limit(pageSize));
  }
  
  const snap = await getDocs(q);
  const products = snap.docs.map(d => ({ id: d.id, ...d.data() } as Product));
  const lastVisible = snap.docs[snap.docs.length - 1];
  
  return { products, lastDoc: lastVisible, hasMore: snap.docs.length === pageSize };
}

/**
 * Get products by category with pagination
 */
export async function getProductsByCategory(
  category: string, 
  pageSize: number = 20, 
  lastDoc?: QueryDocumentSnapshot<DocumentData>
) {
  let q = query(
    productsCol, 
    where('category', '==', category),
    orderBy('createdAt', 'desc'), 
    limit(pageSize)
  );
  
  if (lastDoc) {
    q = query(
      productsCol, 
      where('category', '==', category),
      orderBy('createdAt', 'desc'), 
      startAfter(lastDoc), 
      limit(pageSize)
    );
  }
  
  const snap = await getDocs(q);
  const products = snap.docs.map(d => ({ id: d.id, ...d.data() } as Product));
  const lastVisible = snap.docs[snap.docs.length - 1];
  
  return { products, lastDoc: lastVisible, hasMore: snap.docs.length === pageSize };
}

/**
 * Get all unique categories
 */
export async function getCategories() {
  const snap = await getDocs(productsCol);
  const categories = new Set<string>();
  snap.docs.forEach(d => categories.add(d.data().category));
  return Array.from(categories);
}

// ============ UPDATE ============

export async function updateProduct(
  id: string, 
  updates: Partial<Omit<Product, 'id' | 'createdAt' | 'updatedAt'>>
) {
  await updateDoc(doc(db, 'products', id), { 
    ...updates, 
    updatedAt: serverTimestamp() 
  });
}

// ============ DELETE ============

export async function deleteProduct(id: string) {
  await deleteDoc(doc(db, 'products', id));
}
