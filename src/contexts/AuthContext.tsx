import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types/collaboration';
import { monitoring } from '../services/monitoring';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: Error | null;
}

interface AuthContextValue extends AuthState {
  login: (credentials: { email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null
  });

  useEffect(() => {
    // Check for existing session
    const checkAuth = async () => {
      try {
        const session = localStorage.getItem('auth_session');
        if (session) {
          const user = JSON.parse(session);
          setState(prev => ({
            ...prev,
            user,
            isAuthenticated: true,
            isLoading: false
          }));
          monitoring.logEvent('auth_session_restored');
        } else {
          setState(prev => ({ ...prev, isLoading: false }));
        }
      } catch (error) {
        setState(prev => ({
          ...prev,
          error: error as Error,
          isLoading: false
        }));
        monitoring.logError('auth_session_restore_error', { error });
      }
    };

    checkAuth();
  }, []);

  const login = async (credentials: { email: string; password: string }) => {
    try {
      // Implement actual login logic here
      const user: User = {
        id: '1',
        name: 'Test User',
        status: 'online',
        lastActive: new Date()
      };

      setState({
        user,
        isAuthenticated: true,
        isLoading: false,
        error: null
      });

      localStorage.setItem('auth_session', JSON.stringify(user));
      monitoring.logEvent('user_logged_in');
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error as Error,
        isLoading: false
      }));
      monitoring.logError('login_error', { error });
      throw error;
    }
  };

  const logout = async () => {
    try {
      localStorage.removeItem('auth_session');
      setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      });
      monitoring.logEvent('user_logged_out');
    } catch (error) {
      monitoring.logError('logout_error', { error });
      throw error;
    }
  };

  const updateProfile = async (updates: Partial<User>) => {
    try {
      const updatedUser = { ...state.user, ...updates } as User;
      setState(prev => ({
        ...prev,
        user: updatedUser
      }));
      localStorage.setItem('auth_session', JSON.stringify(updatedUser));
      monitoring.logEvent('profile_updated');
    } catch (error) {
      monitoring.logError('profile_update_error', { error });
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        logout,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
} 