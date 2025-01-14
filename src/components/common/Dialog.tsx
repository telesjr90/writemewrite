import React from 'react';
import { styled } from '@mui/material/styles';
import {
  Dialog as MuiDialog,
  DialogProps as MuiDialogProps,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  Slide,
} from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import CloseIcon from '@mui/icons-material/Close';

export interface DialogProps extends Omit<MuiDialogProps, 'title'> {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  onClose?: () => void;
  showCloseButton?: boolean;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  fullWidth?: boolean;
  noPadding?: boolean;
}

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement;
  },
  ref: React.Ref<unknown>
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const StyledDialog = styled(MuiDialog, {
  shouldForwardProp: (prop) =>
    !['noPadding'].includes(prop as string),
})<DialogProps>(({ theme, noPadding }) => ({
  '& .MuiDialog-paper': {
    borderRadius: theme.shape.borderRadius * 2,
    boxShadow: theme.shadows[5],
  },
  
  '& .MuiDialogTitle-root': {
    padding: theme.spacing(2, 3),
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  
  '& .MuiDialogContent-root': {
    padding: noPadding ? 0 : theme.spacing(2, 3),
    
    '&:first-child': {
      paddingTop: noPadding ? 0 : theme.spacing(2),
    },
  },
  
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1, 3),
  },
}));

const TitleWrapper = styled('div')({
  flex: 1,
});

export const Dialog: React.FC<DialogProps> = ({
  title,
  subtitle,
  actions,
  onClose,
  showCloseButton = true,
  maxWidth = 'sm',
  fullWidth = true,
  noPadding = false,
  children,
  ...props
}) => {
  return (
    <StyledDialog
      TransitionComponent={Transition}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
      noPadding={noPadding}
      onClose={onClose}
      {...props}
    >
      {(title || subtitle) && (
        <DialogTitle>
          <TitleWrapper>
            {title && (
              <Typography variant="h6" component="h2">
                {title}
              </Typography>
            )}
            {subtitle && (
              <Typography variant="subtitle2" color="textSecondary">
                {subtitle}
              </Typography>
            )}
          </TitleWrapper>
          {showCloseButton && onClose && (
            <IconButton
              aria-label="close"
              onClick={onClose}
              size="small"
              sx={{
                marginLeft: 2,
              }}
            >
              <CloseIcon />
            </IconButton>
          )}
        </DialogTitle>
      )}
      <DialogContent>{children}</DialogContent>
      {actions && <DialogActions>{actions}</DialogActions>}
    </StyledDialog>
  );
}; 