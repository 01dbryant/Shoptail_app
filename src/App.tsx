import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { auth } from './firebase';
import { subscribeToAuthChanges } from './authService';
import { logoutUser } from './authService';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { Profile } from './components/Profile';
import { Products } from './components/Products';
import { Cart, useCart } from './components/Cart';
import { Orders } from './components/Orders';
import { Product } from './productService';

function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { cart, addToCart, getCartCount } = useCart();

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleAddToCart = (product: Product) => {
    addToCart(product);
    alert('Product added to cart!');
  };

  if (loading) {
    return <div style={{ padding: '20px', textAlign: 'center' }}>Loading...</div>;
  }

  return (
    <BrowserRouter>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Navigation */}
        <nav style={{ 
          background: '#333', 
          color: 'white', 
          padding: '15px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <Link to="/" style={{ color: 'white', textDecoration: 'none', fontSize: '20px', fontWeight: 'bold' }}>
              Shoptail
            </Link>
            <Link to="/products" style={{ color: 'white', textDecoration: 'none' }}>
              Products
            </Link>
            {user && (
              <>
                <Link to="/cart" style={{ color: 'white', textDecoration: 'none' }}>
                  Cart {getCartCount() > 0 && `(${getCartCount()})`}
                </Link>
                <Link to="/orders" style={{ color: 'white', textDecoration: 'none' }}>
                  Orders
                </Link>
                <Link to="/profile" style={{ color: 'white', textDecoration: 'none' }}>
                  Profile
                </Link>
              </>
            )}
          </div>
          <div>
            {user ? (
              <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                <span>Welcome, {user.displayName || user.email}!</span>
                <button 
                  onClick={handleLogout}
                  style={{ padding: '8px 15px', background: '#dc3545', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px' }}
                >
                  Logout
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '10px' }}>
                <Link to="/login" style={{ color: 'white', textDecoration: 'none', padding: '8px 15px', background: '#007bff', borderRadius: '4px' }}>
                  Login
                </Link>
                <Link to="/register" style={{ color: 'white', textDecoration: 'none', padding: '8px 15px', background: '#28a745', borderRadius: '4px' }}>
                  Register
                </Link>
              </div>
            )}
          </div>
        </nav>

        {/* Main Content */}
        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<Navigate to="/products" />} />
            <Route path="/login" element={user ? <Navigate to="/products" /> : <Login />} />
            <Route path="/register" element={user ? <Navigate to="/products" /> : <Register />} />
            <Route path="/products" element={<Products onAddToCart={handleAddToCart} />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/orders" element={user ? <Orders /> : <Navigate to="/login" />} />
            <Route path="/profile" element={user ? <Profile /> : <Navigate to="/login" />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer style={{ background: '#f5f5f5', padding: '20px', textAlign: 'center', borderTop: '1px solid #ddd' }}>
          <p>&copy; 2025 Shoptail - E-Commerce App</p>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
