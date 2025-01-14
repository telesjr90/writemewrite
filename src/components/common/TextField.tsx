import React from 'react';
import {
  TextField as MuiTextField,
  TextFieldProps as MuiTextFieldProps,
  InputAdornment,
  FormHelperText
} from '@mui/material';
import { styled } from '@mui/material/styles';

export interface TextFieldProps extends Omit<MuiTextFieldProps, 'variant'> {
  variant?: 'outlined' | 'filled' | 'standard';
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  helperText?: React.ReactNode;
  error?: boolean;
  success?: boolean;
  fullWidth?: boolean;
  required?: boolean;
  disabled?: boolean;
}

const StyledTextField = styled(MuiTextField, {
  shouldForwardProp: prop => !['success'].includes(prop as string)
})<TextFieldProps>(({ theme, error, success }) => ({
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
  },
  '& .MuiInputBase-input': {
    '&::placeholder': {
      opacity: 0.7,
      color: theme.palette.text.secondary
    }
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

export const TextField: React.FC<TextFieldProps> = ({
  startIcon,
  endIcon,
  helperText,
  error,
  success,
  fullWidth = false,
  required = false,
  disabled = false,
  variant = 'outlined',
  ...props
}) => {
  const inputProps = {
    startAdornment: startIcon && (
      <InputAdornment position="start">{startIcon}</InputAdornment>
    ),
    endAdornment: endIcon && (
      <InputAdornment position="end">{endIcon}</InputAdornment>
    )
  };

  return (
    <div>
      <StyledTextField
        variant={variant}
        error={error}
        success={success}
        fullWidth={fullWidth}
        required={required}
        disabled={disabled}
        InputProps={inputProps}
        {...props}
      />
      {helperText && (
        <StyledHelperText error={error} success={success}>
          {helperText}
        </StyledHelperText>
      )}
    </div>
  );
};

export default TextField; 