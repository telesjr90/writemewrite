import React from 'react';
import {
  Chip as MuiChip,
  ChipProps as MuiChipProps,
  styled,
  alpha,
  Tooltip,
  CircularProgress,
} from '@mui/material';
import { useMonitoring } from '../../providers/MonitoringProvider';

export type ChipStatus = 'default' | 'success' | 'warning' | 'error' | 'info';
export type ChipSize = 'small' | 'medium' | 'large';

export interface ChipProps extends Omit<MuiChipProps, 'size' | 'variant'> {
  status?: ChipStatus;
  size?: ChipSize;
  variant?: 'filled' | 'outlined' | 'soft';
  loading?: boolean;
  tooltip?: React.ReactNode;
  active?: boolean;
  trackingId?: string;
}

const getStatusColor = (status: ChipStatus, theme: any) => {
  switch (status) {
    case 'success':
      return theme.palette.success;
    case 'warning':
      return theme.palette.warning;
    case 'error':
      return theme.palette.error;
    case 'info':
      return theme.palette.info;
    default:
      return theme.palette.primary;
  }
};

const StyledChip = styled(MuiChip, {
  shouldForwardProp: (prop) =>
    !['status', 'active', 'loading'].includes(prop as string),
})<{
  status?: ChipStatus;
  active?: boolean;
  loading?: boolean;
  variant?: 'filled' | 'outlined' | 'soft';
}>(({ theme, status = 'default', active, loading, variant = 'filled' }) => {
  const statusColor = getStatusColor(status, theme);

  const baseStyles = {
    height: 'auto',
    transition: theme.transitions.create([
      'background-color',
      'box-shadow',
      'border-color',
    ]),
    '&:active': {
      boxShadow: 'none',
    },
    '& .MuiChip-label': {
      display: 'flex',
      alignItems: 'center',
      padding: theme.spacing(0.75, 1.5),
    },
    '& .MuiChip-icon': {
      marginLeft: theme.spacing(0.5),
    },
    '& .MuiChip-deleteIcon': {
      marginRight: theme.spacing(0.5),
      color: 'inherit',
      opacity: 0.7,
      '&:hover': {
        opacity: 1,
      },
    },
    ...(loading && {
      pointerEvents: 'none',
      '& .MuiChip-label': {
        paddingRight: theme.spacing(2.5),
      },
    }),
  };

  const sizeStyles = {
    '&.MuiChip-sizeLarge': {
      height: 40,
      fontSize: theme.typography.body1.fontSize,
      '& .MuiChip-label': {
        padding: theme.spacing(1, 2),
      },
    },
    '&.MuiChip-sizeSmall': {
      height: 24,
      fontSize: theme.typography.caption.fontSize,
      '& .MuiChip-label': {
        padding: theme.spacing(0.25, 1),
      },
    },
  };

  const variantStyles = {
    filled: {
      backgroundColor: active
        ? statusColor.main
        : alpha(statusColor.main, 0.1),
      color: active ? statusColor.contrastText : statusColor.main,
      '&:hover': {
        backgroundColor: active
          ? statusColor.dark
          : alpha(statusColor.main, 0.2),
      },
      '&:active': {
        backgroundColor: active
          ? statusColor.dark
          : alpha(statusColor.main, 0.3),
      },
    },
    outlined: {
      backgroundColor: 'transparent',
      border: `1px solid ${active ? statusColor.main : alpha(statusColor.main, 0.5)}`,
      color: statusColor.main,
      '&:hover': {
        backgroundColor: alpha(statusColor.main, 0.1),
      },
      '&:active': {
        backgroundColor: alpha(statusColor.main, 0.2),
      },
    },
    soft: {
      backgroundColor: alpha(statusColor.main, 0.1),
      color: statusColor.main,
      '&:hover': {
        backgroundColor: alpha(statusColor.main, 0.2),
      },
      '&:active': {
        backgroundColor: alpha(statusColor.main, 0.3),
      },
    },
  };

  return {
    ...baseStyles,
    ...sizeStyles,
    ...variantStyles[variant],
  };
});

const LoadingIndicator = styled(CircularProgress)(({ theme }) => ({
  position: 'absolute',
  right: theme.spacing(1),
  width: '16px !important',
  height: '16px !important',
}));

export const Chip: React.FC<ChipProps> = ({
  status = 'default',
  size = 'medium',
  variant = 'filled',
  loading = false,
  tooltip,
  active = false,
  trackingId,
  onClick,
  onDelete,
  ...props
}) => {
  const { trackEvent } = useMonitoring();

  const handleClick = React.useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (loading) return;

      if (trackingId) {
        trackEvent('chip_click', {
          chipId: trackingId,
          status,
          active,
        });
      }

      onClick?.(event);
    },
    [onClick, loading, trackingId, trackEvent, status, active]
  );

  const handleDelete = React.useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      if (loading) return;

      if (trackingId) {
        trackEvent('chip_delete', {
          chipId: trackingId,
          status,
          active,
        });
      }

      onDelete?.(event);
    },
    [onDelete, loading, trackingId, trackEvent, status, active]
  );

  const chip = (
    <StyledChip
      status={status}
      size={size}
      variant={variant}
      active={active}
      loading={loading}
      onClick={onClick ? handleClick : undefined}
      onDelete={onDelete ? handleDelete : undefined}
      {...props}
    >
      {props.children}
      {loading && <LoadingIndicator size="small" color="inherit" />}
    </StyledChip>
  );

  if (tooltip) {
    return (
      <Tooltip title={tooltip} arrow>
        {chip}
      </Tooltip>
    );
  }

  return chip;
}; 