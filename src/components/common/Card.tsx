import React from 'react';
import { styled } from '@mui/material/styles';
import {
  Card as MuiCard,
  CardProps as MuiCardProps,
  CardContent,
  CardHeader,
  CardActions,
  Typography,
  IconButton,
} from '@mui/material';

export interface CardProps extends Omit<MuiCardProps, 'variant'> {
  variant?: 'elevation' | 'outlined';
  title?: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  actions?: React.ReactNode;
  noPadding?: boolean;
  elevation?: number;
}

const StyledCard = styled(MuiCard, {
  shouldForwardProp: (prop) =>
    !['noPadding'].includes(prop as string),
})<CardProps>(({ theme, noPadding }) => ({
  borderRadius: theme.shape.borderRadius * 2,
  transition: 'all 0.2s ease-in-out',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: theme.shadows[4],
  },
  
  '& .MuiCardHeader-root': {
    padding: theme.spacing(2),
  },
  
  '& .MuiCardContent-root': {
    padding: noPadding ? 0 : theme.spacing(2),
    flexGrow: 1,
  },
  
  '& .MuiCardActions-root': {
    padding: theme.spacing(1, 2),
    justifyContent: 'flex-end',
  },
}));

const StyledCardHeader = styled(CardHeader)(({ theme }) => ({
  '& .MuiCardHeader-title': {
    fontSize: '1.125rem',
    fontWeight: 600,
  },
  '& .MuiCardHeader-subheader': {
    fontSize: '0.875rem',
  },
}));

export const Card: React.FC<CardProps> = ({
  variant = 'elevation',
  title,
  subtitle,
  headerAction,
  actions,
  noPadding = false,
  elevation = 1,
  children,
  ...props
}) => {
  return (
    <StyledCard
      variant={variant}
      elevation={variant === 'elevation' ? elevation : 0}
      noPadding={noPadding}
      {...props}
    >
      {(title || subtitle || headerAction) && (
        <StyledCardHeader
          title={title}
          subheader={subtitle}
          action={headerAction}
        />
      )}
      <CardContent>{children}</CardContent>
      {actions && <CardActions>{actions}</CardActions>}
    </StyledCard>
  );
};

export default Card; 