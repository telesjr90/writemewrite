import * as React from 'react';
import { useEffect, useState } from 'react';
import { Project, ProjectManager } from '../../services/storage/projectManager';
import { NewProjectModal, ProjectData } from '../modals/NewProjectModal';
import styles from './DashboardPage.module.scss';

interface DashboardPageProps {
  projectTitle: string;
  onProjectCreated?: (projectData: ProjectData) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  projectTitle,
  onProjectCreated,
}) => {
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentProjects, setRecentProjects] = useState<Project[]>([]);
  const [stats, setStats] = useState<{
    totalProjects: number;
    totalWords: number;
    averageProgress: number;
  }>({
    totalProjects: 0,
    totalWords: 0,
    averageProgress: 0,
  });

  useEffect(() => {
    try {
      const projectManager = ProjectManager.getInstance();
      setRecentProjects(projectManager.getRecentProjects());
      setStats(projectManager.getProjectStats());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load projects');
    }
  }, []);

  const handleProjectCreated = (projectData: ProjectData) => {
    try {
      const projectManager = ProjectManager.getInstance();
      const project = projectManager.createProject(
        projectData.title,
        projectData.synopsis,
        {
          type: projectData.type,
          genre: projectData.genre,
          targetAudience: projectData.targetAudience,
          exportPreferences: projectData.exportPreferences,
        }
      );
      setShowNewProjectModal(false);
      setRecentProjects(projectManager.getRecentProjects());
      setStats(projectManager.getProjectStats());
      onProjectCreated?.(projectData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create project');
    }
  };

  const formatDate = (date: string | Date | undefined): string => {
    if (!date) return 'Never';
    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) return 'Invalid date';

    const now = new Date();
    const diff = now.getTime() - parsedDate.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 60)
      return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
    if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 30) return `${days} days ago`;
    return parsedDate.toLocaleDateString();
  };

  return (
    <>
      <div className={styles.editorToolbar}>
        <button
          className={styles.toolbarButton}
          onClick={() => setShowNewProjectModal(true)}
        >
          New Project
        </button>
        <button className={styles.toolbarButton}>Import</button>
        <button className={styles.toolbarButton}>Export</button>
        <button className={styles.toolbarButton}>Settings</button>
      </div>

      {error && <div className={styles.errorMessage}>{error}</div>}

      <div className={styles.dashboardContent}>
        <div className={styles.dashboardSection}>
          <h2>Recent Projects</h2>
          <div className={styles.projectGrid}>
            {recentProjects.map(project => (
              <div key={project.id} className={styles.projectCard}>
                <h3>{project.title || 'Untitled Project'}</h3>
                <div className={styles.projectMeta}>
                  <span>Last edited: {formatDate(project.updatedAt)}</span>
                  <span>{(project.wordCount || 0).toLocaleString()} words</span>
                </div>
                <div className={styles.projectProgress}>
                  <div className={styles.progressBar}>
                    <div
                      className={styles.progressBarFill}
                      style={{
                        width: `${Math.max(
                          0,
                          Math.min(100, project.progress || 0)
                        )}%`,
                      }}
                    />
                  </div>
                  <span>{Math.round(project.progress || 0)}% complete</span>
                </div>
              </div>
            ))}
            {recentProjects.length === 0 && (
              <div className={styles.emptyState}>
                No projects yet. Click "New Project" to get started.
              </div>
            )}
          </div>
        </div>

        <div className={styles.dashboardSection}>
          <h2>Quick Stats</h2>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Total Projects</span>
              <span className={styles.statValue}>
                {stats.totalProjects || 0}
              </span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Words Written</span>
              <span className={styles.statValue}>
                {(stats.totalWords || 0).toLocaleString()}
              </span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Average Progress</span>
              <span className={styles.statValue}>
                {Math.round(stats.averageProgress || 0)}%
              </span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Active Projects</span>
              <span className={styles.statValue}>
                {recentProjects.filter(p => (p.progress || 0) < 100).length}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.dashboardSection}>
          <h2>Recent Activity</h2>
          <div className={styles.activityList}>
            {recentProjects.slice(0, 3).map(project => (
              <div key={project.id} className={styles.activityItem}>
                <span className={styles.activityIcon}>
                  {project.type === 'novel'
                    ? '📚'
                    : project.type === 'short-story'
                    ? '📝'
                    : '🎬'}
                </span>
                <div className={styles.activityDetails}>
                  <span className={styles.activityTitle}>
                    Updated "{project.title || 'Untitled Project'}"
                  </span>
                  <span className={styles.activityTime}>
                    {formatDate(project.updatedAt)}
                  </span>
                </div>
              </div>
            ))}
            {recentProjects.length === 0 && (
              <div className={styles.emptyState}>
                No recent activity to show.
              </div>
            )}
          </div>
        </div>
      </div>

      <NewProjectModal
        isOpen={showNewProjectModal}
        onClose={() => setShowNewProjectModal(false)}
        onSubmit={handleProjectCreated}
      />
    </>
  );
};
