import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Page } from '../../App';
import { useTheme } from '../../hooks/useTheme';
import { NewProjectModal, ProjectData } from '../modals/NewProjectModal';
import { AnalysisPanel } from '../panels/AnalysisPanel';
import styles from './AppLayout.module.scss';
import Sidebar from './Sidebar';

interface Project {
  id: string;
  title: string;
  lastModified: Date;
}

interface AppLayoutProps {
  activePage: Page;
  onPageChange: (page: Page) => void;
  projectTitle: string;
  onProjectChange: (title: string) => void;
  children: React.ReactNode;
  recentProjects?: Project[];
  onProjectSelect?: (projectId: string) => void;
  className?: string;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  activePage,
  onPageChange,
  projectTitle,
  onProjectChange,
  children,
  recentProjects = [],
  onProjectSelect,
  className = '',
}) => {
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);
  const [showAnalysisPanel, setShowAnalysisPanel] = useState(true);
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { theme, toggleTheme } = useTheme();

  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
      setIsProjectDropdownOpen(false);
    }
  }, []);

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [handleClickOutside]);

  const handleProjectSelect = useCallback((title: string) => {
    onProjectChange(title);
    setIsProjectDropdownOpen(false);
  }, [onProjectChange]);

  const handleNewProject = useCallback(() => {
    setShowNewProjectModal(true);
    setIsProjectDropdownOpen(false);
  }, []);

  const handleProjectCreated = useCallback((projectData: ProjectData) => {
    onProjectChange(projectData.title);
    setShowNewProjectModal(false);
  }, [onProjectChange]);

  const toggleAnalysisPanel = useCallback(() => {
    setShowAnalysisPanel(prev => !prev);
  }, []);

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      setIsProjectDropdownOpen(false);
    }
  }, []);

  return (
    <div
      className={`${styles.appLayout} ${className}`}
      data-theme={theme}
      role="application"
    >
      <div className={styles.mainContainer}>
        <Sidebar
          activePage={activePage}
          onPageChange={onPageChange}
          projectSelected={Boolean(projectTitle)}
        />

        <div className={styles.contentArea}>
          <header className={styles.header} role="banner">
            <div className={styles.projectSection}>
              <div
                className={styles.projectDropdown}
                ref={dropdownRef}
                onKeyDown={handleKeyDown}
              >
                <button
                  className={styles.projectSelect}
                  onClick={() => setIsProjectDropdownOpen(!isProjectDropdownOpen)}
                  aria-expanded={isProjectDropdownOpen}
                  aria-haspopup="true"
                  aria-controls="project-dropdown"
                >
                  <span>{projectTitle || 'Select Project'}</span>
                  <span className={styles.dropdownIcon} aria-hidden="true">
                    {isProjectDropdownOpen ? '▲' : '▼'}
                  </span>
                </button>
                {isProjectDropdownOpen && (
                  <div
                    id="project-dropdown"
                    className={styles.projectDropdownContent}
                    role="menu"
                  >
                    <button
                      className={styles.projectOption}
                      onClick={handleNewProject}
                      role="menuitem"
                    >
                      New Project
                    </button>
                    {recentProjects.map(project => (
                      <button
                        key={project.id}
                        className={styles.projectOption}
                        onClick={() => handleProjectSelect(project.title)}
                        role="menuitem"
                      >
                        {project.title}
                        <span className={styles.projectDate}>
                          {project.lastModified.toLocaleDateString()}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className={styles.headerActions}>
              <button
                className={styles.themeToggle}
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              >
                {theme === 'light' ? '🌙' : '☀️'}
              </button>
              <button
                className={styles.analysisToggle}
                onClick={toggleAnalysisPanel}
                aria-label={showAnalysisPanel ? 'Hide Analysis Panel' : 'Show Analysis Panel'}
                aria-expanded={showAnalysisPanel}
              >
                <span aria-hidden="true">{showAnalysisPanel ? '📊' : '📈'}</span>
              </button>
            </div>
          </header>

          <main className={styles.mainContent} role="main">
            {children}
          </main>
        </div>

        {showAnalysisPanel && (
          <aside className={styles.analysisPanel} role="complementary">
            <AnalysisPanel onClose={toggleAnalysisPanel} />
          </aside>
        )}
      </div>

      <NewProjectModal
        isOpen={showNewProjectModal}
        onClose={() => setShowNewProjectModal(false)}
        onSubmit={handleProjectCreated}
      />
    </div>
  );
};
