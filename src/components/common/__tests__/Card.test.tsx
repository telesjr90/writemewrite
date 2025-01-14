import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Card } from '../Card';

describe('Card', () => {
  it('renders with default props', () => {
    render(<Card>Card content</Card>);
    expect(screen.getByText('Card content')).toBeInTheDocument();
    expect(screen.getByText('Card content').closest('.MuiCard-root')).toBeInTheDocument();
  });

  it('renders with title and subtitle', () => {
    render(
      <Card title="Card Title" subtitle="Card Subtitle">
        Card content
      </Card>
    );
    
    expect(screen.getByText('Card Title')).toBeInTheDocument();
    expect(screen.getByText('Card Subtitle')).toBeInTheDocument();
    expect(screen.getByText('Card content')).toBeInTheDocument();
  });

  it('renders with header actions', () => {
    const handleAction = jest.fn();
    render(
      <Card
        title="Card Title"
        headerActions={
          <button onClick={handleAction} data-testid="header-action">
            Action
          </button>
        }
      >
        Card content
      </Card>
    );
    
    const actionButton = screen.getByTestId('header-action');
    expect(actionButton).toBeInTheDocument();
    
    fireEvent.click(actionButton);
    expect(handleAction).toHaveBeenCalledTimes(1);
  });

  it('renders with footer actions', () => {
    const handleAction = jest.fn();
    render(
      <Card
        actions={
          <button onClick={handleAction} data-testid="footer-action">
            Action
          </button>
        }
      >
        Card content
      </Card>
    );
    
    const actionButton = screen.getByTestId('footer-action');
    expect(actionButton).toBeInTheDocument();
    
    fireEvent.click(actionButton);
    expect(handleAction).toHaveBeenCalledTimes(1);
  });

  it('renders with different variants', () => {
    const { rerender } = render(<Card variant="elevation">Card content</Card>);
    expect(screen.getByText('Card content').closest('.MuiCard-root')).toHaveClass('MuiPaper-elevation1');

    rerender(<Card variant="outlined">Card content</Card>);
    expect(screen.getByText('Card content').closest('.MuiCard-root')).toHaveClass('MuiPaper-outlined');
  });

  it('applies custom padding', () => {
    render(<Card padding={2}>Card content</Card>);
    expect(screen.getByText('Card content').closest('.MuiCard-root')).toHaveStyle({ padding: '16px' });
  });

  it('applies hover effect when specified', () => {
    render(<Card hover>Card content</Card>);
    expect(screen.getByText('Card content').closest('.MuiCard-root')).toHaveClass('hover-effect');
  });

  it('applies custom className', () => {
    render(<Card className="custom-class">Card content</Card>);
    expect(screen.getByText('Card content').closest('.MuiCard-root')).toHaveClass('custom-class');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Card ref={ref}>Card content</Card>);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });
}); 