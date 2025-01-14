import React from 'react';
import styles from './Input.module.scss';

export type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: InputSize;
  error?: string;
  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;
  label?: string;
  helperText?: string;
  fullWidth?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({
  size = 'md',
  error,
  leftElement,
  rightElement,
  label,
  helperText,
  fullWidth = false,
  className,
  disabled,
  id,
  ...props
}, ref) => {
  const uniqueId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

  const inputClasses = [
    styles.input,
    styles[size],
    error && styles.error,
    leftElement && styles.hasLeftElement,
    rightElement && styles.hasRightElement,
    fullWidth && styles.fullWidth,
    className
  ].filter(Boolean).join(' ');

  const wrapperClasses = [
    styles.wrapper,
    fullWidth && styles.fullWidth,
    disabled && styles.disabled
  ].filter(Boolean).join(' ');

  return (
    <div className={wrapperClasses}>
      {label && (
        <label htmlFor={uniqueId} className={styles.label}>
          {label}
        </label>
      )}
      <div className={styles.inputWrapper}>
        {leftElement && (
          <span className={styles.leftElement}>{leftElement}</span>
        )}
        <input
          ref={ref}
          id={uniqueId}
          className={inputClasses}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={
            error || helperText
              ? `${uniqueId}-description`
              : undefined
          }
          {...props}
        />
        {rightElement && (
          <span className={styles.rightElement}>{rightElement}</span>
        )}
      </div>
      {(error || helperText) && (
        <div
          id={`${uniqueId}-description`}
          className={`${styles.description} ${error ? styles.error : ''}`}
        >
          {error || helperText}
        </div>
      )}
    </div>
  );
});

Input.displayName = 'Input';
