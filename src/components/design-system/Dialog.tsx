import React from 'react';
import {
  Dialog as MuiDialog,
  DialogProps as MuiDialogProps,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  styled,
  Slide,
} from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import CloseIcon from '@mui/icons-material/Close';
import { useMonitoring } from '../../providers/MonitoringProvider';

export interface DialogProps extends Omit<MuiDialogProps, 'title'> {
  title?: React.ReactNode;
  actions?: React.ReactNode;
  showCloseButton?: boolean;
  contentPadding?: number | string;
  fullScreenBreakpoint?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  trackingId?: string;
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
  shouldForwardProp: (prop) => !['contentPadding'].includes(prop as string),
})<{ contentPadding?: number | string }>(({ theme, contentPadding }) => ({
  '& .MuiDialog-paper': {
    margin: theme.spacing(2),
  },
  '& .MuiDialogTitle-root': {
    padding: theme.spacing(2),
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  '& .MuiDialogContent-root': {
    padding: contentPadding ?? theme.spacing(2),
    '&:first-child': {
      paddingTop: contentPadding ?? theme.spacing(2),
    },
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1, 2),
  },
}));

export const Dialog: React.FC<DialogProps> = ({
  children,
  title,
  actions,
  showCloseButton = true,
  contentPadding,
  fullScreenBreakpoint = 'xs',
  trackingId,
  onClose,
  ...props
}) => {
  const { trackEvent } = useMonitoring();

  const handleClose = React.useCallback(
    (event: {}, reason: 'backdropClick' | 'escapeKeyDown' | 'closeButtonClick') => {
      if (trackingId) {
        trackEvent('dialog_close', {
          dialogId: trackingId,
          reason,
        });
      }
      onClose?.(event, reason);
    },
    [onClose, trackEvent, trackingId]
  );

  React.useEffect(() => {
    if (props.open && trackingId) {
      trackEvent('dialog_open', { dialogId: trackingId });
    }
  }, [props.open, trackEvent, trackingId]);

  return (
    <StyledDialog
      TransitionComponent={Transition}
      contentPadding={contentPadding}
      fullScreen={props.fullScreen ?? { [fullScreenBreakpoint]: true }}
      onClose={handleClose}
      {...props}
    >
      {(title || showCloseButton) && (
        <DialogTitle>
          {typeof title === 'string' ? (
            <Typography variant="h6" component="div">
              {title}
            </Typography>
          ) : (
            title
          )}
          {showCloseButton && (
            <IconButton
              aria-label="close"
              onClick={(e) => handleClose(e, 'closeButtonClick')}
              sx={{
                position: 'absolute',
                right: 8,
                top: 8,
                color: (theme) => theme.palette.grey[500],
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