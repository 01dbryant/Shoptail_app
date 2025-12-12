import React, { useState, useEffect } from 'react';
import { listProducts, createProduct, updateProduct, deleteProduct, Product } from '../productService';
import { auth } from '../firebase';

export const Products: React.FC<{ onAddToCart?: (product: Product) => void }> = ({ onAddToCart }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: 0,
    category: '',
    imageUrl: '',
    inStock: true
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await listProducts();
      setProducts(data);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct?.id) {
        await updateProduct(editingProduct.id, formData);
      } else {
        await createProduct(formData);
      }
      await loadProducts();
      resetForm();
    } catch (error) {
      console.error('Error saving product:', error);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      title: product.title,
      description: product.description,
      price: product.price,
      category: product.category,
      imageUrl: product.imageUrl,
      inStock: product.inStock
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await deleteProduct(id);
      await loadProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      price: 0,
      category: '',
      imageUrl: '',
      inStock: true
    });
    setEditingProduct(null);
    setShowForm(false);
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading products...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Products</h2>
        {auth.currentUser && (
          <button onClick={() => setShowForm(!showForm)} style={{ padding: '10px 20px' }}>
            {showForm ? 'Cancel' : 'Add Product'}
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ccc' }}>
          <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
          <div style={{ marginBottom: '10px' }}>
            <input
              type="text"
              placeholder="Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              style={{ width: '100%', padding: '8px' }}
            />
          </div>
          <div style={{ marginBottom: '10px' }}>
            <textarea
              placeholder="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              style={{ width: '100%', padding: '8px', minHeight: '80px' }}
            />
          </div>
          <div style={{ marginBottom: '10px' }}>
            <input
              type="number"
              placeholder="Price"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
              required
              step="0.01"
              style={{ width: '100%', padding: '8px' }}
            />
          </div>
          <div style={{ marginBottom: '10px' }}>
            <input
              type="text"
              placeholder="Category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              required
              style={{ width: '100%', padding: '8px' }}
            />
          </div>
          <div style={{ marginBottom: '10px' }}>
            <input
              type="url"
              placeholder="Image URL"
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              required
              style={{ width: '100%', padding: '8px' }}
            />
          </div>
          <div style={{ marginBottom: '10px' }}>
            <label>
              <input
                type="checkbox"
                checked={formData.inStock}
                onChange={(e) => setFormData({ ...formData, inStock: e.target.checked })}
              />
              {' '}In Stock
            </label>
          </div>
          <button type="submit" style={{ padding: '10px 20px', marginRight: '10px' }}>
            {editingProduct ? 'Update Product' : 'Create Product'}
          </button>
          <button type="button" onClick={resetForm} style={{ padding: '10px 20px' }}>
            Cancel
          </button>
        </form>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
        {products.map((product) => (
          <div key={product.id} style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px' }}>
            <img src={product.imageUrl} alt={product.title} style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '4px' }} />
            <h3 style={{ margin: '10px 0' }}>{product.title}</h3>
            <p style={{ fontSize: '14px', color: '#666' }}>{product.description}</p>
            <p style={{ fontSize: '20px', fontWeight: 'bold', margin: '10px 0' }}>${product.price.toFixed(2)}</p>
            <p style={{ fontSize: '12px', color: product.inStock ? 'green' : 'red' }}>
              {product.inStock ? 'In Stock' : 'Out of Stock'}
            </p>
            
            <div style={{ marginTop: '10px' }}>
              {onAddToCart && product.inStock && (
                <button onClick={() => onAddToCart(product)} style={{ padding: '8px 12px', marginRight: '5px', width: '100%', marginBottom: '5px' }}>
                  Add to Cart
                </button>
              )}
              {auth.currentUser && (
                <>
                  <button onClick={() => handleEdit(product)} style={{ padding: '8px 12px', marginRight: '5px' }}>
                    Edit
                  </button>
                  <button onClick={() => handleDelete(product.id!)} style={{ padding: '8px 12px', background: 'red', color: 'white' }}>
                    Delete
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
