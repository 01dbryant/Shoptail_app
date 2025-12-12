import React, { useState, useEffect } from 'react';
import { getUserOrders } from '../orderService';
import { auth } from '../firebase';
import { useNavigate } from 'react-router-dom';

interface Order {
  id: string;
  userId: string;
  items: Array<{ productId: string; title: string; price: number; qty: number }>;
  total: number;
  status: string;
  createdAt: any;
}

export const Orders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      if (!auth.currentUser) {
        navigate('/login');
        return;
      }
      const data = await getUserOrders(auth.currentUser.uid);
      // Sort by date (newest first)
      const sorted = data.sort((a: any, b: any) => {
        if (!a.createdAt || !b.createdAt) return 0;
        return b.createdAt.seconds - a.createdAt.seconds;
      });
      setOrders(sorted);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading orders...</div>;

  return (
    <div style={{ padding: '20px', maxWidth: '900px', margin: '0 auto' }}>
      <h2>Order History</h2>

      {orders.length === 0 ? (
        <p>You haven't placed any orders yet. <a href="/products">Start shopping</a></p>
      ) : (
        <div>
          {!selectedOrder ? (
            <div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f5f5f5', textAlign: 'left' }}>
                    <th style={{ padding: '12px', border: '1px solid #ddd' }}>Order ID</th>
                    <th style={{ padding: '12px', border: '1px solid #ddd' }}>Date</th>
                    <th style={{ padding: '12px', border: '1px solid #ddd' }}>Items</th>
                    <th style={{ padding: '12px', border: '1px solid #ddd' }}>Total</th>
                    <th style={{ padding: '12px', border: '1px solid #ddd' }}>Status</th>
                    <th style={{ padding: '12px', border: '1px solid #ddd' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td style={{ padding: '12px', border: '1px solid #ddd' }}>{order.id.substring(0, 8)}...</td>
                      <td style={{ padding: '12px', border: '1px solid #ddd' }}>{formatDate(order.createdAt)}</td>
                      <td style={{ padding: '12px', border: '1px solid #ddd' }}>{order.items.length} item(s)</td>
                      <td style={{ padding: '12px', border: '1px solid #ddd' }}>${order.total.toFixed(2)}</td>
                      <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                        <span style={{ 
                          padding: '4px 8px', 
                          borderRadius: '4px', 
                          background: order.status === 'placed' ? '#28a745' : '#ffc107',
                          color: 'white',
                          fontSize: '12px'
                        }}>
                          {order.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                        <button 
                          onClick={() => setSelectedOrder(order)}
                          style={{ padding: '6px 12px' }}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div>
              <button 
                onClick={() => setSelectedOrder(null)}
                style={{ padding: '10px 20px', marginBottom: '20px' }}
              >
                ← Back to Orders
              </button>

              <div style={{ border: '1px solid #ddd', padding: '20px', borderRadius: '8px' }}>
                <h3>Order Details</h3>
                <p><strong>Order ID:</strong> {selectedOrder.id}</p>
                <p><strong>Date:</strong> {formatDate(selectedOrder.createdAt)}</p>
                <p><strong>Status:</strong> {selectedOrder.status}</p>

                <h4 style={{ marginTop: '20px' }}>Items:</h4>
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
                  <thead>
                    <tr style={{ background: '#f5f5f5', textAlign: 'left' }}>
                      <th style={{ padding: '10px', border: '1px solid #ddd' }}>Product</th>
                      <th style={{ padding: '10px', border: '1px solid #ddd' }}>Price</th>
                      <th style={{ padding: '10px', border: '1px solid #ddd' }}>Quantity</th>
                      <th style={{ padding: '10px', border: '1px solid #ddd' }}>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.items.map((item, idx) => (
                      <tr key={idx}>
                        <td style={{ padding: '10px', border: '1px solid #ddd' }}>{item.title}</td>
                        <td style={{ padding: '10px', border: '1px solid #ddd' }}>${item.price.toFixed(2)}</td>
                        <td style={{ padding: '10px', border: '1px solid #ddd' }}>{item.qty}</td>
                        <td style={{ padding: '10px', border: '1px solid #ddd' }}>${(item.price * item.qty).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div style={{ marginTop: '20px', textAlign: 'right' }}>
                  <h3>Total: ${selectedOrder.total.toFixed(2)}</h3>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
