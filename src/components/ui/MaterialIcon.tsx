import React from 'react';

export interface MaterialIconProps {
  name: string;
  className?: string;
  color?: string;
  size?: 'small' | 'medium' | 'large';
}

export const MaterialIcon: React.FC<MaterialIconProps> = ({
  name,
  className = '',
  color,
  size = 'medium',
}) => {
  const sizeMap = {
    small: '16px',
    medium: '20px',
    large: '24px',
  };

  return (
    <span
      className={`material-icons ${className}`}
      style={{
        fontSize: sizeMap[size],
        color,
        width: sizeMap[size],
        height: sizeMap[size],
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {name}
    </span>
  );
};
