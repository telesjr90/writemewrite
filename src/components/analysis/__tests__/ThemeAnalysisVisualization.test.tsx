import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeAnalysisVisualization } from '../ThemeAnalysisVisualization';

const mockThemes = [
    {
        id: '1',
        name: 'Redemption',
        description: 'The journey of redemption',
        category: 'Character Development',
        occurrences: [
            {
                timestamp: 0,
                intensity: 0.3,
                context: 'Initial struggle',
                relatedElements: {
                    characters: ['John'],
                    locations: ['Home'],
                    events: ['Conflict']
                }
            },
            {
                timestamp: 50,
                intensity: 0.8,
                context: 'Turning point',
                relatedElements: {
                    characters: ['John', 'Sarah'],
                    locations: ['City'],
                    events: ['Resolution']
                }
            }
        ],
        relationships: [
            {
                themeId: '2',
                strength: 0.7,
                type: 'reinforcing' as const
            }
        ],
        sentiment: {
            positive: 0.6,
            negative: 0.3,
            neutral: 0.1
        }
    },
    {
        id: '2',
        name: 'Sacrifice',
        description: 'The cost of sacrifice',
        category: 'Moral Choices',
        occurrences: [
            {
                timestamp: 25,
                intensity: 0.5,
                context: 'Difficult choice',
                relatedElements: {
                    characters: ['Sarah'],
                    locations: ['Temple'],
                    events: ['Decision']
                }
            },
            {
                timestamp: 75,
                intensity: 0.9,
                context: 'Ultimate sacrifice',
                relatedElements: {
                    characters: ['Sarah', 'John'],
                    locations: ['Battlefield'],
                    events: ['Climax']
                }
            }
        ],
        relationships: [
            {
                themeId: '1',
                strength: 0.7,
                type: 'complementary' as const
            }
        ],
        sentiment: {
            positive: 0.4,
            negative: 0.5,
            neutral: 0.1
        }
    }
];

describe('ThemeAnalysisVisualization', () => {
    const mockOnThemeClick = jest.fn();
    const mockOnOccurrenceClick = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders without crashing', () => {
        render(
            <ThemeAnalysisVisualization
                themes={mockThemes}
                width={800}
                height={400}
            />
        );
        expect(screen.getByTestId('theme-analysis-visualization')).toBeInTheDocument();
    });

    it('renders all theme rows', () => {
        render(
            <ThemeAnalysisVisualization
                themes={mockThemes}
                width={800}
                height={400}
            />
        );
        const themeRows = screen.getAllByTestId('theme-row');
        expect(themeRows).toHaveLength(mockThemes.length);
    });

    it('renders heat map cells for each theme', () => {
        render(
            <ThemeAnalysisVisualization
                themes={mockThemes}
                width={800}
                height={400}
            />
        );
        const heatMapCells = screen.getAllByTestId('heat-map-cell');
        expect(heatMapCells.length).toBeGreaterThan(0);
    });

    it('calls onThemeClick when a theme label is clicked', () => {
        render(
            <ThemeAnalysisVisualization
                themes={mockThemes}
                width={800}
                height={400}
                onThemeClick={mockOnThemeClick}
            />
        );
        const themeLabels = screen.getAllByText(/Redemption|Sacrifice/);
        fireEvent.click(themeLabels[0]);
        expect(mockOnThemeClick).toHaveBeenCalledWith(mockThemes[0]);
    });

    it('calls onOccurrenceClick when a heat map cell is clicked', () => {
        render(
            <ThemeAnalysisVisualization
                themes={mockThemes}
                width={800}
                height={400}
                onOccurrenceClick={mockOnOccurrenceClick}
            />
        );
        const heatMapCells = screen.getAllByTestId('heat-map-cell');
        fireEvent.click(heatMapCells[0]);
        expect(mockOnOccurrenceClick).toHaveBeenCalledWith(
            mockThemes[0],
            mockThemes[0].occurrences[0]
        );
    });

    it('shows tooltip on heat map cell hover', async () => {
        render(
            <ThemeAnalysisVisualization
                themes={mockThemes}
                width={800}
                height={400}
            />
        );
        const heatMapCell = screen.getAllByTestId('heat-map-cell')[0];
        fireEvent.mouseOver(heatMapCell);
        const tooltip = await screen.findByTestId('tooltip');
        expect(tooltip).toBeVisible();
        expect(tooltip).toHaveTextContent(mockThemes[0].name);
        expect(tooltip).toHaveTextContent(mockThemes[0].occurrences[0].context);
    });

    it('hides tooltip on heat map cell mouseout', async () => {
        render(
            <ThemeAnalysisVisualization
                themes={mockThemes}
                width={800}
                height={400}
            />
        );
        const heatMapCell = screen.getAllByTestId('heat-map-cell')[0];
        fireEvent.mouseOver(heatMapCell);
        const tooltip = await screen.findByTestId('tooltip');
        fireEvent.mouseOut(heatMapCell);
        expect(tooltip).not.toBeVisible();
    });

    it('highlights selected theme', () => {
        render(
            <ThemeAnalysisVisualization
                themes={mockThemes}
                width={800}
                height={400}
                selectedThemeId={mockThemes[0].id}
            />
        );
        const themeRow = screen.getAllByTestId('theme-row')[0];
        expect(themeRow).toHaveClass('selected');
    });

    it('shows relationship lines when showRelationships is true', () => {
        render(
            <ThemeAnalysisVisualization
                themes={mockThemes}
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
            <ThemeAnalysisVisualization
                themes={mockThemes}
                width={800}
                height={400}
                showRelationships={false}
            />
        );
        const relationshipLines = screen.queryAllByTestId('relationship-line');
        expect(relationshipLines).toHaveLength(0);
    });

    it('respects custom time range when provided', () => {
        const timeRange: [number, number] = [25, 75];
        render(
            <ThemeAnalysisVisualization
                themes={mockThemes}
                width={800}
                height={400}
                timeRange={timeRange}
            />
        );
        const heatMapCells = screen.getAllByTestId('heat-map-cell');
        expect(heatMapCells.length).toBeGreaterThan(0);
    });

    it('renders legend elements', () => {
        render(
            <ThemeAnalysisVisualization
                themes={mockThemes}
                width={800}
                height={400}
                showRelationships={true}
            />
        );
        expect(screen.getByText('Theme Intensity')).toBeInTheDocument();
        expect(screen.getByText('Reinforcing')).toBeInTheDocument();
        expect(screen.getByText('Contrasting')).toBeInTheDocument();
        expect(screen.getByText('Complementary')).toBeInTheDocument();
    });
}); 