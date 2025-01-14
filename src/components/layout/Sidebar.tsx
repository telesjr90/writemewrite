import React from 'react';
import { Page } from '../../App';
import styles from './Sidebar.module.scss';

interface SidebarProps {
  activePage: Page;
  onPageChange: (page: Page) => void;
  projectSelected: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onPageChange,
  projectSelected
}) => {
  const navigationItems: { id: Page; label: string; icon: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'editor', label: 'Editor', icon: '✏️' },
    { id: 'analysis', label: 'Analysis', icon: '🔍' },
    { id: 'characters', label: 'Characters', icon: '👥' },
    { id: 'settings', label: 'Settings', icon: '⚙️' }
  ];

  return (
    <nav className={styles.sidebar} role="navigation" aria-label="Main navigation">
      <div className={styles.logo}>
        <span role="img" aria-label="Logo">📚</span>
        <span>Story Analyzer</span>
      </div>

      <ul className={styles.navigation}>
        {navigationItems.map(({ id, label, icon }) => (
          <li key={id}>
            <button
              className={`${styles.navItem} ${activePage === id ? styles.active : ''}`}
              onClick={() => onPageChange(id)}
              disabled={!projectSelected && id !== 'dashboard'}
              aria-current={activePage === id ? 'page' : undefined}
            >
              <span className={styles.icon} role="img" aria-hidden="true">
                {icon}
              </span>
              <span>{label}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className={styles.footer}>
        <button className={styles.helpButton}>
          <span role="img" aria-hidden="true">❓</span>
          <span>Help & Support</span>
        </button>
      </div>
    </nav>
  );
};

export default Sidebar;
