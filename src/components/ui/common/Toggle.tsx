import React from 'react';
import styles from './Toggle.module.scss';

export type ToggleSize = 'sm' | 'md' | 'lg';

export interface ToggleProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  size?: ToggleSize;
  label?: React.ReactNode;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
  icons?: {
    checked?: React.ReactNode;
    unchecked?: React.ReactNode;
  };
}

export const Toggle = React.forwardRef<HTMLInputElement, ToggleProps>(({
  size = 'md',
  label,
  error,
  helperText,
  fullWidth = false,
  className,
  id,
  disabled,
  required,
  checked,
  icons,
  ...props
}, ref) => {
  const uniqueId = id || `toggle-${Math.random().toString(36).substr(2, 9)}`;

  const wrapperClasses = [
    styles.wrapper,
    styles[size],
    error && styles.error,
    fullWidth && styles.fullWidth,
    disabled && styles.disabled,
    className
  ].filter(Boolean).join(' ');

  const toggleClasses = [
    styles.toggle,
    checked && styles.checked,
    error && styles.error
  ].filter(Boolean).join(' ');

  return (
    <div className={wrapperClasses}>
      <div className={styles.toggleWrapper}>
        <input
          ref={ref}
          type="checkbox"
          id={uniqueId}
          disabled={disabled}
          required={required}
          checked={checked}
          className={toggleClasses}
          role="switch"
          aria-checked={checked}
          aria-describedby={
            error || helperText
              ? `${uniqueId}-description`
              : undefined
          }
          {...props}
        />
        <span className={styles.track} aria-hidden="true">
          <span className={styles.thumb}>
            {checked && icons?.checked}
            {!checked && icons?.unchecked}
          </span>
        </span>
        {label && (
          <label htmlFor={uniqueId} className={styles.label}>
            {label}
            {required && <span className={styles.required}>*</span>}
          </label>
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

Toggle.displayName = 'Toggle';
