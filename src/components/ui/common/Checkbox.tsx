import React from 'react';
import styles from './Checkbox.module.scss';

export type CheckboxSize = 'sm' | 'md' | 'lg';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: CheckboxSize;
  label?: React.ReactNode;
  error?: string;
  helperText?: string;
  indeterminate?: boolean;
  fullWidth?: boolean;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(({
  size = 'md',
  label,
  error,
  helperText,
  indeterminate = false,
  fullWidth = false,
  className,
  id,
  disabled,
  required,
  checked,
  ...props
}, ref) => {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const uniqueId = id || `checkbox-${Math.random().toString(36).substr(2, 9)}`;

  React.useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  const mergedRefs = (node: HTMLInputElement) => {
    // Forward the ref
    if (typeof ref === 'function') {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
    inputRef.current = node;
  };

  const wrapperClasses = [
    styles.wrapper,
    styles[size],
    error && styles.error,
    fullWidth && styles.fullWidth,
    disabled && styles.disabled,
    className
  ].filter(Boolean).join(' ');

  const checkboxClasses = [
    styles.checkbox,
    indeterminate && styles.indeterminate,
    checked && styles.checked,
    error && styles.error
  ].filter(Boolean).join(' ');

  return (
    <div className={wrapperClasses}>
      <div className={styles.checkboxWrapper}>
        <input
          ref={mergedRefs}
          type="checkbox"
          id={uniqueId}
          disabled={disabled}
          required={required}
          checked={checked}
          className={checkboxClasses}
          aria-describedby={
            error || helperText
              ? `${uniqueId}-description`
              : undefined
          }
          {...props}
        />
        <span className={styles.checkmark} aria-hidden="true">
          {indeterminate ? (
            <span className={styles.indeterminateIcon}>―</span>
          ) : checked ? (
            <span className={styles.checkIcon}>✓</span>
          ) : null}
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

Checkbox.displayName = 'Checkbox';
