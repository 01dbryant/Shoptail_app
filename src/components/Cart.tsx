import React, { useState } from 'react';
import { Product } from '../productService';
import { placeOrder } from '../orderService';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase';

interface CartItem extends Product {
  quantity: number;
}

// Global cart state
let globalCart: CartItem[] = [];
let cartListeners: Array<(cart: CartItem[]) => void> = [];

const notifyCartChange = () => {
  cartListeners.forEach(listener => listener([...globalCart]));
};

export const useCart = () => {
  const [cart, setCart] = useState<CartItem[]>(globalCart);

  React.useEffect(() => {
    cartListeners.push(setCart);
    return () => {
      cartListeners = cartListeners.filter(l => l !== setCart);
    };
  }, []);

  const addToCart = (product: Product) => {
    const existing = globalCart.find(item => item.id === product.id);
    if (existing) {
      globalCart = globalCart.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    } else {
      globalCart = [...globalCart, { ...product, quantity: 1 }];
    }
    notifyCartChange();
  };

  const removeFromCart = (productId: string) => {
    globalCart = globalCart.filter(item => item.id !== productId);
    notifyCartChange();
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity < 1) {
      removeFromCart(productId);
      return;
    }
    globalCart = globalCart.map(item =>
      item.id === productId ? { ...item, quantity } : item
    );
    notifyCartChange();
  };

  const clearCart = () => {
    globalCart = [];
    notifyCartChange();
  };

  const getCartCount = () => {
    return globalCart.reduce((sum, item) => sum + item.quantity, 0);
  };

  const getTotal = () => {
    return globalCart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  return { cart, addToCart, removeFromCart, updateQuantity, clearCart, getCartCount, getTotal };
};

export const Cart: React.FC = () => {
  const { cart, removeFromCart, updateQuantity, clearCart, getTotal } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleCheckout = async () => {
    if (!auth.currentUser) {
      navigate('/login');
      return;
    }

    if (cart.length === 0) {
      setError('Your cart is empty');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const items = cart.map(item => ({
        productId: item.id!,
        title: item.title,
        price: item.price,
        qty: item.quantity
      }));

      await placeOrder(items);
      clearCart();
      alert('Order placed successfully!');
      navigate('/orders');
    } catch (err: any) {
      setError(err.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h2>Shopping Cart</h2>
      
      {error && <div style={{ color: 'red', marginBottom: '10px' }}>{error}</div>}

      {cart.length === 0 ? (
        <p>Your cart is empty. <a href="/products">Browse products</a></p>
      ) : (
        <>
          <div>
            {cart.map(item => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', padding: '15px', borderBottom: '1px solid #ddd' }}>
                <img src={item.imageUrl} alt={item.title} style={{ width: '80px', height: '80px', objectFit: 'cover', marginRight: '15px' }} />
                <div style={{ flex: 1 }}>
                  <h4>{item.title}</h4>
                  <p>${item.price.toFixed(2)}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button onClick={() => updateQuantity(item.id!, item.quantity - 1)}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id!, item.quantity + 1)}>+</button>
                  <button onClick={() => removeFromCart(item.id!)} style={{ background: 'red', color: 'white', padding: '5px 10px' }}>
                    Remove
                  </button>
                </div>
                <div style={{ marginLeft: '20px', fontWeight: 'bold' }}>
                  ${(item.price * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '20px', textAlign: 'right' }}>
            <h3>Total: ${getTotal().toFixed(2)}</h3>
            <button
              onClick={handleCheckout}
              disabled={loading}
              style={{ padding: '15px 30px', fontSize: '16px', background: '#28a745', color: 'white', border: 'none', cursor: 'pointer' }}
            >
              {loading ? 'Placing Order...' : 'Checkout'}
            </button>
          </div>
        </>
      )}
    </div>
  );
};
