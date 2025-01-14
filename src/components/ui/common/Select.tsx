import React, { useCallback, useEffect, useRef, useState } from 'react';
import styles from './Select.module.scss';

export type SelectSize = 'sm' | 'md' | 'lg';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  size?: SelectSize;
  placeholder?: string;
  error?: string;
  label?: string;
  helperText?: string;
  disabled?: boolean;
  required?: boolean;
  fullWidth?: boolean;
  className?: string;
  id?: string;
}

export const Select = React.forwardRef<HTMLDivElement, SelectProps>(({
  options,
  value,
  onChange,
  size = 'md',
  placeholder = 'Select an option',
  error,
  label,
  helperText,
  disabled = false,
  required = false,
  fullWidth = false,
  className,
  id,
}, ref) => {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxRef = useRef<HTMLUListElement>(null);
  const uniqueId = id || `select-${Math.random().toString(36).substr(2, 9)}`;

  const selectedOption = options.find(option => option.value === value);

  const handleOptionClick = (option: SelectOption) => {
    if (option.disabled) return;
    onChange?.(option.value);
    setIsOpen(false);
  };

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!isOpen) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setHighlightedIndex(prev =>
          prev < options.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        event.preventDefault();
        setHighlightedIndex(prev =>
          prev > 0 ? prev - 1 : prev
        );
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (highlightedIndex >= 0) {
          const option = options[highlightedIndex];
          if (!option.disabled) {
            handleOptionClick(option);
          }
        }
        break;
      case 'Escape':
        event.preventDefault();
        setIsOpen(false);
        break;
    }
  }, [isOpen, options, highlightedIndex]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, handleKeyDown]);

  useEffect(() => {
    if (isOpen && listboxRef.current && highlightedIndex >= 0) {
      const highlightedOption = listboxRef.current.children[highlightedIndex] as HTMLElement;
      highlightedOption?.scrollIntoView({ block: 'nearest' });
    }
  }, [isOpen, highlightedIndex]);

  const wrapperClasses = [
    styles.wrapper,
    fullWidth && styles.fullWidth,
    disabled && styles.disabled,
    className
  ].filter(Boolean).join(' ');

  const triggerClasses = [
    styles.trigger,
    styles[size],
    error && styles.error,
    isOpen && styles.open
  ].filter(Boolean).join(' ');

  return (
    <div
      ref={ref}
      className={wrapperClasses}
    >
      {label && (
        <label htmlFor={uniqueId} className={styles.label}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}
      <div
        ref={containerRef}
        className={styles.container}
      >
        <button
          id={uniqueId}
          type="button"
          className={triggerClasses}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-labelledby={label ? uniqueId : undefined}
          aria-invalid={!!error}
          aria-disabled={disabled}
          disabled={disabled}
        >
          <span className={styles.value}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <span className={styles.arrow} aria-hidden="true">
            ▼
          </span>
        </button>

        {isOpen && (
          <ul
            ref={listboxRef}
            className={styles.options}
            role="listbox"
            aria-activedescendant={
              highlightedIndex >= 0 ? `${uniqueId}-option-${highlightedIndex}` : undefined
            }
            tabIndex={-1}
          >
            {options.map((option, index) => (
              <li
                key={option.value}
                id={`${uniqueId}-option-${index}`}
                className={`
                  ${styles.option}
                  ${option.value === value ? styles.selected : ''}
                  ${index === highlightedIndex ? styles.highlighted : ''}
                  ${option.disabled ? styles.disabled : ''}
                `}
                role="option"
                aria-selected={option.value === value}
                aria-disabled={option.disabled}
                onClick={() => handleOptionClick(option)}
                onMouseEnter={() => setHighlightedIndex(index)}
              >
                {option.label}
              </li>
            ))}
          </ul>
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

Select.displayName = 'Select';
