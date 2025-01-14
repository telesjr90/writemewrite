import React from 'react';

interface ErrorDisplayProps {
  error: Error;
}

export const ErrorDisplay = ({ error }: ErrorDisplayProps): JSX.Element => (
  <div className="bg-red-50 border border-red-200 rounded-lg p-4 m-4">
    <h3 className="text-red-800 font-medium mb-2">Error</h3>
    <p className="text-red-600">{error.message}</p>
  </div>
); 