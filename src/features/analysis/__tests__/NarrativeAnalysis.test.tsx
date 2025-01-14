import { fireEvent, render, screen, within } from '@testing-library/react';
import { NarrativeAnalysis } from '../components/narrative/NarrativeAnalysis';
import { useNarrativeAnalysis } from '../hooks/useNarrativeAnalysis';
import { mockNarrativeData } from './mocks/narrativeAnalysisMock';

// Mock the hook
jest.mock('../hooks/useNarrativeAnalysis');

describe('NarrativeAnalysis Integration Tests', () => {
  const mockHookReturn = {
    selectedPlotPoint: null,
    setSelectedPlotPoint: jest.fn(),
    selectedArc: null,
    setSelectedArc: jest.fn(),
    selectedConflict: null,
    setSelectedConflict: jest.fn(),
    plotStructure: {
      setup: mockNarrativeData.plotPoints.filter(p => p.type === 'setup'),
      risingAction: mockNarrativeData.plotPoints.filter(
        p => p.type === 'rising_action'
      ),
      climax: mockNarrativeData.plotPoints.filter(p => p.type === 'climax'),
      fallingAction: mockNarrativeData.plotPoints.filter(
        p => p.type === 'falling_action'
      ),
      resolution: mockNarrativeData.plotPoints.filter(
        p => p.type === 'resolution'
      ),
    },
    arcProgress: [
      { arcId: 'arc1', progress: 1 },
      { arcId: 'arc2', progress: 1 },
    ],
    conflictIntensity: [
      { conflictId: 'conflict1', intensity: 0.18 },
      { conflictId: 'conflict2', intensity: 0.07 },
    ],
    pacingMetrics: {
      averageTempo: 0.7,
      averageTension: 0.47,
      peakChapter: 15,
      resolution: 0.79,
    },
  };

  beforeEach(() => {
    (useNarrativeAnalysis as jest.Mock).mockReturnValue(mockHookReturn);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders all major sections of the narrative analysis', () => {
    render(<NarrativeAnalysis data={mockNarrativeData} />);

    // Check for main heading
    expect(screen.getByText('Narrative Analysis')).toBeInTheDocument();

    // Check for plot structure section
    const plotStructure = screen.getByTestId('plot-structure');
    expect(plotStructure).toBeInTheDocument();
    expect(
      within(plotStructure).getByText('Harry discovers he is a wizard')
    ).toBeInTheDocument();

    // Check for story arcs section
    const storyArcs = screen.getByTestId('story-arcs');
    expect(storyArcs).toBeInTheDocument();
    expect(
      within(storyArcs).getByText("The Stone's Protection")
    ).toBeInTheDocument();

    // Check for conflicts section
    const conflicts = screen.getByTestId('conflict-analysis');
    expect(conflicts).toBeInTheDocument();
    expect(
      within(conflicts).getByText('Harry vs Voldemort/Quirrell')
    ).toBeInTheDocument();

    // Check for pacing metrics section
    const pacing = screen.getByTestId('pacing-metrics');
    expect(pacing).toBeInTheDocument();
    expect(within(pacing).getByText('Average Tempo: 0.7')).toBeInTheDocument();
  });

  it('handles plot point selection', () => {
    render(<NarrativeAnalysis data={mockNarrativeData} />);

    const plotPoint = screen.getByText('Harry discovers he is a wizard');
    fireEvent.click(plotPoint);

    expect(mockHookReturn.setSelectedPlotPoint).toHaveBeenCalledWith(
      mockNarrativeData.plotPoints[0]
    );
  });

  it('handles story arc selection', () => {
    render(<NarrativeAnalysis data={mockNarrativeData} />);

    const storyArc = screen.getByText("The Stone's Protection");
    fireEvent.click(storyArc);

    expect(mockHookReturn.setSelectedArc).toHaveBeenCalledWith(
      mockNarrativeData.storyArcs[0]
    );
  });

  it('handles conflict selection', () => {
    render(<NarrativeAnalysis data={mockNarrativeData} />);

    const conflict = screen.getByText('Harry vs Voldemort/Quirrell');
    fireEvent.click(conflict);

    expect(mockHookReturn.setSelectedConflict).toHaveBeenCalledWith(
      mockNarrativeData.conflicts[0]
    );
  });

  it('displays correct pacing metrics', () => {
    render(<NarrativeAnalysis data={mockNarrativeData} />);

    const pacing = screen.getByTestId('pacing-metrics');
    expect(within(pacing).getByText('Average Tempo: 0.7')).toBeInTheDocument();
    expect(
      within(pacing).getByText('Average Tension: 0.47')
    ).toBeInTheDocument();
    expect(within(pacing).getByText('Peak Chapter: 15')).toBeInTheDocument();
    expect(within(pacing).getByText('Resolution: 0.79')).toBeInTheDocument();
  });

  it('displays correct arc progress', () => {
    render(<NarrativeAnalysis data={mockNarrativeData} />);

    const storyArcs = screen.getByTestId('story-arcs');
    const arcs = within(storyArcs).getAllByTestId('story-arc-progress');

    expect(arcs).toHaveLength(2);
    expect(arcs[0]).toHaveAttribute('aria-valuenow', '100');
    expect(arcs[1]).toHaveAttribute('aria-valuenow', '100');
  });

  it('displays correct conflict intensity', () => {
    render(<NarrativeAnalysis data={mockNarrativeData} />);

    const conflicts = screen.getByTestId('conflict-analysis');
    const intensities = within(conflicts).getAllByTestId('conflict-intensity');

    expect(intensities).toHaveLength(2);
    expect(intensities[0]).toHaveAttribute('aria-valuenow', '18');
    expect(intensities[1]).toHaveAttribute('aria-valuenow', '7');
  });

  it('updates selected plot point when clicking on a point', () => {
    const { selectedPlotPoint } = mockHookReturn;
    render(<NarrativeAnalysis data={mockNarrativeData} />);

    const plotPoint = screen.getByText('Harry discovers he is a wizard');
    fireEvent.click(plotPoint);

    expect(mockHookReturn.setSelectedPlotPoint).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'pp1',
        description: 'Harry discovers he is a wizard',
      })
    );
  });

  it('updates selected arc when clicking on an arc', () => {
    render(<NarrativeAnalysis data={mockNarrativeData} />);

    const arc = screen.getByText("The Stone's Protection");
    fireEvent.click(arc);

    expect(mockHookReturn.setSelectedArc).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'arc1',
        name: "The Stone's Protection",
      })
    );
  });

  it('updates selected conflict when clicking on a conflict', () => {
    render(<NarrativeAnalysis data={mockNarrativeData} />);

    const conflict = screen.getByText('Harry vs Voldemort/Quirrell');
    fireEvent.click(conflict);

    expect(mockHookReturn.setSelectedConflict).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'conflict1',
        description: 'Harry vs Voldemort/Quirrell',
      })
    );
  });
});
