import { create } from 'zustand';
import { AnalysisModel } from '../../db/models/Analysis';
import { createAnalysisSlice, AnalysisSlice } from '../slices/analysisSlice';
import { AnalysisType } from '../../types/analysis';

// Mock AnalysisModel
jest.mock('../../db/models/Analysis', () => ({
  AnalysisModel: {
    findAll: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn()
  }
}));

describe('analysisSlice', () => {
  let store: ReturnType<typeof create<AnalysisSlice>>;

  beforeEach(() => {
    jest.clearAllMocks();
    store = create<AnalysisSlice>()((...args) => ({
      ...createAnalysisSlice(...args)
    }));
  });

  it('initializes with default state', () => {
    const state = store.getState();
    expect(state.analysisResults).toEqual([]);
    expect(state.loading).toBeFalsy();
    expect(state.error).toBeNull();
  });

  it('loads analysis results successfully', async () => {
    const mockResults = [
      {
        id: '1',
        projectId: 'project-1',
        type: AnalysisType.NARRATIVE,
        data: {
          structure: {
            acts: [],
            scenes: [],
            beats: []
          },
          themes: [],
          pacing: []
        },
        timestamp: new Date().toISOString()
      },
      {
        id: '2',
        projectId: 'project-1',
        type: AnalysisType.CHARACTER,
        data: {
          characters: [],
          relationships: [],
          arcs: []
        },
        timestamp: new Date().toISOString()
      }
    ];

    (AnalysisModel.findAll as jest.Mock).mockResolvedValue(mockResults);

    await store.getState().loadAnalysisResults('project-1');

    expect(AnalysisModel.findAll).toHaveBeenCalledWith('project-1');
    expect(store.getState().analysisResults).toEqual(mockResults);
    expect(store.getState().loading).toBeFalsy();
    expect(store.getState().error).toBeNull();
  });

  it('handles analysis results loading error', async () => {
    const error = new Error('Failed to load analysis results');
    (AnalysisModel.findAll as jest.Mock).mockRejectedValue(error);

    await store.getState().loadAnalysisResults('project-1');

    expect(AnalysisModel.findAll).toHaveBeenCalledWith('project-1');
    expect(store.getState().analysisResults).toEqual([]);
    expect(store.getState().loading).toBeFalsy();
    expect(store.getState().error).toBe('Failed to load analysis results');
  });

  it('creates analysis result successfully', async () => {
    const newResult = {
      id: '1',
      projectId: 'project-1',
      type: AnalysisType.NARRATIVE,
      data: {
        structure: {
          acts: [],
          scenes: [],
          beats: []
        },
        themes: [],
        pacing: []
      },
      timestamp: new Date().toISOString()
    };

    (AnalysisModel.create as jest.Mock).mockResolvedValue(newResult);

    await store.getState().createAnalysisResult({
      projectId: 'project-1',
      type: AnalysisType.NARRATIVE,
      data: newResult.data
    });

    expect(AnalysisModel.create).toHaveBeenCalledWith({
      projectId: 'project-1',
      type: AnalysisType.NARRATIVE,
      data: newResult.data
    });
    expect(store.getState().analysisResults).toContainEqual(newResult);
    expect(store.getState().loading).toBeFalsy();
    expect(store.getState().error).toBeNull();
  });

  it('handles analysis result creation error', async () => {
    const error = new Error('Failed to create analysis result');
    (AnalysisModel.create as jest.Mock).mockRejectedValue(error);

    await store.getState().createAnalysisResult({
      projectId: 'project-1',
      type: AnalysisType.NARRATIVE,
      data: {}
    });

    expect(AnalysisModel.create).toHaveBeenCalled();
    expect(store.getState().loading).toBeFalsy();
    expect(store.getState().error).toBe('Failed to create analysis result');
  });

  it('updates analysis result successfully', async () => {
    const updatedResult = {
      id: '1',
      projectId: 'project-1',
      type: AnalysisType.NARRATIVE,
      data: {
        structure: {
          acts: [{ id: '1', title: 'Act 1' }],
          scenes: [],
          beats: []
        },
        themes: [],
        pacing: []
      },
      timestamp: new Date().toISOString()
    };

    (AnalysisModel.update as jest.Mock).mockResolvedValue(updatedResult);

    store.setState({
      analysisResults: [{
        id: '1',
        projectId: 'project-1',
        type: AnalysisType.NARRATIVE,
        data: { structure: { acts: [], scenes: [], beats: [] }, themes: [], pacing: [] },
        timestamp: new Date().toISOString()
      }]
    });

    await store.getState().updateAnalysisResult('1', {
      data: updatedResult.data
    });

    expect(AnalysisModel.update).toHaveBeenCalledWith('1', {
      data: updatedResult.data
    });
    expect(store.getState().analysisResults).toContainEqual(updatedResult);
    expect(store.getState().loading).toBeFalsy();
    expect(store.getState().error).toBeNull();
  });

  it('handles analysis result update error', async () => {
    const error = new Error('Failed to update analysis result');
    (AnalysisModel.update as jest.Mock).mockRejectedValue(error);

    store.setState({
      analysisResults: [{
        id: '1',
        projectId: 'project-1',
        type: AnalysisType.NARRATIVE,
        data: {},
        timestamp: new Date().toISOString()
      }]
    });

    await store.getState().updateAnalysisResult('1', { data: {} });

    expect(AnalysisModel.update).toHaveBeenCalledWith('1', { data: {} });
    expect(store.getState().loading).toBeFalsy();
    expect(store.getState().error).toBe('Failed to update analysis result');
  });

  it('deletes analysis result successfully', async () => {
    (AnalysisModel.delete as jest.Mock).mockResolvedValue(undefined);

    store.setState({
      analysisResults: [{
        id: '1',
        projectId: 'project-1',
        type: AnalysisType.NARRATIVE,
        data: {},
        timestamp: new Date().toISOString()
      }]
    });

    await store.getState().deleteAnalysisResult('1');

    expect(AnalysisModel.delete).toHaveBeenCalledWith('1');
    expect(store.getState().analysisResults).toHaveLength(0);
    expect(store.getState().loading).toBeFalsy();
    expect(store.getState().error).toBeNull();
  });

  it('handles analysis result deletion error', async () => {
    const error = new Error('Failed to delete analysis result');
    (AnalysisModel.delete as jest.Mock).mockRejectedValue(error);

    store.setState({
      analysisResults: [{
        id: '1',
        projectId: 'project-1',
        type: AnalysisType.NARRATIVE,
        data: {},
        timestamp: new Date().toISOString()
      }]
    });

    await store.getState().deleteAnalysisResult('1');

    expect(AnalysisModel.delete).toHaveBeenCalledWith('1');
    expect(store.getState().loading).toBeFalsy();
    expect(store.getState().error).toBe('Failed to delete analysis result');
  });
}); 