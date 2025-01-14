import React from 'react';
import {
  Modal as MuiModal,
  ModalProps as MuiModalProps,
  Paper,
  IconButton,
  Typography,
  Box,
  styled,
  useTheme,
  useMediaQuery,
  Fade,
  Backdrop,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useMonitoring } from '../../providers/MonitoringProvider';

export type ModalSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface ModalProps extends Omit<MuiModalProps, 'title'> {
  title?: React.ReactNode;
  size?: ModalSize;
  fullHeight?: boolean;
  showCloseButton?: boolean;
  contentPadding?: number | string;
  headerPadding?: number | string;
  footerPadding?: number | string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  trackingId?: string;
}

const modalSizes: Record<ModalSize, number> = {
  xs: 400,
  sm: 600,
  md: 800,
  lg: 1000,
  xl: 1200,
  full: 100,
};

const StyledModal = styled(MuiModal)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: theme.spacing(2),
}));

const ModalContainer = styled(Paper, {
  shouldForwardProp: (prop) =>
    !['contentPadding', 'headerPadding', 'footerPadding', 'fullHeight'].includes(
      prop as string
    ),
})<{
  contentPadding?: number | string;
  headerPadding?: number | string;
  footerPadding?: number | string;
  fullHeight?: boolean;
}>(({ theme, contentPadding, headerPadding, footerPadding, fullHeight }) => ({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  maxHeight: fullHeight ? '100%' : '90vh',
  outline: 'none',
  '& .modal-header': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: headerPadding ?? theme.spacing(2),
    borderBottom: `1px solid ${theme.palette.divider}`,
  },
  '& .modal-content': {
    flex: 1,
    padding: contentPadding ?? theme.spacing(3),
    overflowY: 'auto',
  },
  '& .modal-footer': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: theme.spacing(2),
    padding: footerPadding ?? theme.spacing(2),
    borderTop: `1px solid ${theme.palette.divider}`,
  },
  '& .modal-close': {
    position: 'absolute',
    top: theme.spacing(1),
    right: theme.spacing(1),
  },
}));

export const Modal: React.FC<ModalProps> = ({
  title,
  size = 'md',
  fullHeight = false,
  showCloseButton = true,
  contentPadding,
  headerPadding,
  footerPadding,
  header,
  footer,
  trackingId,
  children,
  ...props
}) => {
  const theme = useTheme();
  const { trackEvent } = useMonitoring();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  const handleClose = React.useCallback(
    (event: {}, reason: 'backdropClick' | 'escapeKeyDown' | 'closeButtonClick') => {
      props.onClose?.(event, reason);

      if (trackingId) {
        trackEvent('modal_close', {
          modalId: trackingId,
          reason,
        });
      }
    },
    [props.onClose, trackEvent, trackingId]
  );

  React.useEffect(() => {
    if (props.open && trackingId) {
      trackEvent('modal_open', {
        modalId: trackingId,
        size,
      });
    }
  }, [props.open, trackingId, trackEvent, size]);

  const modalWidth = React.useMemo(() => {
    if (fullScreen) return '100%';
    if (size === 'full') return `${modalSizes.full}%`;
    return modalSizes[size];
  }, [size, fullScreen]);

  const renderHeader = () => {
    if (header) return header;
    if (!title && !showCloseButton) return null;

    return (
      <div className="modal-header">
        {typeof title === 'string' ? (
          <Typography variant="h6" component="h2">
            {title}
          </Typography>
        ) : (
          title
        )}
        {showCloseButton && (
          <IconButton
            className="modal-close"
            size="small"
            onClick={(e) => handleClose(e, 'closeButtonClick')}
            aria-label="close modal"
          >
            <CloseIcon />
          </IconButton>
        )}
      </div>
    );
  };

  return (
    <StyledModal
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
      {...props}
      onClose={handleClose}
    >
      <Fade in={props.open}>
        <ModalContainer
          elevation={24}
          contentPadding={contentPadding}
          headerPadding={headerPadding}
          footerPadding={footerPadding}
          fullHeight={fullHeight}
          sx={{
            width: modalWidth,
            maxWidth: '100%',
          }}
        >
          {renderHeader()}
          <div className="modal-content">{children}</div>
          {footer && <div className="modal-footer">{footer}</div>}
        </ModalContainer>
      </Fade>
    </StyledModal>
  );
}; 