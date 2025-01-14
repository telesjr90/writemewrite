import clsx from 'clsx';
import React from 'react';
import styles from './IconButton.module.scss';

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  title?: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  title,
  variant = 'ghost',
  size = 'md',
  className,
  ...props
}) => {
  return (
    <button
      type="button"
      className={clsx(
        styles.button,
        styles[variant],
        styles[size],
        className
      )}
      title={title}
      {...props}
    >
      {icon}
    </button>
  );
};
