import clsx from 'clsx';
import React, { useCallback, useEffect, useState } from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import styles from './MainLayout.module.scss';

interface MainLayoutProps {
  leftPanelWidth?: number;
  rightPanelWidth?: number;
  leftPanel?: React.ReactNode;
  rightPanel?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  onLayoutChange?: (layout: { leftVisible: boolean; rightVisible: boolean }) => void;
}

/**
 * MainLayout component provides a responsive three-column layout with collapsible side panels.
 *
 * @component
 * @example
 * ```tsx
 * <MainLayout
 *   leftPanel={<Navigation />}
 *   rightPanel={<Details />}
 *   leftPanelWidth={280}
 *   rightPanelWidth={320}
 * >
 *   <MainContent />
 * </MainLayout>
 * ```
 */
export const MainLayout: React.FC<MainLayoutProps> = ({
  leftPanelWidth = 280,
  rightPanelWidth = 320,
  leftPanel,
  rightPanel,
  children,
  className,
  onLayoutChange
}) => {
  // Responsive breakpoints
  const isMobile = useMediaQuery('(max-width: 576px)');
  const isTablet = useMediaQuery('(max-width: 768px)');

  // Panel visibility state
  const [showLeftPanel, setShowLeftPanel] = useState(!isMobile && !!leftPanel);
  const [showRightPanel, setShowRightPanel] = useState(!isTablet && !!rightPanel);

  // Update panel visibility based on screen size
  useEffect(() => {
    if (isMobile) {
      setShowLeftPanel(false);
    } else if (!isMobile && leftPanel) {
      setShowLeftPanel(true);
    }
  }, [isMobile, leftPanel]);

  useEffect(() => {
    if (isTablet) {
      setShowRightPanel(false);
    } else if (!isTablet && rightPanel) {
      setShowRightPanel(true);
    }
  }, [isTablet, rightPanel]);

  // Notify parent of layout changes
  useEffect(() => {
    onLayoutChange?.({
      leftVisible: showLeftPanel,
      rightVisible: showRightPanel
    });
  }, [showLeftPanel, showRightPanel, onLayoutChange]);

  // Panel toggle handlers
  const toggleLeftPanel = useCallback(() => {
    setShowLeftPanel(prev => !prev);
  }, []);

  const toggleRightPanel = useCallback(() => {
    setShowRightPanel(prev => !prev);
  }, []);

  return (
    <div
      className={clsx(styles['layout-container'], className)}
      role="main"
      aria-label="Main application layout"
    >
      {leftPanel && (
        <aside
          className={clsx(styles.panel, styles.left)}
          style={{
            width: showLeftPanel ? leftPanelWidth : 0,
            display: showLeftPanel ? 'block' : 'none'
          }}
          role="complementary"
          aria-label="Left sidebar"
        >
          {leftPanel}
        </aside>
      )}

      <main className={styles.content}>
        {children}
      </main>

      {rightPanel && (
        <aside
          className={clsx(styles.panel, styles.right)}
          style={{
            width: showRightPanel ? rightPanelWidth : 0,
            display: showRightPanel ? 'block' : 'none'
          }}
          role="complementary"
          aria-label="Right sidebar"
        >
          {rightPanel}
        </aside>
      )}
    </div>
  );
};

export default MainLayout;
