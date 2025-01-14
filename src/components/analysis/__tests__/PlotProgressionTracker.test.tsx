import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { PlotProgressionTracker } from '../PlotProgressionTracker';

const mockMilestones = [
    {
        id: '1',
        title: 'Introduction',
        description: 'Main character introduction',
        timestamp: 0,
        type: 'character_moment' as const,
        importance: 1,
        impact: {
            plot: 0.3,
            character: 0.8,
            world: 0.1
        },
        relatedElements: {
            characters: ['John'],
            locations: ['Home'],
            themes: ['Identity']
        },
        status: 'completed' as const
    },
    {
        id: '2',
        title: 'Conflict',
        description: 'Main conflict revealed',
        timestamp: 50,
        type: 'plot_point' as const,
        importance: 1.2,
        impact: {
            plot: 0.9,
            character: 0.4,
            world: 0.6
        },
        relatedElements: {
            characters: ['John', 'Antagonist'],
            locations: ['City'],
            themes: ['Conflict', 'Power']
        },
        status: 'in_progress' as const
    }
];

const mockPhases = [
    {
        id: '1',
        title: 'Act 1',
        startTime: 0,
        endTime: 30,
        type: 'setup' as const,
        description: 'Setting up the story',
        goals: ['Introduce characters', 'Set the scene'],
        milestones: ['1'],
        progress: 1
    },
    {
        id: '2',
        title: 'Act 2',
        startTime: 30,
        endTime: 70,
        type: 'rising_action' as const,
        description: 'Building tension',
        goals: ['Develop conflict', 'Raise stakes'],
        milestones: ['2'],
        progress: 0.5
    }
];

describe('PlotProgressionTracker', () => {
    const mockOnMilestoneClick = jest.fn();
    const mockOnPhaseClick = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders without crashing', () => {
        render(
            <PlotProgressionTracker
                milestones={mockMilestones}
                phases={mockPhases}
                width={800}
                height={400}
            />
        );
        expect(screen.getByTestId('plot-progression-tracker')).toBeInTheDocument();
    });

    it('renders all milestones', () => {
        render(
            <PlotProgressionTracker
                milestones={mockMilestones}
                phases={mockPhases}
                width={800}
                height={400}
            />
        );
        const milestones = screen.getAllByTestId('milestone');
        expect(milestones).toHaveLength(mockMilestones.length);
    });

    it('renders all phases', () => {
        render(
            <PlotProgressionTracker
                milestones={mockMilestones}
                phases={mockPhases}
                width={800}
                height={400}
            />
        );
        const phases = screen.getAllByTestId('story-phase');
        expect(phases).toHaveLength(mockPhases.length);
    });

    it('calls onMilestoneClick when a milestone is clicked', () => {
        render(
            <PlotProgressionTracker
                milestones={mockMilestones}
                phases={mockPhases}
                width={800}
                height={400}
                onMilestoneClick={mockOnMilestoneClick}
            />
        );
        const milestone = screen.getAllByTestId('milestone')[0];
        fireEvent.click(milestone);
        expect(mockOnMilestoneClick).toHaveBeenCalledWith(mockMilestones[0]);
    });

    it('calls onPhaseClick when a phase is clicked', () => {
        render(
            <PlotProgressionTracker
                milestones={mockMilestones}
                phases={mockPhases}
                width={800}
                height={400}
                onPhaseClick={mockOnPhaseClick}
            />
        );
        const phase = screen.getAllByTestId('story-phase')[0];
        fireEvent.click(phase);
        expect(mockOnPhaseClick).toHaveBeenCalledWith(mockPhases[0]);
    });

    it('shows tooltip on milestone hover', async () => {
        render(
            <PlotProgressionTracker
                milestones={mockMilestones}
                phases={mockPhases}
                width={800}
                height={400}
            />
        );
        const milestone = screen.getAllByTestId('milestone')[0];
        fireEvent.mouseOver(milestone);
        const tooltip = await screen.findByTestId('tooltip');
        expect(tooltip).toBeVisible();
        expect(tooltip).toHaveTextContent(mockMilestones[0].title);
        expect(tooltip).toHaveTextContent(mockMilestones[0].description);
    });

    it('shows tooltip on phase hover', async () => {
        render(
            <PlotProgressionTracker
                milestones={mockMilestones}
                phases={mockPhases}
                width={800}
                height={400}
            />
        );
        const phase = screen.getAllByTestId('story-phase')[0];
        fireEvent.mouseOver(phase);
        const tooltip = await screen.findByTestId('tooltip');
        expect(tooltip).toBeVisible();
        expect(tooltip).toHaveTextContent(mockPhases[0].title);
        expect(tooltip).toHaveTextContent(mockPhases[0].description);
    });

    it('hides tooltip on mouseout', async () => {
        render(
            <PlotProgressionTracker
                milestones={mockMilestones}
                phases={mockPhases}
                width={800}
                height={400}
            />
        );
        const milestone = screen.getAllByTestId('milestone')[0];
        fireEvent.mouseOver(milestone);
        const tooltip = await screen.findByTestId('tooltip');
        fireEvent.mouseOut(milestone);
        expect(tooltip).not.toBeVisible();
    });

    it('highlights selected milestone', () => {
        render(
            <PlotProgressionTracker
                milestones={mockMilestones}
                phases={mockPhases}
                width={800}
                height={400}
                selectedMilestoneId={mockMilestones[0].id}
            />
        );
        const milestone = screen.getAllByTestId('milestone')[0];
        expect(milestone).toHaveClass('selected');
    });

    it('highlights selected phase', () => {
        render(
            <PlotProgressionTracker
                milestones={mockMilestones}
                phases={mockPhases}
                width={800}
                height={400}
                selectedPhaseId={mockPhases[0].id}
            />
        );
        const phase = screen.getAllByTestId('story-phase')[0];
        expect(phase).toHaveClass('selected');
    });

    it('shows impact visualization when showImpact is true', () => {
        render(
            <PlotProgressionTracker
                milestones={mockMilestones}
                phases={mockPhases}
                width={800}
                height={400}
                showImpact={true}
            />
        );
        const impactPaths = screen.getAllByTestId('impact-path');
        expect(impactPaths.length).toBeGreaterThan(0);
    });

    it('hides impact visualization when showImpact is false', () => {
        render(
            <PlotProgressionTracker
                milestones={mockMilestones}
                phases={mockPhases}
                width={800}
                height={400}
                showImpact={false}
            />
        );
        const impactPaths = screen.queryAllByTestId('impact-path');
        expect(impactPaths).toHaveLength(0);
    });
}); 