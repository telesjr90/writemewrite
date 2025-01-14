import { CircularProgress, Fade } from '@mui/material';
import React, { memo } from 'react';
import { useLoading } from '../../contexts/LoadingContext';

interface LoadingIndicatorProps {
  id: string;
  size?: number;
  overlay?: boolean;
  children?: React.ReactNode;
}

export const LoadingIndicator = memo<LoadingIndicatorProps>(
  ({ id, size = 24, overlay = false, children }) => {
    const { isLoading } = useLoading();
    const loading = isLoading(id);

    if (!overlay) {
      return (
        <Fade in={loading} unmountOnExit>
          <CircularProgress size={size} />
        </Fade>
      );
    }

    return (
      <div className="relative">
        {children}
        <Fade in={loading} unmountOnExit>
          <div className="absolute inset-0 flex items-center justify-center bg-black/20">
            <CircularProgress size={size} />
          </div>
        </Fade>
      </div>
    );
  }
);

LoadingIndicator.displayName = 'LoadingIndicator';
