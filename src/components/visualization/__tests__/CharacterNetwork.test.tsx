import { vi } from 'vitest';
import { render, within } from '../../../test-utils';
import { CharacterNetwork } from '../CharacterNetwork';

const mockCharacters = [
  {
    id: '1',
    name: 'John Doe',
    type: 'main',
    salience: 0.8,
  },
  {
    id: '2',
    name: 'Jane Smith',
    type: 'supporting',
    salience: 0.6,
  },
];

const mockRelationships = [
  {
    id: 'rel1',
    from: '1',
    to: '2',
    type: 'friend',
    strength: 0.7,
  },
];

describe('CharacterNetwork', () => {
  const mockOnCharacterSelect = vi.fn();

  beforeEach(() => {
    mockOnCharacterSelect.mockClear();
  });

  it('renders without crashing', () => {
    const { container } = render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
        onCharacterSelect={mockOnCharacterSelect}
      />
    );

    const network = within(container).getByTestId('character-network');
    expect(network).toBeInTheDocument();
  });

  it('applies custom dimensions', () => {
    const customHeight = '400px';
    const customWidth = '800px';

    const { container } = render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
        height={customHeight}
        width={customWidth}
      />
    );

    const network = within(container).getByTestId('character-network');
    expect(network).toHaveStyle({
      height: customHeight,
      width: customWidth,
    });
  });

  it('handles empty data gracefully', () => {
    const { container } = render(
      <CharacterNetwork characters={[]} relationships={[]} />
    );

    const network = within(container).getByTestId('character-network');
    expect(network).toBeInTheDocument();
  });

  // Note: Network interaction tests would typically be covered by e2e tests
  // due to the complexity of simulating vis-network events
});
