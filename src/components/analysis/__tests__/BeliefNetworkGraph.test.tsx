import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import { BeliefNetworkGraph } from '../BeliefNetworkGraph';
import { Belief, BeliefRelation, Evidence, Impact } from '../../../types/belief-system';

// Mock evidence and impacts
const mockEvidence: Evidence[] = [
    {
        id: 'e1',
        text: 'Evidence text 1',
        source: 'Source 1',
        confidence: 0.8
    },
    {
        id: 'e2',
        text: 'Evidence text 2',
        source: 'Source 2',
        confidence: 0.7
    }
];

const mockImpacts: Impact[] = [
    {
        id: 'i1',
        description: 'Impact 1',
        strength: 0.8
    },
    {
        id: 'i2',
        description: 'Impact 2',
        strength: 0.6
    }
];

// Mock data for testing
const mockBeliefs: Belief[] = [
    {
        id: '1',
        statement: 'Core belief 1',
        type: 'core',
        confidence: 0.8,
        evidence: [mockEvidence[0]],
        impacts: [mockImpacts[0]]
    },
    {
        id: '2',
        statement: 'Supporting belief 1',
        type: 'supporting',
        confidence: 0.6,
        evidence: [mockEvidence[1]],
        impacts: [mockImpacts[1]]
    }
];

const mockRelations: BeliefRelation[] = [
    {
        source: '1',
        target: '2',
        type: 'supports',
        strength: 0.7,
        evidence: [mockEvidence[0]]
    }
];

// Mock D3 zoom behavior
jest.mock('d3', () => ({
    ...jest.requireActual('d3'),
    zoom: () => ({
        scaleExtent: () => ({
            on: () => ({})
        })
    })
}));

describe('BeliefNetworkGraph', () => {
    it('renders without crashing', () => {
        const { container } = render(
            <BeliefNetworkGraph
                beliefs={mockBeliefs}
                relations={mockRelations}
            />
        );
        expect(container.querySelector('svg')).toBeInTheDocument();
    });

    it('renders correct number of nodes and links', () => {
        const { container } = render(
            <BeliefNetworkGraph
                beliefs={mockBeliefs}
                relations={mockRelations}
            />
        );
        
        const nodes = container.querySelectorAll('.belief-node');
        const links = container.querySelectorAll('.belief-link');
        
        expect(nodes).toHaveLength(mockBeliefs.length);
        expect(links).toHaveLength(mockRelations.length);
    });

    it('calls onBeliefClick when a node is clicked', () => {
        const onBeliefClick = jest.fn();
        const { container } = render(
            <BeliefNetworkGraph
                beliefs={mockBeliefs}
                relations={mockRelations}
                onBeliefClick={onBeliefClick}
            />
        );
        
        const node = container.querySelector('.belief-node') as HTMLElement;
        fireEvent.click(node);
        
        expect(onBeliefClick).toHaveBeenCalledWith(mockBeliefs[0]);
    });

    it('calls onRelationClick when a link is clicked', () => {
        const onRelationClick = jest.fn();
        const { container } = render(
            <BeliefNetworkGraph
                beliefs={mockBeliefs}
                relations={mockRelations}
                onRelationClick={onRelationClick}
            />
        );
        
        const link = container.querySelector('.belief-link') as HTMLElement;
        fireEvent.click(link);
        
        expect(onRelationClick).toHaveBeenCalledWith(mockRelations[0]);
    });

    it('shows tooltip on node hover', () => {
        const { container } = render(
            <BeliefNetworkGraph
                beliefs={mockBeliefs}
                relations={mockRelations}
            />
        );
        
        const node = container.querySelector('.belief-node') as HTMLElement;
        fireEvent.mouseOver(node);
        
        const tooltip = container.querySelector('.tooltip');
        expect(tooltip).toBeInTheDocument();
        expect(tooltip?.textContent).toContain(mockBeliefs[0].statement);
    });

    it('shows tooltip on link hover', () => {
        const { container } = render(
            <BeliefNetworkGraph
                beliefs={mockBeliefs}
                relations={mockRelations}
            />
        );
        
        const link = container.querySelector('.belief-link') as HTMLElement;
        fireEvent.mouseOver(link);
        
        const tooltip = container.querySelector('.tooltip');
        expect(tooltip).toBeInTheDocument();
        expect(tooltip?.textContent).toContain(mockRelations[0].type);
    });

    it('hides tooltip on mouse out', () => {
        const { container } = render(
            <BeliefNetworkGraph
                beliefs={mockBeliefs}
                relations={mockRelations}
            />
        );
        
        const node = container.querySelector('.belief-node') as HTMLElement;
        fireEvent.mouseOver(node);
        fireEvent.mouseOut(node);
        
        const tooltip = container.querySelector('.tooltip');
        expect(tooltip).toHaveStyle({ opacity: '0' });
    });

    it('renders with custom dimensions', () => {
        const customWidth = 1000;
        const customHeight = 800;
        
        const { container } = render(
            <BeliefNetworkGraph
                beliefs={mockBeliefs}
                relations={mockRelations}
                width={customWidth}
                height={customHeight}
            />
        );
        
        const svg = container.querySelector('svg');
        expect(svg).toHaveAttribute('width', customWidth.toString());
        expect(svg).toHaveAttribute('height', customHeight.toString());
    });

    it('renders confidence indicators correctly', () => {
        const { container } = render(
            <BeliefNetworkGraph
                beliefs={mockBeliefs}
                relations={mockRelations}
            />
        );
        
        const confidenceFills = container.querySelectorAll('.confidence-fill');
        expect(confidenceFills[0]).toHaveAttribute('width', '80'); // 0.8 * 100
        expect(confidenceFills[1]).toHaveAttribute('width', '60'); // 0.6 * 100
    });
}); 