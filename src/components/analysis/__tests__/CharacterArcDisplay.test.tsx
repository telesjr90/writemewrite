import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { CharacterArcDisplay } from '../CharacterArcDisplay';

const mockCharacters = [
    {
        id: '1',
        name: 'John',
        description: 'Main character',
        arc: [
            {
                timestamp: 0,
                emotionalState: 0,
                motivation: 'Find purpose',
                conflict: 'Internal struggle',
                relationships: [
                    {
                        characterId: '2',
                        strength: 0.8,
                        type: 'ally' as const
                    }
                ],
                development: {
                    physical: 0.5,
                    emotional: 0.3,
                    social: 0.6,
                    intellectual: 0.4
                },
                goals: [
                    {
                        id: '1',
                        description: 'Overcome fear',
                        progress: 0.2,
                        status: 'active' as const
                    }
                ]
            },
            {
                timestamp: 50,
                emotionalState: 0.5,
                motivation: 'Protect others',
                conflict: 'External threat',
                relationships: [
                    {
                        characterId: '2',
                        strength: 0.9,
                        type: 'ally' as const
                    }
                ],
                development: {
                    physical: 0.7,
                    emotional: 0.6,
                    social: 0.8,
                    intellectual: 0.6
                },
                goals: [
                    {
                        id: '1',
                        description: 'Overcome fear',
                        progress: 0.8,
                        status: 'completed' as const
                    }
                ]
            }
        ],
        traits: [
            {
                name: 'Courage',
                value: 0.7,
                evolution: [
                    {
                        timestamp: 0,
                        value: 0.3
                    },
                    {
                        timestamp: 50,
                        value: 0.7
                    }
                ]
            }
        ]
    },
    {
        id: '2',
        name: 'Sarah',
        description: 'Supporting character',
        arc: [
            {
                timestamp: 0,
                emotionalState: 0.2,
                motivation: 'Help others',
                conflict: 'Trust issues',
                relationships: [
                    {
                        characterId: '1',
                        strength: 0.7,
                        type: 'ally' as const
                    }
                ],
                development: {
                    physical: 0.4,
                    emotional: 0.5,
                    social: 0.7,
                    intellectual: 0.6
                },
                goals: [
                    {
                        id: '2',
                        description: 'Build trust',
                        progress: 0.4,
                        status: 'in_progress' as const
                    }
                ]
            },
            {
                timestamp: 50,
                emotionalState: 0.8,
                motivation: 'Lead others',
                conflict: 'Leadership burden',
                relationships: [
                    {
                        characterId: '1',
                        strength: 0.9,
                        type: 'ally' as const
                    }
                ],
                development: {
                    physical: 0.5,
                    emotional: 0.8,
                    social: 0.9,
                    intellectual: 0.7
                },
                goals: [
                    {
                        id: '2',
                        description: 'Build trust',
                        progress: 0.9,
                        status: 'completed' as const
                    }
                ]
            }
        ],
        traits: [
            {
                name: 'Leadership',
                value: 0.8,
                evolution: [
                    {
                        timestamp: 0,
                        value: 0.4
                    },
                    {
                        timestamp: 50,
                        value: 0.8
                    }
                ]
            }
        ]
    }
];

describe('CharacterArcDisplay', () => {
    const mockOnCharacterClick = jest.fn();
    const mockOnTimelinePointClick = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders without crashing', () => {
        render(
            <CharacterArcDisplay
                characters={mockCharacters}
                width={800}
                height={400}
            />
        );
        expect(screen.getByTestId('character-arc-display')).toBeInTheDocument();
    });

    it('renders all character arcs', () => {
        render(
            <CharacterArcDisplay
                characters={mockCharacters}
                width={800}
                height={400}
            />
        );
        const characterArcs = screen.getAllByTestId('character-arc');
        expect(characterArcs).toHaveLength(mockCharacters.length);
    });

    it('calls onCharacterClick when a character label is clicked', () => {
        render(
            <CharacterArcDisplay
                characters={mockCharacters}
                width={800}
                height={400}
                onCharacterClick={mockOnCharacterClick}
            />
        );
        const characterLabels = screen.getAllByText(/John|Sarah/);
        fireEvent.click(characterLabels[0]);
        expect(mockOnCharacterClick).toHaveBeenCalledWith(mockCharacters[0]);
    });

    it('calls onTimelinePointClick when a timeline point is clicked', () => {
        render(
            <CharacterArcDisplay
                characters={mockCharacters}
                width={800}
                height={400}
                onTimelinePointClick={mockOnTimelinePointClick}
            />
        );
        const timelinePoints = screen.getAllByTestId('timeline-point');
        fireEvent.click(timelinePoints[0]);
        expect(mockOnTimelinePointClick).toHaveBeenCalledWith(mockCharacters[0], mockCharacters[0].arc[0].timestamp);
    });

    it('shows tooltip on timeline point hover', async () => {
        render(
            <CharacterArcDisplay
                characters={mockCharacters}
                width={800}
                height={400}
            />
        );
        const timelinePoint = screen.getAllByTestId('timeline-point')[0];
        fireEvent.mouseOver(timelinePoint);
        const tooltip = await screen.findByTestId('tooltip');
        expect(tooltip).toBeVisible();
        expect(tooltip).toHaveTextContent(mockCharacters[0].name);
        expect(tooltip).toHaveTextContent(mockCharacters[0].arc[0].motivation);
    });

    it('hides tooltip on timeline point mouseout', async () => {
        render(
            <CharacterArcDisplay
                characters={mockCharacters}
                width={800}
                height={400}
            />
        );
        const timelinePoint = screen.getAllByTestId('timeline-point')[0];
        fireEvent.mouseOver(timelinePoint);
        const tooltip = await screen.findByTestId('tooltip');
        fireEvent.mouseOut(timelinePoint);
        expect(tooltip).not.toBeVisible();
    });

    it('highlights selected character', () => {
        render(
            <CharacterArcDisplay
                characters={mockCharacters}
                width={800}
                height={400}
                selectedCharacterId={mockCharacters[0].id}
            />
        );
        const characterArc = screen.getAllByTestId('character-arc')[0];
        expect(characterArc).toHaveClass('selected');
    });

    it('shows development indicators when showTraits is true', () => {
        render(
            <CharacterArcDisplay
                characters={mockCharacters}
                width={800}
                height={400}
                showTraits={true}
            />
        );
        const developmentIndicators = screen.getAllByTestId('development-indicator');
        expect(developmentIndicators.length).toBeGreaterThan(0);
    });

    it('hides development indicators when showTraits is false', () => {
        render(
            <CharacterArcDisplay
                characters={mockCharacters}
                width={800}
                height={400}
                showTraits={false}
            />
        );
        const developmentIndicators = screen.queryAllByTestId('development-indicator');
        expect(developmentIndicators).toHaveLength(0);
    });

    it('shows relationship lines when showRelationships is true', () => {
        render(
            <CharacterArcDisplay
                characters={mockCharacters}
                width={800}
                height={400}
                showRelationships={true}
            />
        );
        const relationshipLines = screen.getAllByTestId('relationship-line');
        expect(relationshipLines.length).toBeGreaterThan(0);
    });

    it('hides relationship lines when showRelationships is false', () => {
        render(
            <CharacterArcDisplay
                characters={mockCharacters}
                width={800}
                height={400}
                showRelationships={false}
            />
        );
        const relationshipLines = screen.queryAllByTestId('relationship-line');
        expect(relationshipLines).toHaveLength(0);
    });
}); 