import React from 'react';
import { Outlet, Link } from 'react-router-dom';

export const Layout: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <span className="text-xl font-bold">Analysis Tool</span>
              </div>
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                <Link
                  to="/analysis/belief-system"
                  className="inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                >
                  Belief System
                </Link>
                <Link
                  to="/analysis/cognitive"
                  className="inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                >
                  Cognitive Analysis
                </Link>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}; 