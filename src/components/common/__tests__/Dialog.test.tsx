import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Dialog } from '../Dialog';

describe('Dialog', () => {
  it('renders when open', () => {
    render(
      <Dialog open onClose={() => {}}>
        Dialog content
      </Dialog>
    );
    
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Dialog content')).toBeInTheDocument();
  });

  it('does not render when closed', () => {
    render(
      <Dialog open={false} onClose={() => {}}>
        Dialog content
      </Dialog>
    );
    
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText('Dialog content')).not.toBeInTheDocument();
  });

  it('renders with title and subtitle', () => {
    render(
      <Dialog open onClose={() => {}} title="Dialog Title" subtitle="Dialog Subtitle">
        Dialog content
      </Dialog>
    );
    
    expect(screen.getByText('Dialog Title')).toBeInTheDocument();
    expect(screen.getByText('Dialog Subtitle')).toBeInTheDocument();
    expect(screen.getByText('Dialog content')).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    const handleClose = jest.fn();
    render(
      <Dialog open onClose={handleClose}>
        Dialog content
      </Dialog>
    );
    
    const closeButton = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeButton);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('renders with actions', () => {
    const handleAction = jest.fn();
    render(
      <Dialog
        open
        onClose={() => {}}
        actions={
          <button onClick={handleAction} data-testid="dialog-action">
            Action
          </button>
        }
      >
        Dialog content
      </Dialog>
    );
    
    const actionButton = screen.getByTestId('dialog-action');
    expect(actionButton).toBeInTheDocument();
    
    fireEvent.click(actionButton);
    expect(handleAction).toHaveBeenCalledTimes(1);
  });

  it('renders with custom max width', () => {
    render(
      <Dialog open onClose={() => {}} maxWidth="sm">
        Dialog content
      </Dialog>
    );
    
    expect(screen.getByRole('dialog')).toHaveClass('MuiDialog-paperWidthSm');
  });

  it('renders with full width', () => {
    render(
      <Dialog open onClose={() => {}} fullWidth>
        Dialog content
      </Dialog>
    );
    
    expect(screen.getByRole('dialog')).toHaveClass('MuiDialog-paperFullWidth');
  });

  it('renders with full screen', () => {
    render(
      <Dialog open onClose={() => {}} fullScreen>
        Dialog content
      </Dialog>
    );
    
    expect(screen.getByRole('dialog')).toHaveClass('MuiDialog-paperFullScreen');
  });

  it('applies custom className', () => {
    render(
      <Dialog open onClose={() => {}} className="custom-class">
        Dialog content
      </Dialog>
    );
    
    expect(screen.getByRole('dialog')).toHaveClass('custom-class');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <Dialog open onClose={() => {}} ref={ref}>
        Dialog content
      </Dialog>
    );
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });
}); 