import { Add, FilterList } from '@mui/icons-material';
import {
  Box,
  Button,
  CircularProgress,
  Container,
  Drawer,
  Grid,
  Typography,
  useTheme,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useProject } from '../../hooks/useProject';
import { useProjectFilters } from '../../hooks/useProjectFilters';
import { Project, ProjectFilters as ProjectFiltersType } from '../../types';
import { NewProjectModal } from '../ProjectCreation';
import { ProjectFilters } from '../ProjectFilters';
import { ProjectList } from '../ProjectList';
import { ProjectStats } from '../ProjectStats';
import styles from './ProjectManagement.module.scss';

export const ProjectManagement = () => {
  const theme = useTheme();
  const {
    projects,
    currentProject,
    loading,
    error,
    loadProjects,
    setCurrentProject,
    toggleFavorite,
  } = useProject();

  const [showFilters, setShowFilters] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filters, setFilters] = useState<ProjectFiltersType>({
    sortBy: 'lastModified',
    sortDirection: 'desc',
    search: '',
    favoritesOnly: false,
  });

  const { filteredProjects, availableGenres, statistics } = useProjectFilters(
    projects,
    filters
  );

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleProjectSelect = (project: Project) => {
    setCurrentProject(project);
  };

  const handleToggleFavorite = (projectId: string) => {
    toggleFavorite(projectId);
  };

  const handleUpdateFilters = (newFilters: ProjectFiltersType) => {
    setFilters(newFilters);
  };

  const handleClearFilters = () => {
    setFilters({
      sortBy: 'lastModified',
      sortDirection: 'desc',
      search: '',
      favoritesOnly: false,
    });
  };

  if (loading) {
    return (
      <Box className={styles.loadingContainer}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box className={styles.errorContainer}>
        <Typography color="error">{error.message}</Typography>
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" className={styles.container}>
      <Box className={styles.header}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs>
            <Typography variant="h4" component="h1">
              Projects
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              Manage your writing projects
            </Typography>
          </Grid>
          <Grid item>
            <Box className={styles.actions}>
              <Button
                variant="outlined"
                startIcon={<FilterList />}
                onClick={() => setShowFilters(true)}
              >
                Filters
                {Object.keys(filters).length > 4 && (
                  <Box className={styles.filterBadge}>
                    {Object.keys(filters).length - 4}
                  </Box>
                )}
              </Button>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setShowCreateModal(true)}
              >
                New Project
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Box>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <ProjectList
            projects={filteredProjects}
            selectedId={currentProject?.id}
            onSelect={handleProjectSelect}
            onToggleFavorite={handleToggleFavorite}
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <ProjectStats
            total={statistics.total}
            byType={statistics.byType}
            byGenre={statistics.byGenre}
            totalWordCount={statistics.totalWordCount}
            averageProgress={statistics.averageProgress}
          />
        </Grid>
      </Grid>

      <Drawer
        anchor="right"
        open={showFilters}
        onClose={() => setShowFilters(false)}
        PaperProps={{
          sx: { width: { xs: '100%', sm: 400 } },
        }}
      >
        <ProjectFilters
          filters={filters}
          availableGenres={availableGenres}
          onUpdateFilters={handleUpdateFilters}
          onClearFilters={handleClearFilters}
        />
      </Drawer>

      <NewProjectModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </Container>
  );
};
