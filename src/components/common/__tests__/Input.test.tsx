import React from 'react';
import { render, screen, fireEvent } from '../../../test-utils/test-utils';
import { Input } from '../Input';

describe('Input', () => {
  it('renders with default props', () => {
    render(<Input />);
    const input = screen.getByRole('textbox');
    expect(input).toBeInTheDocument();
    expect(input).toHaveClass('px-4 py-2 text-base'); // default size
  });

  it('renders with label correctly', () => {
    render(<Input label="Username" id="username" />);
    const label = screen.getByText('Username');
    expect(label).toBeInTheDocument();
    expect(label).toHaveAttribute('for', 'username');
  });

  it('renders different sizes correctly', () => {
    const { rerender } = render(<Input size="sm" />);
    expect(screen.getByRole('textbox')).toHaveClass('px-3 py-1.5 text-sm');

    rerender(<Input size="md" />);
    expect(screen.getByRole('textbox')).toHaveClass('px-4 py-2 text-base');

    rerender(<Input size="lg" />);
    expect(screen.getByRole('textbox')).toHaveClass('px-4 py-3 text-lg');
  });

  it('handles error state correctly', () => {
    render(<Input error="This field is required" id="test" />);
    const input = screen.getByRole('textbox');
    const errorMessage = screen.getByText('This field is required');
    
    expect(input).toHaveClass('border-red-300');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(errorMessage).toBeInTheDocument();
    expect(errorMessage).toHaveAttribute('id', 'test-error');
  });

  it('handles hint text correctly', () => {
    render(<Input hint="Enter your username" id="test" />);
    const hintText = screen.getByText('Enter your username');
    
    expect(hintText).toBeInTheDocument();
    expect(hintText).toHaveAttribute('id', 'test-hint');
  });

  it('handles disabled state correctly', () => {
    render(<Input disabled />);
    const input = screen.getByRole('textbox');
    
    expect(input).toBeDisabled();
    expect(input).toHaveClass('bg-gray-50', 'text-gray-500', 'cursor-not-allowed');
  });

  it('handles left icon correctly', () => {
    const icon = <svg data-testid="left-icon" />;
    render(<Input leftIcon={icon} />);
    
    expect(screen.getByTestId('left-icon')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveClass('pl-10');
  });

  it('handles right icon correctly', () => {
    const icon = <svg data-testid="right-icon" />;
    render(<Input rightIcon={icon} />);
    
    expect(screen.getByTestId('right-icon')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveClass('pr-10');
  });

  it('handles full width correctly', () => {
    render(<Input fullWidth />);
    const container = screen.getByRole('textbox').parentElement?.parentElement;
    expect(container).toHaveClass('w-full');
  });

  it('handles value changes correctly', () => {
    const handleChange = jest.fn();
    render(<Input onChange={handleChange} />);
    const input = screen.getByRole('textbox');
    
    fireEvent.change(input, { target: { value: 'test' } });
    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue('test');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLInputElement>();
    render(<Input ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });

  it('applies additional className when provided', () => {
    render(<Input className="custom-class" />);
    expect(screen.getByRole('textbox')).toHaveClass('custom-class');
  });

  it('prioritizes error message over hint text', () => {
    render(<Input error="Error message" hint="Hint text" id="test" />);
    
    expect(screen.getByText('Error message')).toBeInTheDocument();
    expect(screen.queryByText('Hint text')).not.toBeInTheDocument();
  });

  it('handles aria-describedby correctly', () => {
    const { rerender } = render(<Input error="Error message" id="test" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-describedby', 'test-error');

    rerender(<Input hint="Hint text" id="test" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-describedby', 'test-hint');

    rerender(<Input id="test" />);
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-describedby');
  });
}); 