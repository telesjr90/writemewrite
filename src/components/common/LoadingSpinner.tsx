import React from 'react';
import { styled } from '@mui/material/styles';
import { CircularProgress, CircularProgressProps } from '@mui/material';

export interface LoadingSpinnerProps extends Omit<CircularProgressProps, 'size'> {
  size?: 'small' | 'medium' | 'large';
  color?: 'primary' | 'secondary' | 'inherit';
  thickness?: number;
}

const sizeMap: Record<LoadingSpinnerProps['size'] & string, number> = {
  small: 16,
  medium: 24,
  large: 32,
};

interface StyledSpinnerProps extends Omit<LoadingSpinnerProps, 'size'> {
  $size?: number;
}

const StyledSpinner = styled(CircularProgress, {
  shouldForwardProp: (prop) => !['$size'].includes(prop as string),
})<StyledSpinnerProps>(({ theme }) => ({
  animation: 'spin 0.75s linear infinite',
  '@keyframes spin': {
    '0%': {
      transform: 'rotate(0deg)',
    },
    '100%': {
      transform: 'rotate(360deg)',
    },
  },
}));

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'medium',
  color = 'primary',
  thickness = 4,
  ...props
}) => {
  return (
    <StyledSpinner
      $size={sizeMap[size]}
      size={sizeMap[size]}
      color={color}
      thickness={thickness}
      {...props}
    />
  );
}; 