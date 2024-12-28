import { createContext, useContext, useState, useEffect } from 'react';
import { z } from 'zod';
import { jwtDecode } from 'jwt-decode';

interface AuthToken {
  sub: string;
  email: string;
  role: string;
  permissions: string[];
  exp: number;
}

interface AuthState {
  token: string | null;
  user: AuthToken | null;
  loading: boolean;
  error: Error | null;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    token: localStorage.getItem('auth_token'),
    user: null,
    loading: true,
    error: null
  });

  useEffect(() => {
    if (state.token) {
      try {
        const decoded = jwtDecode<AuthToken>(state.token);
        if (Date.now() >= decoded.exp * 1000) {
          handleLogout();
        } else {
          setState(prev => ({ ...prev, user: decoded }));
        }
      } catch (error) {
        handleLogout();
      }
    }
    setState(prev => ({ ...prev, loading: false }));
  }, [state.token]);

  const handleLogin = async (email: string, password: string) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (!response.ok) throw new Error('Login failed');

      const { token } = await response.json();
      localStorage.setItem('auth_token', token);
      setState(prev => ({ ...prev, token, error: null }));
    } catch (error) {
      setState(prev => ({ ...prev, error: error as Error }));
      throw error;
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    setState({ token: null, user: null, loading: false, error: null });
  };

  const handleRefreshToken = async () => {
    try {
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${state.token}`
        }
      });

      if (!response.ok) throw new Error('Token refresh failed');

      const { token } = await response.json();
      localStorage.setItem('auth_token', token);
      setState(prev => ({ ...prev, token, error: null }));
    } catch (error) {
      handleLogout();
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{
      ...state,
      login: handleLogin,
      logout: handleLogout,
      refreshToken: handleRefreshToken
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 