import React from 'react';
import {
  Card as MuiCard,
  CardProps as MuiCardProps,
  CardContent,
  CardHeader,
  CardActions,
  styled,
  Typography,
  IconButton,
} from '@mui/material';
import { useMonitoring } from '../../providers/MonitoringProvider';

export interface CardProps extends Omit<MuiCardProps, 'variant'> {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  headerAction?: React.ReactNode;
  actions?: React.ReactNode;
  variant?: 'default' | 'outlined' | 'elevated';
  contentPadding?: number | string;
  trackingId?: string;
}

const StyledCard = styled(MuiCard, {
  shouldForwardProp: (prop) => !['contentPadding'].includes(prop as string),
})<{ contentPadding?: number | string }>(({ theme, contentPadding }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  '& .MuiCardContent-root': {
    padding: contentPadding ?? theme.spacing(2),
    flexGrow: 1,
  },
  '& .MuiCardHeader-root': {
    padding: theme.spacing(2),
  },
  '& .MuiCardActions-root': {
    padding: theme.spacing(1, 2),
    justifyContent: 'flex-end',
  },
  '&.elevated': {
    boxShadow: theme.shadows[3],
  },
}));

export const Card: React.FC<CardProps> = ({
  children,
  title,
  subtitle,
  headerAction,
  actions,
  variant = 'default',
  contentPadding,
  trackingId,
  onClick,
  ...props
}) => {
  const { trackEvent } = useMonitoring();

  const handleClick = React.useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (trackingId) {
        trackEvent('card_click', { cardId: trackingId });
      }
      onClick?.(event);
    },
    [onClick, trackEvent, trackingId]
  );

  return (
    <StyledCard
      variant={variant === 'default' ? 'outlined' : variant}
      className={variant}
      contentPadding={contentPadding}
      onClick={handleClick}
      {...props}
    >
      {(title || subtitle || headerAction) && (
        <CardHeader
          title={
            title && (
              <Typography variant="h6" component="div">
                {title}
              </Typography>
            )
          }
          subheader={subtitle}
          action={headerAction}
        />
      )}
      <CardContent>{children}</CardContent>
      {actions && <CardActions>{actions}</CardActions>}
    </StyledCard>
  );
}; 