import React from 'react';
import type {
  ChartOptions,
  ChartEvent,
  ActiveElement,
  Chart as ChartJS,
} from 'chart.js';
import {
  Chart,
  registerables,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import { styled } from '@mui/material/styles';
import { Card } from '../common/Card';
import { NarrativeAnalysisData } from '@/types/analysis';

Chart.register(...registerables);

export interface ThemeDistributionProps {
  data: NarrativeAnalysisData;
  height?: string;
  onThemeClick?: (theme: string) => void;
}

const ThemeContainer = styled('div')({
  width: '100%',
  height: '100%',
  minHeight: '400px',
  position: 'relative',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
});

const themeColors = [
  'rgba(33, 150, 243, 0.6)',   // Blue
  'rgba(76, 175, 80, 0.6)',    // Green
  'rgba(244, 67, 54, 0.6)',    // Red
  'rgba(156, 39, 176, 0.6)',   // Purple
  'rgba(255, 152, 0, 0.6)',    // Orange
  'rgba(233, 30, 99, 0.6)',    // Pink
  'rgba(0, 188, 212, 0.6)',    // Cyan
  'rgba(205, 220, 57, 0.6)',   // Lime
];

interface TooltipContext {
  dataset: {
    label: string;
  };
  raw: number;
}

export const ThemeDistribution: React.FC<ThemeDistributionProps> = ({
  data,
  height = '400px',
  onThemeClick,
}) => {
  const options: ChartOptions<'radar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        titleColor: '#000',
        bodyColor: '#666',
        borderColor: '#ddd',
        borderWidth: 1,
        padding: 12,
        boxPadding: 6,
        usePointStyle: true,
        callbacks: {
          label: (context: TooltipContext) => {
            const label = context.dataset.label || '';
            const value = context.raw as number;
            return `${label}: ${(value * 100).toFixed(1)}%`;
          },
        },
      },
    },
    scales: {
      r: {
        min: 0,
        max: 1,
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        angleLines: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        pointLabels: {
          font: {
            size: 12,
          },
        },
        ticks: {
          stepSize: 0.2,
          callback: (value: number) => `${(value * 100).toFixed(0)}%`,
        },
      },
    },
    onClick: (event: ChartEvent, elements: ActiveElement[], chart: ChartJS) => {
      if (elements.length > 0 && onThemeClick) {
        const element = elements[0];
        const theme = Object.keys(themeProminence)[element.index];
        onThemeClick(theme);
      }
    },
  };

  // Calculate theme prominence based on their occurrence in arcs
  const themeProminence = data.themes.reduce<Record<string, number>>(
    (acc, theme) => {
      const occurrences = data.arcs.filter((arc) =>
        arc.points.some((point) =>
          point.description.toLowerCase().includes(theme.toLowerCase())
        )
      ).length;
      acc[theme] = occurrences / data.arcs.length;
      return acc;
    },
    {}
  );

  const chartData = {
    labels: Object.keys(themeProminence),
    datasets: [
      {
        label: 'Theme Distribution',
        data: Object.values(themeProminence),
        backgroundColor: themeColors[0],
        borderColor: themeColors[0].replace('0.6', '1'),
        borderWidth: 2,
        pointBackgroundColor: themeColors[0].replace('0.6', '1'),
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: themeColors[0].replace('0.6', '1'),
      },
    ],
  };

  return (
    <Card
      title="Theme Distribution"
      subtitle="Radar visualization of thematic elements"
      sx={{ height }}
    >
      <ThemeContainer>
        <Radar data={chartData} options={options} />
      </ThemeContainer>
    </Card>
  );
}; 