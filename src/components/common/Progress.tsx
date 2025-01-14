import React from 'react';
import { motion } from 'framer-motion';
import { cva, type VariantProps } from 'class-variance-authority';

const progressVariants = cva(
  'relative w-full overflow-hidden rounded-full transition-all',
  {
    variants: {
      size: {
        sm: 'h-1',
        md: 'h-2',
        lg: 'h-3',
        xl: 'h-4',
      },
      variant: {
        default: 'bg-gray-100',
        primary: 'bg-blue-100',
        success: 'bg-green-100',
        warning: 'bg-yellow-100',
        error: 'bg-red-100',
      },
      animation: {
        default: '',
        pulse: 'animate-pulse',
        shimmer: 'before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-white/25 before:to-transparent before:animate-shimmer',
      },
    },
    defaultVariants: {
      size: 'md',
      variant: 'default',
      animation: 'default',
    },
  }
);

const indicatorVariants = cva(
  'h-full transition-all duration-300 ease-in-out rounded-full',
  {
    variants: {
      variant: {
        default: 'bg-gray-500',
        primary: 'bg-blue-500',
        success: 'bg-green-500',
        warning: 'bg-yellow-500',
        error: 'bg-red-500',
      },
      indeterminate: {
        true: 'animate-indeterminate',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      indeterminate: false,
    },
  }
);

export interface ProgressProps extends VariantProps<typeof progressVariants> {
  value?: number;
  max?: number;
  indeterminate?: boolean;
  showValue?: boolean;
  label?: string;
  className?: string;
  indicatorClassName?: string;
}

export const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({
    value = 0,
    max = 100,
    indeterminate = false,
    showValue = false,
    label,
    size,
    variant,
    animation,
    className,
    indicatorClassName,
    ...props
  }, ref) => {
    const percentage = Math.min(100, Math.max(0, (value / max) * 100));

    return (
      <div className="w-full" {...props}>
        {(label || showValue) && (
          <div className="flex justify-between items-center mb-1">
            {label && <span className="text-sm font-medium text-gray-700">{label}</span>}
            {showValue && (
              <span className="text-sm font-medium text-gray-500">
                {percentage.toFixed(1)}%
              </span>
            )}
          </div>
        )}
        <div
          ref={ref}
          className={progressVariants({ size, variant, animation, className })}
        >
          <motion.div
            className={indicatorVariants({
              variant,
              indeterminate,
              className: indicatorClassName,
            })}
            initial={{ width: 0 }}
            animate={{ width: indeterminate ? '100%' : `${percentage}%` }}
            transition={{
              duration: 0.3,
              ease: 'easeInOut',
            }}
          />
        </div>
      </div>
    );
  }
);

Progress.displayName = 'Progress';

export default Progress; 