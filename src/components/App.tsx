import React, { useState, useEffect } from 'react';
import { AuthScreen } from './AuthScreen';
import { Dashboard } from './Dashboard';
import { AdminPanel } from './AdminPanel';
import { baseUrl } from '../lib/base-url';

export interface User {
  id: number;
  username: string;
  isAdmin: boolean;
  subscriptionType: 'none' | 'basic' | 'premium';
  subscriptionExpiry: number | null;
}

export const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAdmin, setShowAdmin] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('ayo_token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${baseUrl}/api/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      } else {
        localStorage.removeItem('ayo_token');
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('ayo_token');
    }

    setLoading(false);
  };

  const handleLogin = (token: string, userData: User) => {
    localStorage.setItem('ayo_token', token);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('ayo_token');
    setUser(null);
    setShowAdmin(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-400"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  if (user.isAdmin && showAdmin) {
    return <AdminPanel user={user} onBack={() => setShowAdmin(false)} onLogout={handleLogout} />;
  }

  return (
    <Dashboard 
      user={user} 
      onLogout={handleLogout}
      onOpenAdmin={user.isAdmin ? () => setShowAdmin(true) : undefined}
    />
  );
};
