import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { projectService } from '../services/projectService';
import { projectActions } from '../store/projectSlice';
import { Project, ProjectData, ProjectFilters } from '../types';

export const useProject = () => {
  const dispatch = useDispatch();
  const {
    projects,
    currentProject,
    recentProjects,
    stats,
    filters,
    loading,
    error,
  } = useSelector((state: RootState) => state.project);

  // Load initial data
  useEffect(() => {
    loadProjects();
  }, []);

  // Load all projects
  const loadProjects = useCallback(async () => {
    try {
      dispatch(projectActions.setLoading(true));
      const allProjects = await projectService.getAllProjects();
      dispatch(projectActions.setProjects(allProjects));

      const recentProjs = await projectService.getRecentProjects();
      dispatch(projectActions.setRecentProjects(recentProjs));

      const projectStats = await projectService.getProjectStats();
      dispatch(projectActions.setStats(projectStats));
    } catch (error) {
      dispatch(
        projectActions.setError({
          code: 'LOAD_ERROR',
          message: 'Failed to load projects',
          details: { error },
        })
      );
    } finally {
      dispatch(projectActions.setLoading(false));
    }
  }, [dispatch]);

  // Create new project
  const createProject = useCallback(
    async (data: ProjectData) => {
      try {
        dispatch(projectActions.setLoading(true));
        const newProject = await projectService.createProject(data);
        dispatch(projectActions.addProject(newProject));
        return newProject;
      } catch (error) {
        dispatch(
          projectActions.setError({
            code: 'CREATE_ERROR',
            message: 'Failed to create project',
            details: { error },
          })
        );
        throw error;
      } finally {
        dispatch(projectActions.setLoading(false));
      }
    },
    [dispatch]
  );

  // Update project
  const updateProject = useCallback(
    async (id: string, data: Partial<Project>) => {
      try {
        dispatch(projectActions.setLoading(true));
        const updatedProject = await projectService.updateProject(id, data);
        dispatch(projectActions.updateProject(updatedProject));
        return updatedProject;
      } catch (error) {
        dispatch(
          projectActions.setError({
            code: 'UPDATE_ERROR',
            message: 'Failed to update project',
            details: { error },
          })
        );
        throw error;
      } finally {
        dispatch(projectActions.setLoading(false));
      }
    },
    [dispatch]
  );

  // Delete project
  const deleteProject = useCallback(
    async (id: string) => {
      try {
        dispatch(projectActions.setLoading(true));
        await projectService.deleteProject(id);
        dispatch(projectActions.deleteProject(id));
      } catch (error) {
        dispatch(
          projectActions.setError({
            code: 'DELETE_ERROR',
            message: 'Failed to delete project',
            details: { error },
          })
        );
        throw error;
      } finally {
        dispatch(projectActions.setLoading(false));
      }
    },
    [dispatch]
  );

  // Set current project
  const setCurrentProject = useCallback(
    (project: Project | null) => {
      dispatch(projectActions.setCurrentProject(project));
    },
    [dispatch]
  );

  // Update filters
  const updateFilters = useCallback(
    (newFilters: ProjectFilters) => {
      dispatch(projectActions.setFilters(newFilters));
    },
    [dispatch]
  );

  // Toggle project favorite status
  const toggleFavorite = useCallback(
    async (id: string) => {
      try {
        const project = projects.find(p => p.id === id);
        if (project) {
          const updatedProject = await projectService.updateProject(id, {
            favorite: !project.favorite,
          });
          dispatch(projectActions.updateProject(updatedProject));
        }
      } catch (error) {
        dispatch(
          projectActions.setError({
            code: 'FAVORITE_ERROR',
            message: 'Failed to update favorite status',
            details: { error },
          })
        );
      }
    },
    [dispatch, projects]
  );

  // Update chapter status
  const updateChapterStatus = useCallback(
    async (
      projectId: string,
      chapterId: string,
      status: 'draft' | 'review' | 'complete'
    ) => {
      try {
        const project = projects.find(p => p.id === projectId);
        if (project) {
          const updatedProject = await projectService.updateProject(projectId, {
            chapterStatuses: new Map([
              ...(project.chapterStatuses || new Map()),
              [chapterId, status],
            ]),
          });
          dispatch(projectActions.updateProject(updatedProject));
        }
      } catch (error) {
        dispatch(
          projectActions.setError({
            code: 'STATUS_ERROR',
            message: 'Failed to update chapter status',
            details: { error },
          })
        );
      }
    },
    [dispatch, projects]
  );

  return {
    // State
    projects,
    currentProject,
    recentProjects,
    stats,
    filters,
    loading,
    error,

    // Actions
    loadProjects,
    createProject,
    updateProject,
    deleteProject,
    setCurrentProject,
    updateFilters,
    toggleFavorite,
    updateChapterStatus,
  };
};
