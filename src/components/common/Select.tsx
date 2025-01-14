import React from 'react';
import {
  Select as MuiSelect,
  SelectProps as MuiSelectProps,
  FormControl,
  InputLabel,
  MenuItem,
  FormHelperText
} from '@mui/material';
import { styled } from '@mui/material/styles';

export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<MuiSelectProps, 'variant'> {
  options: SelectOption[];
  label?: string;
  error?: boolean;
  success?: boolean;
  helperText?: string;
  fullWidth?: boolean;
  required?: boolean;
  variant?: 'outlined' | 'filled' | 'standard';
}

const StyledFormControl = styled(FormControl, {
  shouldForwardProp: prop => !['success'].includes(prop as string)
})<{ success?: boolean }>(({ theme, error, success }) => ({
  '& .MuiOutlinedInput-root': {
    transition: theme.transitions.create(['border-color', 'box-shadow']),
    '&.Mui-focused': {
      ...(success && {
        '& .MuiOutlinedInput-notchedOutline': {
          borderColor: theme.palette.success.main
        }
      })
    },
    ...(success && {
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: theme.palette.success.main
      },
      '&:hover .MuiOutlinedInput-notchedOutline': {
        borderColor: theme.palette.success.dark
      }
    })
  },
  '& .MuiInputLabel-root': {
    ...(success && {
      color: theme.palette.success.main,
      '&.Mui-focused': {
        color: theme.palette.success.main
      }
    })
  }
}));

const StyledHelperText = styled(FormHelperText, {
  shouldForwardProp: prop => !['success'].includes(prop as string)
})<{ success?: boolean }>(({ theme, success }) => ({
  marginLeft: theme.spacing(1),
  ...(success && {
    color: theme.palette.success.main
  })
}));

export const Select: React.FC<SelectProps> = ({
  options,
  label,
  error,
  success,
  helperText,
  fullWidth = false,
  required = false,
  variant = 'outlined',
  ...props
}) => {
  const labelId = `${label?.toLowerCase().replace(/\s+/g, '-')}-label`;

  return (
    <StyledFormControl
      variant={variant}
      error={error}
      success={success}
      fullWidth={fullWidth}
      required={required}
    >
      {label && <InputLabel id={labelId}>{label}</InputLabel>}
      <MuiSelect
        labelId={labelId}
        label={label}
        {...props}
      >
        {options.map(option => (
          <MenuItem
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </MenuItem>
        ))}
      </MuiSelect>
      {helperText && (
        <StyledHelperText error={error} success={success}>
          {helperText}
        </StyledHelperText>
      )}
    </StyledFormControl>
  );
}; 