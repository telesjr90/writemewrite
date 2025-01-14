import { render, screen } from '@testing-library/react';
import { CharacterArcChart } from './CharacterArcChart';
import { PlotProvider } from '../../contexts/PlotContext';
import { CharacterArc } from '../../types/character';
import { PlotPoint } from '../../types/plot';

const mockArc: CharacterArc = {
  id: '1',
  characterId: '1',
  name: 'John Doe',
  arcPoints: [
    {
      id: '1',
      position: 0,
      development: 0,
      description: 'Starting point',
      relatedPlotPoints: []
    },
    {
      id: '2',
      position: 50,
      development: 2,
      description: 'Character growth',
      relatedPlotPoints: ['plot1']
    },
    {
      id: '3',
      position: 100,
      development: 4,
      description: 'Character transformation',
      relatedPlotPoints: ['plot2']
    }
  ],
  traits: [],
  plotConnections: []
};

const mockPlotPoints: PlotPoint[] = [
  {
    id: 'plot1',
    title: 'Major Challenge',
    description: 'Character faces a difficult decision',
    position: 50,
    impact: 4,
    type: 'major',
    characterConnections: [{
      characterId: '1',
      impact: 3,
      description: 'Forces character to grow'
    }]
  },
  {
    id: 'plot2',
    title: 'Resolution',
    description: 'Character overcomes challenge',
    position: 100,
    impact: 5,
    type: 'major',
    characterConnections: [{
      characterId: '1',
      impact: 4,
      description: 'Complete transformation'
    }]
  }
];

const mockUsePlot = {
  plotPoints: mockPlotPoints,
  getPlotPointsForCharacter: (characterId: string) => 
    mockPlotPoints.filter(p => 
      p.characterConnections.some(c => c.characterId === characterId)
    ),
  addPlotPoint: jest.fn(),
  updatePlotPoint: jest.fn(),
  deletePlotPoint: jest.fn(),
  connectCharacterToPlot: jest.fn()
};

jest.mock('../../contexts/PlotContext', () => ({
  usePlot: () => mockUsePlot
}));

describe('CharacterArcChart', () => {
  it('renders character arc chart with plot points', () => {
    render(
      <PlotProvider>
        <CharacterArcChart arc={mockArc} />
      </PlotProvider>
    );

    expect(screen.getByText('Character Arc')).toBeInTheDocument();
    expect(screen.getByText('Plot Points')).toBeInTheDocument();
    expect(screen.getByText('Major Challenge')).toBeInTheDocument();
    expect(screen.getByText('Resolution')).toBeInTheDocument();
  });

  it('displays plot point impacts correctly', () => {
    render(
      <PlotProvider>
        <CharacterArcChart arc={mockArc} />
      </PlotProvider>
    );

    expect(screen.getByText('(+3)')).toBeInTheDocument();
    expect(screen.getByText('(+4)')).toBeInTheDocument();
  });

  it('shows development points on the chart', () => {
    render(
      <PlotProvider>
        <CharacterArcChart arc={mockArc} />
      </PlotProvider>
    );

    const canvas = screen.getByRole('img');
    expect(canvas).toBeInTheDocument();
  });
}); 