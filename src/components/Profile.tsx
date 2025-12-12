import React, { useState, useEffect } from 'react';
import { auth } from '../firebase';
import { getUserProfile, updateUserProfile, deleteUserAccount } from '../authService';
import { useNavigate } from 'react-router-dom';

export const Profile: React.FC = () => {
  const [profile, setProfile] = useState<any>(null);
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [address, setAddress] = useState({ street: '', city: '', state: '', zip: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      if (!auth.currentUser) {
        navigate('/login');
        return;
      }
      const data = await getUserProfile(auth.currentUser.uid);
      setProfile(data);
      setDisplayName(data?.displayName || '');
      setAddress(data?.address || { street: '', city: '', state: '', zip: '' });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      if (!auth.currentUser) return;
      setLoading(true);
      await updateUserProfile(auth.currentUser.uid, { displayName, address });
      await loadProfile();
      setEditing(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete your account? This cannot be undone.')) return;
    
    try {
      if (!auth.currentUser) return;
      await deleteUserAccount(auth.currentUser.uid, auth.currentUser);
      navigate('/register');
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;

  return (
    <div style={{ maxWidth: '600px', margin: '50px auto', padding: '20px' }}>
      <h2>My Profile</h2>
      {error && <div style={{ color: 'red', marginBottom: '10px' }}>{error}</div>}
      
      {!editing ? (
        <div>
          <p><strong>Email:</strong> {profile?.email}</p>
          <p><strong>Display Name:</strong> {profile?.displayName || 'Not set'}</p>
          <p><strong>Address:</strong></p>
          <p>{address.street || 'Not set'}</p>
          <p>{address.city && address.state ? `${address.city}, ${address.state} ${address.zip}` : 'Not set'}</p>
          
          <button onClick={() => setEditing(true)} style={{ padding: '10px 20px', marginRight: '10px' }}>
            Edit Profile
          </button>
          <button onClick={handleDelete} style={{ padding: '10px 20px', background: 'red', color: 'white' }}>
            Delete Account
          </button>
        </div>
      ) : (
        <div>
          <div style={{ marginBottom: '15px' }}>
            <label>Display Name:</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              style={{ width: '100%', padding: '8px', marginTop: '5px' }}
            />
          </div>
          <div style={{ marginBottom: '15px' }}>
            <label>Street:</label>
            <input
              type="text"
              value={address.street}
              onChange={(e) => setAddress({ ...address, street: e.target.value })}
              style={{ width: '100%', padding: '8px', marginTop: '5px' }}
            />
          </div>
          <div style={{ marginBottom: '15px' }}>
            <label>City:</label>
            <input
              type="text"
              value={address.city}
              onChange={(e) => setAddress({ ...address, city: e.target.value })}
              style={{ width: '100%', padding: '8px', marginTop: '5px' }}
            />
          </div>
          <div style={{ marginBottom: '15px' }}>
            <label>State:</label>
            <input
              type="text"
              value={address.state}
              onChange={(e) => setAddress({ ...address, state: e.target.value })}
              style={{ width: '100%', padding: '8px', marginTop: '5px' }}
            />
          </div>
          <div style={{ marginBottom: '15px' }}>
            <label>Zip:</label>
            <input
              type="text"
              value={address.zip}
              onChange={(e) => setAddress({ ...address, zip: e.target.value })}
              style={{ width: '100%', padding: '8px', marginTop: '5px' }}
            />
          </div>
          
          <button onClick={handleUpdate} disabled={loading} style={{ padding: '10px 20px', marginRight: '10px' }}>
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
          <button onClick={() => setEditing(false)} style={{ padding: '10px 20px' }}>
            Cancel
          </button>
        </div>
      )}
    </div>
  );
};
