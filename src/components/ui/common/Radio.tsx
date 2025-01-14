import React from 'react';
import styles from './Radio.module.scss';

export type RadioSize = 'sm' | 'md' | 'lg';

export interface RadioOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
}

export interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'onChange'> {
  options: RadioOption[];
  value?: string;
  onChange?: (value: string, event: React.ChangeEvent<HTMLInputElement>) => void;
  size?: RadioSize;
  label?: React.ReactNode;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
  inline?: boolean;
}

export const Radio = React.forwardRef<HTMLDivElement, RadioProps>(({
  options,
  value,
  onChange,
  size = 'md',
  label,
  error,
  helperText,
  fullWidth = false,
  inline = false,
  className,
  id,
  name,
  disabled,
  required,
  ...props
}, ref) => {
  const groupId = id || `radio-group-${Math.random().toString(36).substr(2, 9)}`;
  const groupName = name || groupId;

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(event.target.value, event);
  };

  const wrapperClasses = [
    styles.wrapper,
    styles[size],
    error && styles.error,
    fullWidth && styles.fullWidth,
    disabled && styles.disabled,
    className
  ].filter(Boolean).join(' ');

  const optionsClasses = [
    styles.options,
    inline && styles.inline
  ].filter(Boolean).join(' ');

  return (
    <div
      ref={ref}
      className={wrapperClasses}
      role="radiogroup"
      aria-labelledby={label ? `${groupId}-label` : undefined}
      aria-describedby={
        error || helperText
          ? `${groupId}-description`
          : undefined
      }
    >
      {label && (
        <div id={`${groupId}-label`} className={styles.label}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </div>
      )}
      <div className={optionsClasses}>
        {options.map((option, index) => {
          const optionId = `${groupId}-${index}`;
          return (
            <div key={option.value} className={styles.radioWrapper}>
              <input
                type="radio"
                id={optionId}
                name={groupName}
                value={option.value}
                checked={value === option.value}
                disabled={disabled || option.disabled}
                onChange={handleChange}
                className={styles.radio}
                required={required}
                {...props}
              />
              <span className={styles.radiomark} aria-hidden="true" />
              <label htmlFor={optionId} className={styles.optionLabel}>
                {option.label}
              </label>
            </div>
          );
        })}
      </div>
      {(error || helperText) && (
        <div
          id={`${groupId}-description`}
          className={`${styles.description} ${error ? styles.error : ''}`}
        >
          {error || helperText}
        </div>
      )}
    </div>
  );
});

Radio.displayName = 'Radio';
