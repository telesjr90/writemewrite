import { create } from 'zustand';
import { ProjectModel } from '../../db/models/Project';
import { createProjectSlice, ProjectSlice } from '../slices/projectSlice';

// Mock ProjectModel
jest.mock('../../db/models/Project', () => ({
  ProjectModel: {
    findAll: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn()
  }
}));

describe('projectSlice', () => {
  let store: ReturnType<typeof create<ProjectSlice>>;

  beforeEach(() => {
    jest.clearAllMocks();
    store = create<ProjectSlice>()((...args) => ({
      ...createProjectSlice(...args)
    }));
  });

  it('initializes with default state', () => {
    const state = store.getState();
    expect(state.projects).toEqual([]);
    expect(state.currentProject).toBeNull();
    expect(state.loading).toBeFalsy();
    expect(state.error).toBeNull();
  });

  it('loads projects successfully', async () => {
    const mockProjects = [
      { id: '1', title: 'Project 1' },
      { id: '2', title: 'Project 2' }
    ];

    (ProjectModel.findAll as jest.Mock).mockResolvedValue(mockProjects);

    await store.getState().loadProjects();

    expect(ProjectModel.findAll).toHaveBeenCalled();
    expect(store.getState().projects).toEqual(mockProjects);
    expect(store.getState().loading).toBeFalsy();
    expect(store.getState().error).toBeNull();
  });

  it('handles project loading error', async () => {
    const error = new Error('Failed to load projects');
    (ProjectModel.findAll as jest.Mock).mockRejectedValue(error);

    await store.getState().loadProjects();

    expect(ProjectModel.findAll).toHaveBeenCalled();
    expect(store.getState().projects).toEqual([]);
    expect(store.getState().loading).toBeFalsy();
    expect(store.getState().error).toBe('Failed to load projects');
  });

  it('creates project successfully', async () => {
    const newProject = { id: '1', title: 'New Project' };
    (ProjectModel.create as jest.Mock).mockResolvedValue(newProject);

    await store.getState().createProject({ title: 'New Project' });

    expect(ProjectModel.create).toHaveBeenCalledWith({ title: 'New Project' });
    expect(store.getState().projects).toContainEqual(newProject);
    expect(store.getState().loading).toBeFalsy();
    expect(store.getState().error).toBeNull();
  });

  it('handles project creation error', async () => {
    const error = new Error('Failed to create project');
    (ProjectModel.create as jest.Mock).mockRejectedValue(error);

    await store.getState().createProject({ title: 'New Project' });

    expect(ProjectModel.create).toHaveBeenCalledWith({ title: 'New Project' });
    expect(store.getState().loading).toBeFalsy();
    expect(store.getState().error).toBe('Failed to create project');
  });

  it('updates project successfully', async () => {
    const updatedProject = { id: '1', title: 'Updated Project' };
    (ProjectModel.update as jest.Mock).mockResolvedValue(updatedProject);

    store.setState({ projects: [{ id: '1', title: 'Original Project' }] });
    await store.getState().updateProject('1', { title: 'Updated Project' });

    expect(ProjectModel.update).toHaveBeenCalledWith('1', { title: 'Updated Project' });
    expect(store.getState().projects).toContainEqual(updatedProject);
    expect(store.getState().loading).toBeFalsy();
    expect(store.getState().error).toBeNull();
  });

  it('handles project update error', async () => {
    const error = new Error('Failed to update project');
    (ProjectModel.update as jest.Mock).mockRejectedValue(error);

    store.setState({ projects: [{ id: '1', title: 'Original Project' }] });
    await store.getState().updateProject('1', { title: 'Updated Project' });

    expect(ProjectModel.update).toHaveBeenCalledWith('1', { title: 'Updated Project' });
    expect(store.getState().loading).toBeFalsy();
    expect(store.getState().error).toBe('Failed to update project');
  });

  it('deletes project successfully', async () => {
    (ProjectModel.delete as jest.Mock).mockResolvedValue(undefined);

    store.setState({ projects: [{ id: '1', title: 'Project to Delete' }] });
    await store.getState().deleteProject('1');

    expect(ProjectModel.delete).toHaveBeenCalledWith('1');
    expect(store.getState().projects).not.toContainEqual({ id: '1', title: 'Project to Delete' });
    expect(store.getState().loading).toBeFalsy();
    expect(store.getState().error).toBeNull();
  });

  it('handles project deletion error', async () => {
    const error = new Error('Failed to delete project');
    (ProjectModel.delete as jest.Mock).mockRejectedValue(error);

    store.setState({ projects: [{ id: '1', title: 'Project to Delete' }] });
    await store.getState().deleteProject('1');

    expect(ProjectModel.delete).toHaveBeenCalledWith('1');
    expect(store.getState().loading).toBeFalsy();
    expect(store.getState().error).toBe('Failed to delete project');
  });

  it('sets current project', () => {
    const project = { id: '1', title: 'Current Project' };
    store.setState({ projects: [project] });
    store.getState().setCurrentProject(project);

    expect(store.getState().currentProject).toEqual(project);
  });

  it('clears current project', () => {
    store.setState({ currentProject: { id: '1', title: 'Current Project' } });
    store.getState().setCurrentProject(null);

    expect(store.getState().currentProject).toBeNull();
  });
}); 