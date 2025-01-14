import React from 'react';
import classNames from 'classnames';

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  hint?: string;
  size?: 'sm' | 'md' | 'lg';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({
  className,
  label,
  error,
  hint,
  size = 'md',
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled = false,
  ...props
}, ref) => {
  const baseInputClasses = 'block rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500';
  
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-4 py-3 text-lg',
  };

  const inputClasses = classNames(
    baseInputClasses,
    sizeClasses[size],
    {
      'w-full': fullWidth,
      'pl-10': leftIcon,
      'pr-10': rightIcon,
      'border-red-300 text-red-900 placeholder-red-300 focus:border-red-500 focus:ring-red-500': error,
      'bg-gray-50 text-gray-500 cursor-not-allowed': disabled,
    },
    className
  );

  const containerClasses = classNames(
    'relative',
    {
      'w-full': fullWidth,
    }
  );

  const iconClasses = classNames(
    'absolute inset-y-0 flex items-center pointer-events-none',
    {
      'left-0 pl-3': leftIcon,
      'right-0 pr-3': rightIcon,
      'text-gray-400': !error,
      'text-red-400': error,
    }
  );

  return (
    <div className={containerClasses}>
      {label && (
        <label
          htmlFor={props.id}
          className={classNames(
            'block text-sm font-medium text-gray-700 mb-1',
            {
              'text-red-600': error,
            }
          )}
        >
          {label}
        </label>
      )}
      
      <div className="relative">
        {leftIcon && (
          <div className={iconClasses}>
            {leftIcon}
          </div>
        )}
        
        <input
          ref={ref}
          className={inputClasses}
          disabled={disabled}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${props.id}-error` : hint ? `${props.id}-hint` : undefined}
          {...props}
        />
        
        {rightIcon && (
          <div className={iconClasses}>
            {rightIcon}
          </div>
        )}
      </div>

      {error && (
        <p
          className="mt-1 text-sm text-red-600"
          id={`${props.id}-error`}
          role="alert"
        >
          {error}
        </p>
      )}
      
      {!error && hint && (
        <p
          className="mt-1 text-sm text-gray-500"
          id={`${props.id}-hint`}
        >
          {hint}
        </p>
      )}
    </div>
  );
}); 