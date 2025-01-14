import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { NarrativeNode } from '../NarrativeNode';

const mockStoryPoint = {
    id: '1',
    text: 'Test story point',
    type: 'goal',
    confidence: 0.8,
    metadata: {
        location: 'Chapter 1',
        impact: 'High'
    },
    evidence: [
        {
            text: 'Evidence 1',
            confidence: 0.7
        },
        {
            text: 'Evidence 2',
            confidence: 0.6
        }
    ]
};

describe('NarrativeNode', () => {
    it('renders story point text', () => {
        render(<NarrativeNode data={mockStoryPoint} />);
        expect(screen.getByText('Test story point')).toBeInTheDocument();
    });

    it('renders story point type', () => {
        render(<NarrativeNode data={mockStoryPoint} />);
        expect(screen.getByText('goal')).toBeInTheDocument();
    });

    it('renders confidence score', () => {
        render(<NarrativeNode data={mockStoryPoint} />);
        expect(screen.getByText('80%')).toBeInTheDocument();
    });

    it('renders metadata', () => {
        render(<NarrativeNode data={mockStoryPoint} />);
        expect(screen.getByText('location:')).toBeInTheDocument();
        expect(screen.getByText('Chapter 1')).toBeInTheDocument();
        expect(screen.getByText('impact:')).toBeInTheDocument();
        expect(screen.getByText('High')).toBeInTheDocument();
    });

    it('renders evidence section', () => {
        render(<NarrativeNode data={mockStoryPoint} />);
        expect(screen.getByText('Evidence')).toBeInTheDocument();
        expect(screen.getByText('Evidence 1')).toBeInTheDocument();
        expect(screen.getByText('Evidence 2')).toBeInTheDocument();
        expect(screen.getByText('70%')).toBeInTheDocument();
        expect(screen.getByText('60%')).toBeInTheDocument();
    });

    it('applies selected class when isSelected is true', () => {
        render(<NarrativeNode data={mockStoryPoint} isSelected={true} />);
        expect(screen.getByText('Test story point').closest('.narrative-node')).toHaveClass('selected');
    });

    it('does not apply selected class when isSelected is false', () => {
        render(<NarrativeNode data={mockStoryPoint} isSelected={false} />);
        expect(screen.getByText('Test story point').closest('.narrative-node')).not.toHaveClass('selected');
    });

    it('calls onClick handler when clicked', () => {
        const handleClick = jest.fn();
        render(<NarrativeNode data={mockStoryPoint} onClick={handleClick} />);
        fireEvent.click(screen.getByText('Test story point'));
        expect(handleClick).toHaveBeenCalled();
    });

    it('applies correct color based on story point type', () => {
        const { container } = render(<NarrativeNode data={mockStoryPoint} />);
        const node = container.querySelector('.narrative-node');
        expect(node).toHaveStyle({ '--type-color': 'var(--primary-color)' });
    });

    it('renders without metadata when not provided', () => {
        const storyPoint = { ...mockStoryPoint, metadata: undefined };
        render(<NarrativeNode data={storyPoint} />);
        expect(screen.queryByText('location:')).not.toBeInTheDocument();
    });

    it('renders without evidence when not provided', () => {
        const storyPoint = { ...mockStoryPoint, evidence: undefined };
        render(<NarrativeNode data={storyPoint} />);
        expect(screen.queryByText('Evidence')).not.toBeInTheDocument();
    });

    it('renders without evidence confidence when not provided', () => {
        const storyPoint = {
            ...mockStoryPoint,
            evidence: [{ text: 'Evidence 1' }]
        };
        render(<NarrativeNode data={storyPoint} />);
        expect(screen.queryByText('70%')).not.toBeInTheDocument();
    });

    it('applies correct color for different story point types', () => {
        const types = [
            { type: 'problem', color: 'var(--error-color)' },
            { type: 'solution', color: 'var(--success-color)' },
            { type: 'goal', color: 'var(--primary-color)' },
            { type: 'consequence', color: 'var(--warning-color)' },
            { type: 'requirement', color: 'var(--info-color)' },
            { type: 'forewarning', color: 'var(--warning-color)' },
            { type: 'catalyst', color: 'var(--accent-color)' },
            { type: 'inhibitor', color: 'var(--error-color)' }
        ];

        types.forEach(({ type, color }) => {
            const storyPoint = { ...mockStoryPoint, type };
            const { container } = render(<NarrativeNode data={storyPoint} />);
            const node = container.querySelector('.narrative-node');
            expect(node).toHaveStyle({ '--type-color': color });
        });
    });
}); 