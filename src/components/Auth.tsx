import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import type { AuthState } from '../types/auth';

interface AuthProps {
  onLogin?: (auth: AuthState) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin = () => {} }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const authState: AuthState = {
        isAuthenticated: true,
        password
      };
      onLogin(authState);
      setError(null);
    } catch (err) {
      setError('Authentication failed');
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow-md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center justify-center mb-4">
          <Lock className="h-6 w-6 text-blue-500" />
          <h2 className="text-xl font-semibold ml-2">Authentication</h2>
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700">
            Password
          </label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>

        {error && (
          <div className="text-red-500 text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-500 hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Login
        </button>
      </form>
    </div>
  );
};