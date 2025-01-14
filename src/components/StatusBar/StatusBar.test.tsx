import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import StatusBar from './StatusBar';

const mockWordCounter = {
  count: 1234,
};

const mockSaveIndicator = {
  isSaved: true,
};

const mockProgressBar = {
  progress: 75,
};

const mockNotificationSystem = {
  messages: ['Message 1', 'Message 2'],
};

describe('StatusBar Component', () => {
  test('renders word count', () => {
    render(
      <StatusBar
        wordCounter={mockWordCounter}
        saveIndicator={mockSaveIndicator}
        progressBar={mockProgressBar}
        notificationSystem={mockNotificationSystem}
      />
    );
    expect(screen.getByText('Word Count: 1234')).toBeInTheDocument();
  });

  test('renders save status', () => {
    render(
      <StatusBar
        wordCounter={mockWordCounter}
        saveIndicator={mockSaveIndicator}
        progressBar={mockProgressBar}
        notificationSystem={mockNotificationSystem}
      />
    );
    expect(screen.getByText('All changes saved')).toBeInTheDocument();
  });

  test('renders progress bar', () => {
    render(
      <StatusBar
        wordCounter={mockWordCounter}
        saveIndicator={mockSaveIndicator}
        progressBar={mockProgressBar}
        notificationSystem={mockNotificationSystem}
      />
    );
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '75');
  });

  test('renders notifications', () => {
    render(
      <StatusBar
        wordCounter={mockWordCounter}
        saveIndicator={mockSaveIndicator}
        progressBar={mockProgressBar}
        notificationSystem={mockNotificationSystem}
      />
    );
    expect(screen.getByText('Notifications')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });
});
