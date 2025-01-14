import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { WritingReminders } from './WritingReminders';

// Mock the TimePicker component
jest.mock('@mui/x-date-pickers/TimePicker', () => ({
  TimePicker: ({ value, onChange }: any) => (
    <input
      type="time"
      value={value.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })}
      onChange={e => {
        const [hours, minutes] = e.target.value.split(':');
        const newDate = new Date(value);
        newDate.setHours(parseInt(hours, 10));
        newDate.setMinutes(parseInt(minutes, 10));
        onChange(newDate);
      }}
    />
  ),
}));

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <LocalizationProvider dateAdapter={AdapterDateFns}>
    {children}
  </LocalizationProvider>
);

describe('WritingReminders', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2024, 0, 1));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders the component title', () => {
    render(<WritingReminders />, { wrapper: TestWrapper });
    expect(screen.getByText('Writing Reminders')).toBeInTheDocument();
  });

  it('displays initial reminders', () => {
    render(<WritingReminders />, { wrapper: TestWrapper });
    expect(
      screen.getByText('Time for your morning writing session!')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Evening writing session reminder')
    ).toBeInTheDocument();
  });

  it('allows adding new reminders', () => {
    render(<WritingReminders />, { wrapper: TestWrapper });
    const messageInput = screen.getByPlaceholderText('Reminder message');
    const daysSelect = screen.getAllByRole('combobox')[2]; // The third select is for new reminder
    const addButton = screen.getByText('Add Reminder');

    // Enter reminder details
    fireEvent.change(messageInput, {
      target: { value: 'New test reminder' },
    });
    fireEvent.mouseDown(daysSelect);
    const mondayOption = screen.getAllByRole('option')[1]; // Monday
    fireEvent.click(mondayOption);

    // Submit the form
    fireEvent.click(addButton);

    // Verify the new reminder is added
    expect(screen.getByText('New test reminder')).toBeInTheDocument();
  });

  it('prevents adding reminders without required fields', () => {
    render(<WritingReminders />, { wrapper: TestWrapper });
    const addButton = screen.getByText('Add Reminder');
    expect(addButton).toBeDisabled();
  });

  it('allows toggling reminders', () => {
    render(<WritingReminders />, { wrapper: TestWrapper });
    const firstReminderCheckbox = screen.getAllByRole('checkbox')[0];
    const firstReminderItem = firstReminderCheckbox.closest('li');

    // Initial state
    expect(firstReminderCheckbox).toBeChecked();
    expect(firstReminderItem).toHaveStyle({ opacity: 1 });

    // Toggle off
    fireEvent.click(firstReminderCheckbox);
    expect(firstReminderCheckbox).not.toBeChecked();
    expect(firstReminderItem).toHaveStyle({ opacity: 0.5 });

    // Toggle on
    fireEvent.click(firstReminderCheckbox);
    expect(firstReminderCheckbox).toBeChecked();
    expect(firstReminderItem).toHaveStyle({ opacity: 1 });
  });

  it('allows deleting reminders', () => {
    render(<WritingReminders />, { wrapper: TestWrapper });
    const deleteButtons = screen.getAllByLabelText('delete');
    const firstReminderText = screen.getByText(
      'Time for your morning writing session!'
    );

    fireEvent.click(deleteButtons[0]);
    expect(firstReminderText).not.toBeInTheDocument();
  });

  it('allows updating reminder time', () => {
    render(<WritingReminders />, { wrapper: TestWrapper });
    const timeInputs = screen.getAllByRole('textbox');

    fireEvent.change(timeInputs[0], { target: { value: '10:00' } });

    // Since we're using a mock TimePicker, we can verify the input value
    expect(timeInputs[0]).toHaveValue('10:00');
  });

  it('allows updating reminder days', () => {
    render(<WritingReminders />, { wrapper: TestWrapper });
    const daysSelects = screen.getAllByRole('combobox');

    // Open the first reminder's days select
    fireEvent.mouseDown(daysSelects[0]);

    // Select a new day
    const sundayOption = screen.getAllByRole('option')[0];
    fireEvent.click(sundayOption);

    // Close the select
    fireEvent.mouseDown(daysSelects[0]);

    // Verify the change (the day should be added to the existing days)
    expect(screen.getByText(/Sunday/)).toBeInTheDocument();
  });

  it('displays help text', () => {
    render(<WritingReminders />, { wrapper: TestWrapper });
    expect(
      screen.getByText(
        /Set up reminders to maintain a consistent writing schedule/
      )
    ).toBeInTheDocument();
  });

  it('clears form after adding a reminder', () => {
    render(<WritingReminders />, { wrapper: TestWrapper });
    const messageInput = screen.getByPlaceholderText('Reminder message');
    const daysSelect = screen.getAllByRole('combobox')[2];
    const addButton = screen.getByText('Add Reminder');

    // Add a reminder
    fireEvent.change(messageInput, {
      target: { value: 'Test reminder' },
    });
    fireEvent.mouseDown(daysSelect);
    const mondayOption = screen.getAllByRole('option')[1];
    fireEvent.click(mondayOption);
    fireEvent.click(addButton);

    // Verify form is cleared
    expect(messageInput).toHaveValue('');
    expect(daysSelect).toHaveTextContent('');
  });
});
