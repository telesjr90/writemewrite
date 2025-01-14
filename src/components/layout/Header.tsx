import * as React from 'react';
import { useTheme } from '../../context/ThemeContext';

interface HeaderProps {
  projectTitle: string;
  isSaving: boolean;
}

export const Header: React.FC<HeaderProps> = ({ projectTitle, isSaving }) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="top-header">
      <div className="project-title">Project: {projectTitle}</div>
      <div className="header-controls">
        <span>{isSaving ? 'Auto-saving...' : 'Auto-saved'} ✓</span>
        <button onClick={toggleTheme}>
          Theme: {theme === 'dark' ? '🌙' : '☀️'}
        </button>
      </div>
    </header>
  );
};
