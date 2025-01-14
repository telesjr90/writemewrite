import { CircularProgress, Fade, Typography } from '@mui/material';
import { ReactNode } from 'react';

interface LoadingOverlayProps {
  isLoading: boolean;
  message?: string;
  children: ReactNode;
}

/**
 * LoadingOverlay component provides a loading indicator with optional message.
 * Renders children with a semi-transparent overlay when loading.
 *
 * @component
 * @example
 * ```tsx
 * <LoadingOverlay isLoading={true} message="Processing...">
 *   <Content />
 * </LoadingOverlay>
 * ```
 */
export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  isLoading,
  message = 'Loading...',
  children,
}) => {
  return (
    <div className="relative">
      {children}
      <Fade in={isLoading} unmountOnExit>
        <div
          className="absolute inset-0 flex items-center justify-center bg-black/20"
          role="progressbar"
          aria-busy={isLoading}
          aria-label={message}
        >
          <div className="flex flex-col items-center gap-2 p-4 rounded-lg bg-white/90">
            <CircularProgress size={32} />
            <Typography variant="body2" className="text-gray-700">
              {message}
            </Typography>
          </div>
        </div>
      </Fade>
    </div>
  );
};
