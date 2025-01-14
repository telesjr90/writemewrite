import { render } from '@testing-library/react';
import { Network } from 'vis-network';
import { RelationshipChart } from '../RelationshipChart';

// Mock vis-network
jest.mock('vis-network');
jest.mock('vis-data', () => ({
  DataSet: jest.fn(data => data),
}));

describe('RelationshipChart', () => {
  const mockCharacters = [
    { id: '1', name: 'Character 1', role: 'Protagonist', importance: 5 },
    { id: '2', name: 'Character 2', role: 'Antagonist', importance: 4 },
  ];

  const mockRelationships = [
    { from: '1', to: '2', type: 'Rivalry', strength: 3 },
  ];

  let mockNetwork: any;
  const mockOn = jest.fn();
  const mockDestroy = jest.fn();

  beforeEach(() => {
    mockNetwork = {
      on: mockOn,
      destroy: mockDestroy,
    };
    (Network as jest.Mock).mockImplementation(() => mockNetwork);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders with required props', () => {
    const { container } = render(
      <RelationshipChart
        characters={mockCharacters}
        relationships={mockRelationships}
      />
    );
    expect(container.querySelector('.relationship-chart')).toBeInTheDocument();
  });

  it('initializes Network with correct data', () => {
    render(
      <RelationshipChart
        characters={mockCharacters}
        relationships={mockRelationships}
      />
    );

    expect(Network).toHaveBeenCalledWith(
      expect.any(HTMLDivElement),
      {
        nodes: expect.arrayContaining([
          expect.objectContaining({
            id: '1',
            label: 'Character 1',
            title: 'Character 1\nProtagonist',
          }),
        ]),
        edges: expect.arrayContaining([
          expect.objectContaining({
            from: '1',
            to: '2',
            label: 'Rivalry',
          }),
        ]),
      },
      expect.any(Object)
    );
  });

  it('applies custom height', () => {
    const { container } = render(
      <RelationshipChart
        characters={mockCharacters}
        relationships={mockRelationships}
        height={600}
      />
    );
    expect(container.querySelector('.relationship-chart')).toHaveStyle({
      height: '600px',
    });
  });

  it('applies custom className', () => {
    const { container } = render(
      <RelationshipChart
        characters={mockCharacters}
        relationships={mockRelationships}
        className="custom-class"
      />
    );
    expect(container.querySelector('.relationship-chart')).toHaveClass(
      'custom-class'
    );
  });

  it('sets up click handler when onNodeClick is provided', () => {
    const handleNodeClick = jest.fn();
    render(
      <RelationshipChart
        characters={mockCharacters}
        relationships={mockRelationships}
        onNodeClick={handleNodeClick}
      />
    );

    expect(mockOn).toHaveBeenCalledWith('click', expect.any(Function));

    // Simulate network click event
    const clickHandler = mockOn.mock.calls[0][1];
    clickHandler({ nodes: ['1'] });
    expect(handleNodeClick).toHaveBeenCalledWith('1');
  });

  it('does not set up click handler when onNodeClick is not provided', () => {
    render(
      <RelationshipChart
        characters={mockCharacters}
        relationships={mockRelationships}
      />
    );

    expect(mockOn).not.toHaveBeenCalled();
  });

  it('cleans up network on unmount', () => {
    const { unmount } = render(
      <RelationshipChart
        characters={mockCharacters}
        relationships={mockRelationships}
      />
    );

    unmount();
    expect(mockDestroy).toHaveBeenCalled();
  });

  it('handles empty data gracefully', () => {
    render(<RelationshipChart characters={[]} relationships={[]} />);

    expect(Network).toHaveBeenCalledWith(
      expect.any(HTMLDivElement),
      {
        nodes: [],
        edges: [],
      },
      expect.any(Object)
    );
  });
});
