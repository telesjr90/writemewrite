import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../../../store/types';
import { Project, ProjectError, ProjectFilters, ProjectStats } from '../types';

interface ProjectState {
  projects: Project[];
  currentProject: Project | null;
  recentProjects: Project[];
  stats: ProjectStats;
  filters: ProjectFilters;
  loading: boolean;
  error: ProjectError | null;
}

const initialState: ProjectState = {
  projects: [],
  currentProject: null,
  recentProjects: [],
  stats: {
    totalProjects: 0,
    totalWords: 0,
    averageProgress: 0,
  },
  filters: {
    favoritesOnly: false,
    sortBy: 'lastModified',
    search: '',
    type: undefined,
    genre: undefined,
    sortDirection: 'desc',
  },
  loading: false,
  error: null,
};

export const projectSlice = createSlice({
  name: 'project',
  initialState,
  reducers: {
    setProjects: (state, action: PayloadAction<Project[]>) => {
      state.projects = action.payload;
      state.error = null;
    },
    setCurrentProject: (state, action: PayloadAction<Project | null>) => {
      state.currentProject = action.payload;
      state.error = null;
    },
    setRecentProjects: (state, action: PayloadAction<Project[]>) => {
      state.recentProjects = action.payload;
      state.error = null;
    },
    setProjectStats: (state, action: PayloadAction<ProjectStats>) => {
      state.stats = action.payload;
      state.error = null;
    },
    setProjectFilters: (state, action: PayloadAction<ProjectFilters>) => {
      state.filters = action.payload;
      state.error = null;
    },
    setProjectLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setProjectError: (state, action: PayloadAction<ProjectError | null>) => {
      state.error = action.payload;
    },
    clearProjectState: () => initialState,
  },
});

// Actions
export const projectActions = projectSlice.actions;

// Selectors
const selectProjectState = (state: RootState) => state.project;

export const projectSelectors = {
  selectAllProjects: (state: RootState) => state.project.projects,
  selectCurrentProject: (state: RootState) => state.project.currentProject,
  selectRecentProjects: (state: RootState) => state.project.recentProjects,
  selectProjectStats: (state: RootState) => state.project.stats,
  selectProjectFilters: (state: RootState) => state.project.filters,
  selectIsProjectLoading: (state: RootState) => state.project.loading,
  selectProjectError: (state: RootState) => state.project.error,
  selectProjectById: (id: string) => (state: RootState) =>
    state.project.projects.find(project => project.id === id),
};

// Reducer
export default projectSlice.reducer;
