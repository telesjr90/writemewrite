import { Menu as MenuIcon } from '@mui/icons-material';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import TopBar from './TopBar';

const mockNavigation = {
  currentRoute: '/home',
  navigateTo: jest.fn(),
};

const mockActionButtons = [
  {
    icon: <MenuIcon />,
    onClick: jest.fn(),
    tooltip: 'Menu',
  },
];

const mockStatusIndicators = {
  isOnline: true,
  notifications: 3,
};

const mockMenuSystem = {
  items: [
    { label: 'Profile', action: jest.fn() },
    { label: 'Settings', action: jest.fn() },
  ],
};

describe('TopBar Component', () => {
  test('renders TopBar with title', () => {
    render(
      <TopBar
        navigation={mockNavigation}
        actionButtons={mockActionButtons}
        statusIndicators={mockStatusIndicators}
        menuSystem={mockMenuSystem}
      />
    );
    expect(screen.getByText('Writing Assistant')).toBeInTheDocument();
  });

  test('renders action buttons and handles click', () => {
    render(
      <TopBar
        navigation={mockNavigation}
        actionButtons={mockActionButtons}
        statusIndicators={mockStatusIndicators}
        menuSystem={mockMenuSystem}
      />
    );
    const button = screen.getByRole('button', { name: /menu/i });
    fireEvent.click(button);
    expect(mockActionButtons[0].onClick).toHaveBeenCalled();
  });

  test('displays notifications badge', () => {
    render(
      <TopBar
        navigation={mockNavigation}
        actionButtons={mockActionButtons}
        statusIndicators={mockStatusIndicators}
        menuSystem={mockMenuSystem}
      />
    );
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  test('opens and closes menu', () => {
    render(
      <TopBar
        navigation={mockNavigation}
        actionButtons={mockActionButtons}
        statusIndicators={mockStatusIndicators}
        menuSystem={mockMenuSystem}
      />
    );
    const menuButton = screen.getByRole('button', { name: /menu/i });
    fireEvent.click(menuButton);
    expect(screen.getByText('Profile')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Profile'));
    expect(mockMenuSystem.items[0].action).toHaveBeenCalled();
  });
});
