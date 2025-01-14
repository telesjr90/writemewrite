import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  className?: string;
}

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  className?: string;
}

interface ProgressBarProps {
  progress: number;
  className?: string;
}

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
  options: SelectOption[];
  value: string;
  onChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  className?: string;
}

interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

export const Button: React.FC<ButtonProps> = ({
  children,
  className = '',
  variant = 'primary',
  disabled = false,
  ...props
}) => (
  <button
    className={`
      px-4 py-2 rounded-md font-medium transition-colors
      ${variant === 'primary'
        ? 'bg-blue-500 text-white hover:bg-blue-600'
        : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}
      ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      ${className}
    `}
    disabled={disabled}
    {...props}
  >
    {children}
  </button>
);

export const TextArea: React.FC<TextAreaProps> = ({
  className = '',
  ...props
}) => (
  <textarea
    className={`
      w-full p-3 border rounded-md
      focus:ring-2 focus:ring-blue-500 focus:border-transparent
      ${className}
    `}
    {...props}
  />
);

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  className = ''
}) => (
  <div className={`h-2 bg-gray-200 rounded-full ${className}`}>
    <div
      className="h-full bg-blue-500 rounded-full transition-all duration-300"
      style={{ width: `${progress}%` }}
    />
  </div>
);

export const Select: React.FC<SelectProps> = ({
  options,
  value,
  onChange,
  className = '',
  ...props
}) => (
  <select
    value={value}
    onChange={onChange}
    className={`
      p-2 border rounded-md
      focus:ring-2 focus:ring-blue-500 focus:border-transparent
      ${className}
    `}
    {...props}
  >
    {options.map(option => (
      <option key={option.value} value={option.value}>
        {option.label}
      </option>
    ))}
  </select>
);

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  position = 'top'
}) => (
  <div className="relative group">
    {children}
    <div
      className={`
        absolute ${getTooltipPosition(position)}
        hidden group-hover:block
        px-2 py-1 text-sm text-white bg-gray-800 rounded
        whitespace-nowrap
      `}
    >
      {content}
    </div>
  </div>
);

const getTooltipPosition = (position: 'top' | 'bottom' | 'left' | 'right'): string => {
  switch (position) {
    case 'top': return 'bottom-full left-1/2 -translate-x-1/2 mb-2';
    case 'bottom': return 'top-full left-1/2 -translate-x-1/2 mt-2';
    case 'left': return 'right-full top-1/2 -translate-y-1/2 mr-2';
    case 'right': return 'left-full top-1/2 -translate-y-1/2 ml-2';
  }
}; 