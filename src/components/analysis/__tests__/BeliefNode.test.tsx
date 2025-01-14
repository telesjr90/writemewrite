import React from 'react';
import { render, screen } from '@testing-library/react';
import BeliefNode from '../BeliefNode';
import { Belief } from '../../../types/belief-system';

// Mock ReactFlow's Handle component
jest.mock('reactflow', () => ({
    Handle: () => null,
    Position: {
        Top: 'top',
        Bottom: 'bottom'
    }
}));

const mockBelief: Belief = {
    id: '1',
    statement: 'Test belief',
    type: 'core',
    confidence: 0.8,
    evidence: [
        {
            id: '1',
            context: 'Test context',
            position: {
                start: 0,
                end: 10
            },
            type: 'direct',
            confidence: 0.9,
            source: 'text'
        },
        {
            id: '2',
            context: 'Test context 2',
            position: {
                start: 20,
                end: 30
            },
            type: 'indirect',
            confidence: 0.7,
            source: 'text'
        }
    ],
    impacts: [],
    relatedBeliefs: [],
    changes: [],
    metadata: {
        firstMention: Date.now(),
        lastMention: Date.now(),
        frequency: 2,
        strength: 0.8
    }
};

describe('BeliefNode', () => {
    it('renders belief statement', () => {
        render(
            <BeliefNode
                data={{ belief: mockBelief }}
                selected={false}
            />
        );

        expect(screen.getByText(mockBelief.statement)).toBeInTheDocument();
    });

    it('renders belief type', () => {
        render(
            <BeliefNode
                data={{ belief: mockBelief }}
                selected={false}
            />
        );

        expect(screen.getByText(mockBelief.type)).toBeInTheDocument();
    });

    it('renders confidence score', () => {
        render(
            <BeliefNode
                data={{ belief: mockBelief }}
                selected={false}
            />
        );

        expect(screen.getByText('80.0%')).toBeInTheDocument();
    });

    it('renders metadata', () => {
        render(
            <BeliefNode
                data={{ belief: mockBelief }}
                selected={false}
            />
        );

        expect(screen.getByText('Frequency:')).toBeInTheDocument();
        expect(screen.getByText('2')).toBeInTheDocument();
        expect(screen.getByText('Strength:')).toBeInTheDocument();
        expect(screen.getByText('80.0%')).toBeInTheDocument();
    });

    it('renders evidence section', () => {
        render(
            <BeliefNode
                data={{ belief: mockBelief }}
                selected={false}
            />
        );

        expect(screen.getByText('Evidence')).toBeInTheDocument();
        expect(screen.getByText('direct')).toBeInTheDocument();
        expect(screen.getByText('90.0%')).toBeInTheDocument();
        expect(screen.getByText('indirect')).toBeInTheDocument();
        expect(screen.getByText('70.0%')).toBeInTheDocument();
    });

    it('applies selected class when selected', () => {
        const { container } = render(
            <BeliefNode
                data={{ belief: mockBelief }}
                selected={true}
            />
        );

        expect(container.firstChild).toHaveClass('selected');
    });

    it('applies belief type class', () => {
        const { container } = render(
            <BeliefNode
                data={{ belief: mockBelief }}
                selected={false}
            />
        );

        expect(container.firstChild).toHaveClass('core');
    });

    it('shows more evidence indicator when there are more than 2 pieces of evidence', () => {
        const beliefWithMoreEvidence = {
            ...mockBelief,
            evidence: [
                ...mockBelief.evidence,
                {
                    id: '3',
                    context: 'Test context 3',
                    position: {
                        start: 40,
                        end: 50
                    },
                    type: 'implied',
                    confidence: 0.6,
                    source: 'text'
                }
            ]
        };

        render(
            <BeliefNode
                data={{ belief: beliefWithMoreEvidence }}
                selected={false}
            />
        );

        expect(screen.getByText('+1 more')).toBeInTheDocument();
    });

    it('does not show evidence section when there is no evidence', () => {
        const beliefWithoutEvidence = {
            ...mockBelief,
            evidence: []
        };

        render(
            <BeliefNode
                data={{ belief: beliefWithoutEvidence }}
                selected={false}
            />
        );

        expect(screen.queryByText('Evidence')).not.toBeInTheDocument();
    });
}); 