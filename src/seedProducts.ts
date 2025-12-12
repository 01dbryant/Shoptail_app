// seedProducts.ts - Script to seed initial products into Firestore
import { createProduct, Product } from './productService';

const sampleProducts: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    title: 'Wireless Headphones',
    description: 'Premium noise-cancelling wireless headphones with 30-hour battery life',
    price: 199.99,
    category: 'Electronics',
    imageUrl: 'https://via.placeholder.com/300x300?text=Headphones',
    inStock: true,
  },
  {
    title: 'Smart Watch',
    description: 'Fitness tracking smartwatch with heart rate monitor and GPS',
    price: 299.99,
    category: 'Electronics',
    imageUrl: 'https://via.placeholder.com/300x300?text=Smart+Watch',
    inStock: true,
  },
  {
    title: 'Running Shoes',
    description: 'Lightweight running shoes with cushioned sole and breathable mesh',
    price: 89.99,
    category: 'Footwear',
    imageUrl: 'https://via.placeholder.com/300x300?text=Running+Shoes',
    inStock: true,
  },
  {
    title: 'Leather Backpack',
    description: 'Genuine leather backpack with laptop compartment and multiple pockets',
    price: 129.99,
    category: 'Accessories',
    imageUrl: 'https://via.placeholder.com/300x300?text=Backpack',
    inStock: true,
  },
  {
    title: 'Coffee Maker',
    description: 'Programmable coffee maker with thermal carafe and auto-brew feature',
    price: 79.99,
    category: 'Home & Kitchen',
    imageUrl: 'https://via.placeholder.com/300x300?text=Coffee+Maker',
    inStock: true,
  },
  {
    title: 'Yoga Mat',
    description: 'Non-slip yoga mat with carrying strap, perfect for all fitness levels',
    price: 34.99,
    category: 'Sports',
    imageUrl: 'https://via.placeholder.com/300x300?text=Yoga+Mat',
    inStock: true,
  },
  {
    title: 'Bluetooth Speaker',
    description: 'Portable waterproof speaker with 12-hour playtime',
    price: 59.99,
    category: 'Electronics',
    imageUrl: 'https://via.placeholder.com/300x300?text=Speaker',
    inStock: true,
  },
  {
    title: 'Sunglasses',
    description: 'UV protection polarized sunglasses with metal frame',
    price: 49.99,
    category: 'Accessories',
    imageUrl: 'https://via.placeholder.com/300x300?text=Sunglasses',
    inStock: false,
  },
];

/**
 * Seed products into Firestore
 * Run this once to populate your products collection
 */
export async function seedProducts() {
  console.log('Starting to seed products...');
  
  for (const product of sampleProducts) {
    try {
      const docRef = await createProduct(product);
      console.log(`✓ Created product: ${product.title} (ID: ${docRef.id})`);
    } catch (error) {
      console.error(`✗ Failed to create ${product.title}:`, error);
    }
  }
  
  console.log('Seeding complete!');
}

// Uncomment to run this script directly:
// seedProducts().catch(console.error);
