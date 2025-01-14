import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import { CharacterTimeline, Interaction } from '../CharacterTimeline';

// Mock data for testing
const mockCharacters = [
    {
        id: 'char1',
        name: 'Character 1',
        color: '#4299e1',
        group: 'Group A'
    },
    {
        id: 'char2',
        name: 'Character 2',
        color: '#48bb78',
        group: 'Group A'
    },
    {
        id: 'char3',
        name: 'Character 3',
        color: '#ed8936',
        group: 'Group B'
    }
];

const mockInteractions: Interaction[] = [
    {
        id: 'int1',
        characters: ['char1', 'char2'],
        type: 'friendship',
        timestamp: 10,
        description: 'Interaction 1',
        intensity: 0.8,
        location: 'Location 1',
        context: 'Context 1'
    },
    {
        id: 'int2',
        characters: ['char2', 'char3'],
        type: 'conflict',
        timestamp: 20,
        description: 'Interaction 2',
        intensity: 0.6,
        location: 'Location 2',
        context: 'Context 2'
    },
    {
        id: 'int3',
        characters: ['char1', 'char3'],
        type: 'alliance',
        timestamp: 30,
        description: 'Interaction 3',
        intensity: 0.7,
        location: 'Location 3',
        context: 'Context 3'
    }
];

// Mock D3 zoom behavior
jest.mock('d3', () => ({
    ...jest.requireActual('d3'),
    zoom: () => ({
        scaleExtent: () => ({
            extent: () => ({
                on: () => ({})
            })
        })
    })
}));

describe('CharacterTimeline', () => {
    it('renders without crashing', () => {
        const { container } = render(
            <CharacterTimeline
                interactions={mockInteractions}
                characters={mockCharacters}
            />
        );
        expect(container.querySelector('svg')).toBeInTheDocument();
    });

    it('renders correct number of interaction lines', () => {
        const { container } = render(
            <CharacterTimeline
                interactions={mockInteractions}
                characters={mockCharacters}
            />
        );
        
        const lines = container.querySelectorAll('.interaction-line');
        expect(lines).toHaveLength(mockInteractions.length);
    });

    it('renders correct number of character markers', () => {
        const { container } = render(
            <CharacterTimeline
                interactions={mockInteractions}
                characters={mockCharacters}
            />
        );
        
        const markers = container.querySelectorAll('.character-marker');
        // Each interaction creates two markers (one for each character)
        expect(markers).toHaveLength(mockInteractions.length * 2);
    });

    it('filters interactions by type', () => {
        const { container } = render(
            <CharacterTimeline
                interactions={mockInteractions}
                characters={mockCharacters}
                selectedTypes={['friendship']}
            />
        );
        
        const lines = container.querySelectorAll('.interaction-line');
        expect(lines).toHaveLength(1); // Only friendship interaction
    });

    it('filters interactions by time range', () => {
        const { container } = render(
            <CharacterTimeline
                interactions={mockInteractions}
                characters={mockCharacters}
                timeRange={{ start: 15, end: 25 }}
            />
        );
        
        const lines = container.querySelectorAll('.interaction-line');
        expect(lines).toHaveLength(1); // Only interaction within time range
    });

    it('shows character groups when enabled', () => {
        const { container } = render(
            <CharacterTimeline
                interactions={mockInteractions}
                characters={mockCharacters}
                showGroups={true}
            />
        );
        
        const groups = container.querySelectorAll('.character-group');
        const groupLabels = container.querySelectorAll('.group-label');
        expect(groups).toHaveLength(2); // Group A and Group B
        expect(groupLabels).toHaveLength(2);
    });

    it('calls onInteractionClick when an interaction is clicked', () => {
        const onInteractionClick = jest.fn();
        const { container } = render(
            <CharacterTimeline
                interactions={mockInteractions}
                characters={mockCharacters}
                onInteractionClick={onInteractionClick}
            />
        );
        
        const line = container.querySelector('.interaction-line') as HTMLElement;
        fireEvent.click(line);
        
        expect(onInteractionClick).toHaveBeenCalledWith(mockInteractions[0]);
    });

    it('shows tooltip on interaction hover', () => {
        const { container } = render(
            <CharacterTimeline
                interactions={mockInteractions}
                characters={mockCharacters}
            />
        );
        
        const line = container.querySelector('.interaction-line') as HTMLElement;
        fireEvent.mouseEnter(line);
        
        const tooltip = container.querySelector('.tooltip');
        expect(tooltip).toBeInTheDocument();
        expect(tooltip?.textContent).toContain(mockInteractions[0].description);
        expect(tooltip?.textContent).toContain(mockInteractions[0].location);
        expect(tooltip?.textContent).toContain(mockInteractions[0].context);
    });

    it('hides tooltip on interaction mouse out', () => {
        const { container } = render(
            <CharacterTimeline
                interactions={mockInteractions}
                characters={mockCharacters}
            />
        );
        
        const line = container.querySelector('.interaction-line') as HTMLElement;
        fireEvent.mouseEnter(line);
        fireEvent.mouseLeave(line);
        
        const tooltip = container.querySelector('.tooltip');
        expect(tooltip).toHaveStyle({ opacity: '0' });
    });

    it('renders with custom dimensions', () => {
        const customWidth = 1000;
        const customHeight = 800;
        
        const { container } = render(
            <CharacterTimeline
                interactions={mockInteractions}
                characters={mockCharacters}
                width={customWidth}
                height={customHeight}
            />
        );
        
        const svg = container.querySelector('svg');
        expect(svg).toHaveAttribute('width', customWidth.toString());
        expect(svg).toHaveAttribute('height', customHeight.toString());
    });

    it('renders correct interaction colors', () => {
        const { container } = render(
            <CharacterTimeline
                interactions={mockInteractions}
                characters={mockCharacters}
            />
        );
        
        const lines = container.querySelectorAll('.interaction-line');
        expect(lines[0]).toHaveAttribute('stroke', '#4299e1'); // friendship color
        expect(lines[1]).toHaveAttribute('stroke', '#e53e3e'); // conflict color
        expect(lines[2]).toHaveAttribute('stroke', '#38a169'); // alliance color
    });

    it('renders correct interaction intensities', () => {
        const { container } = render(
            <CharacterTimeline
                interactions={mockInteractions}
                characters={mockCharacters}
            />
        );
        
        const lines = container.querySelectorAll('.interaction-line');
        expect(lines[0]).toHaveAttribute('stroke-width', (mockInteractions[0].intensity * 3).toString());
        expect(lines[1]).toHaveAttribute('stroke-width', (mockInteractions[1].intensity * 3).toString());
        expect(lines[2]).toHaveAttribute('stroke-width', (mockInteractions[2].intensity * 3).toString());
    });
}); 