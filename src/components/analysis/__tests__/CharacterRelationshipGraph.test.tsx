import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { CharacterRelationshipGraph } from '../CharacterRelationshipGraph';

// Mock ReactFlow as it requires a complex setup in tests
jest.mock('reactflow', () => ({
    __esModule: true,
    default: ({ children, nodes, edges, onNodeClick }: any) => (
        <div data-testid="mock-react-flow">
            {nodes.map((node: any) => (
                <div
                    key={node.id}
                    data-testid={`node-${node.id}`}
                    onClick={(e) => onNodeClick(e, node)}
                >
                    {node.data.name}
                </div>
            ))}
            {edges.map((edge: any) => (
                <div key={edge.id} data-testid={`edge-${edge.id}`}>
                    {edge.label}
                </div>
            ))}
            {children}
        </div>
    )),
    Background: () => <div data-testid="mock-background" />,
    Controls: () => <div data-testid="mock-controls" />,
    MiniMap: () => <div data-testid="mock-minimap" />,
    useNodesState: () => [[], jest.fn(), jest.fn()],
    useEdgesState: () => [[], jest.fn(), jest.fn()],
}));

describe('CharacterRelationshipGraph', () => {
    const mockCharacters = [
        {
            id: 'char1',
            name: 'Character 1',
            mentions: [{ start: 0, end: 10, context: 'test' }],
            traits: [],
            relationships: [],
            importance: 0.8,
            firstAppearance: 0,
            lastAppearance: 100
        },
        {
            id: 'char2',
            name: 'Character 2',
            mentions: [{ start: 20, end: 30, context: 'test' }],
            traits: [],
            relationships: [],
            importance: 0.6,
            firstAppearance: 20,
            lastAppearance: 200
        }
    ];

    const mockRelationships = [
        {
            sourceCharacterId: 'char1',
            targetCharacterId: 'char2',
            type: 'friend',
            strength: 0.7,
            evidence: [{ context: 'test', confidence: 0.8 }]
        }
    ];

    it('renders without crashing', () => {
        render(
            <CharacterRelationshipGraph
                characters={mockCharacters}
                relationships={mockRelationships}
            />
        );
        expect(screen.getByTestId('mock-react-flow')).toBeInTheDocument();
    });

    it('renders all characters as nodes', () => {
        render(
            <CharacterRelationshipGraph
                characters={mockCharacters}
                relationships={mockRelationships}
            />
        );
        
        mockCharacters.forEach(char => {
            expect(screen.getByTestId(`node-${char.id}`)).toBeInTheDocument();
            expect(screen.getByText(char.name)).toBeInTheDocument();
        });
    });

    it('renders relationships as edges', () => {
        render(
            <CharacterRelationshipGraph
                characters={mockCharacters}
                relationships={mockRelationships}
            />
        );
        
        mockRelationships.forEach((_, index) => {
            expect(screen.getByTestId(`edge-edge-${index}`)).toBeInTheDocument();
        });
    });

    it('calls onNodeClick when a node is clicked', () => {
        const mockOnNodeClick = jest.fn();
        render(
            <CharacterRelationshipGraph
                characters={mockCharacters}
                relationships={mockRelationships}
                onNodeClick={mockOnNodeClick}
            />
        );
        
        fireEvent.click(screen.getByTestId('node-char1'));
        expect(mockOnNodeClick).toHaveBeenCalledWith(mockCharacters[0]);
    });

    it('renders graph controls', () => {
        render(
            <CharacterRelationshipGraph
                characters={mockCharacters}
                relationships={mockRelationships}
            />
        );
        
        expect(screen.getByTestId('mock-background')).toBeInTheDocument();
        expect(screen.getByTestId('mock-controls')).toBeInTheDocument();
        expect(screen.getByTestId('mock-minimap')).toBeInTheDocument();
    });
}); 