import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { MaterialIcon } from './MaterialIcon';

export const ThemeToggle: React.FC = () => {
  const { theme, setTheme } = useTheme();

  const handleThemeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setTheme(event.target.value as 'light' | 'dark' | 'high-contrast');
  };

  return (
    <div className="theme-toggle">
      <MaterialIcon>
        {theme === 'dark' ? 'dark_mode' : 'light_mode'}
      </MaterialIcon>
      <select
        value={theme}
        onChange={handleThemeChange}
        className="theme-select"
        aria-label="Select theme"
      >
        <option value="light">Light</option>
        <option value="dark">Dark</option>
        <option value="high-contrast">High Contrast</option>
      </select>
    </div>
  );
};
