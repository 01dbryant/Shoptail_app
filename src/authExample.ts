// Example usage in your React/Vue/Svelte component
// This demonstrates how to use onAuthStateChanged for conditional rendering

import { subscribeToAuthChanges } from './authService';
import { logoutUser } from './authService';
import type { User } from 'firebase/auth';

// React Example
export function AuthButtons() {
  const [user, setUser] = React.useState<User | null>(null);

  React.useEffect(() => {
    // Subscribe to auth changes
    const unsubscribe = subscribeToAuthChanges((currentUser) => {
      setUser(currentUser);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <div>
      {user ? (
        <div>
          <span>Welcome, {user.displayName || user.email}!</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      ) : (
        <div>
          <a href="/login">Login</a>
          <a href="/register">Register</a>
        </div>
      )}
    </div>
  );
}

// Vanilla JavaScript Example
let currentUser: User | null = null;

subscribeToAuthChanges((user) => {
  currentUser = user;
  updateUI();
});

function updateUI() {
  const authContainer = document.getElementById('auth-buttons');
  if (!authContainer) return;

  if (currentUser) {
    authContainer.innerHTML = `
      <span>Welcome, ${currentUser.displayName || currentUser.email}!</span>
      <button id="logout-btn">Logout</button>
    `;
    document.getElementById('logout-btn')?.addEventListener('click', async () => {
      await logoutUser();
    });
  } else {
    authContainer.innerHTML = `
      <a href="/login">Login</a>
      <a href="/register">Register</a>
    `;
  }
}
