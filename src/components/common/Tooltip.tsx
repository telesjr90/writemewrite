import React from 'react';
import { styled } from '@mui/material/styles';
import {
  Tooltip as MuiTooltip,
  TooltipProps as MuiTooltipProps,
  Fade,
  tooltipClasses,
} from '@mui/material';

export interface TooltipProps extends Omit<MuiTooltipProps, 'children'> {
  content: React.ReactNode;
  children: React.ReactElement;
  variant?: 'light' | 'dark';
  maxWidth?: number;
  interactive?: boolean;
  showArrow?: boolean;
}

const StyledTooltip = styled(({ className, ...props }: MuiTooltipProps) => (
  <MuiTooltip {...props} classes={{ popper: className }} />
))<{ variant?: 'light' | 'dark'; showArrow?: boolean }>(
  ({ theme, variant, showArrow }) => ({
    [`& .${tooltipClasses.tooltip}`]: {
      backgroundColor:
        variant === 'light' ? theme.palette.common.white : theme.palette.grey[900],
      color:
        variant === 'light'
          ? theme.palette.text.primary
          : theme.palette.common.white,
      boxShadow: theme.shadows[1],
      fontSize: 12,
      padding: theme.spacing(1, 1.5),
      borderRadius: theme.shape.borderRadius,
      maxWidth: 300,
    },
    
    [`& .${tooltipClasses.arrow}`]: {
      color:
        variant === 'light' ? theme.palette.common.white : theme.palette.grey[900],
      
      '&::before': {
        boxShadow: theme.shadows[1],
      },
    },
  })
);

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  variant = 'dark',
  maxWidth,
  interactive = false,
  showArrow = true,
  placement = 'top',
  ...props
}) => {
  return (
    <StyledTooltip
      title={content}
      variant={variant}
      arrow={showArrow}
      placement={placement}
      TransitionComponent={Fade}
      TransitionProps={{ timeout: 200 }}
      PopperProps={{
        sx: maxWidth ? { maxWidth } : undefined,
      }}
      interactive={interactive}
      {...props}
    >
      {children}
    </StyledTooltip>
  );
}; 