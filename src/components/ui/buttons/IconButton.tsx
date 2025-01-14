import React from 'react';
import { MaterialIcon } from '../MaterialIcon';

interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: string;
  variant?: 'default' | 'primary' | 'secondary';
  size?: 'small' | 'medium' | 'large';
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  variant = 'default',
  size = 'medium',
  className,
  ...props
}) => {
  return (
    <button
      className={`icon-button ${variant} ${size} ${className || ''}`}
      {...props}
    >
      <MaterialIcon>{icon}</MaterialIcon>
    </button>
  );
};
