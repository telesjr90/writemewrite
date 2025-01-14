import React from 'react';
import { useTheme } from '../../styles/theme';

interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full' | 'none';
  padding?: boolean;
  center?: boolean;
}

export const Container: React.FC<ContainerProps> = ({
  children,
  maxWidth = 'lg',
  padding = true,
  center = true,
  className = '',
  ...props
}) => {
  const { theme } = useTheme();

  const maxWidthClasses = {
    sm: theme.breakpoints.sm,
    md: theme.breakpoints.md,
    lg: theme.breakpoints.lg,
    xl: theme.breakpoints.xl,
    '2xl': theme.breakpoints['2xl'],
    full: '100%',
    none: 'none',
  };

  const containerStyle = {
    maxWidth: maxWidthClasses[maxWidth],
    padding: padding ? theme.spacing.md : 0,
    margin: center ? '0 auto' : undefined,
    width: '100%',
  };

  return (
    <div
      className={`container ${className}`}
      style={containerStyle}
      {...props}
    >
      {children}
    </div>
  );
}; 