import React, { useState, useCallback, useEffect } from 'react';
import { Chart, ChartData, ChartOptions, registerables } from 'chart.js';
import { Pie } from 'react-chartjs-2';

// Register Chart.js components
Chart.register(...registerables);

interface PatternType {
  type: 'thinking' | 'decision' | 'behavior';
  description: string;
}

interface PatternChartProps {
  patterns: PatternType[];
  onPatternTypeSelect?: (type: 'thinking' | 'decision' | 'behavior') => void;
}

interface PieChartData extends ChartData {
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor: string[];
    borderColor: string[];
    borderWidth: number;
    hoverBackgroundColor: string[];
  }>;
}

interface PieChartOptions extends ChartOptions {
  responsive: boolean;
  animation: {
    animateScale: boolean;
    animateRotate: boolean;
    duration: number;
  };
  plugins: {
    legend: {
      position: 'top';
      labels: {
        generateLabels: (chart: Chart) => Array<{
          text: string;
          fillStyle: string;
          strokeStyle: string;
          hidden: boolean;
          lineCap: string;
          lineWidth: number;
        }>;
      };
    };
    tooltip: {
      callbacks: {
        label: (context: { dataIndex: number }) => string[];
      };
    };
  };
}

export const PatternChart = ({ 
  patterns,
  onPatternTypeSelect 
}: PatternChartProps): React.ReactElement => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (focusedIndex === null) return;

    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        e.preventDefault();
        setFocusedIndex((prev: number | null) => (prev === null ? 0 : (prev + 1) % 3));
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        e.preventDefault();
        setFocusedIndex((prev: number | null) => (prev === null ? 2 : (prev - 1 + 3) % 3));
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        onPatternTypeSelect?.(
          ['thinking', 'decision', 'behavior'][focusedIndex] as 'thinking' | 'decision' | 'behavior'
        );
        break;
    }
  }, [focusedIndex, onPatternTypeSelect]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const data: PieChartData = {
    labels: ['Thinking', 'Decision', 'Behavior'],
    datasets: [
      {
        label: 'Pattern Types',
        data: [
          patterns.filter((p: PatternType) => p.type === 'thinking').length,
          patterns.filter((p: PatternType) => p.type === 'decision').length,
          patterns.filter((p: PatternType) => p.type === 'behavior').length,
        ],
        backgroundColor: [
          'rgba(54, 162, 235, 0.2)',
          'rgba(75, 192, 192, 0.2)',
          'rgba(153, 102, 255, 0.2)',
        ].map((color: string) => 
          activeIndex !== null ? color.replace('0.2', '0.4') : color
        ),
        borderColor: [
          'rgba(54, 162, 235, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
        ],
        borderWidth: activeIndex !== null ? 2 : 1,
        hoverBackgroundColor: [
          'rgba(54, 162, 235, 0.4)',
          'rgba(75, 192, 192, 0.4)',
          'rgba(153, 102, 255, 0.4)',
        ],
      },
    ],
  };

  const options: PieChartOptions = {
    responsive: true,
    animation: {
      animateScale: true,
      animateRotate: true,
      duration: 500
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          generateLabels: (chart) => {
            const defaultLabels = Chart.defaults.plugins.legend.labels.generateLabels(chart);
            return defaultLabels.map((label: any, i: number) => ({
              ...label,
              fillStyle: activeIndex === i ? 
                (typeof label.fillStyle === 'string' ? label.fillStyle.replace('0.2', '0.4') : label.fillStyle) 
                : label.fillStyle,
              hidden: false,
              lineCap: focusedIndex === i ? 'round' : 'butt',
              lineWidth: focusedIndex === i ? 2 : 1
            }));
          }
        }
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const type = ['thinking', 'decision', 'behavior'][context.dataIndex];
            const count = patterns.filter((p: PatternType) => p.type === type).length;
            const examples = patterns
              .filter((p: PatternType) => p.type === type)
              .slice(0, 2)
              .map((p: PatternType) => p.description);
            
            return [
              `${type}: ${count} patterns`,
              ...examples.map((ex: string) => `• ${ex}`)
            ];
          }
        }
      }
    }
  };

  return (
    <div 
      className="w-full max-w-md mx-auto"
      tabIndex={0}
      role="group"
      aria-label="Pattern type distribution"
      onFocus={() => setFocusedIndex(0)}
      onBlur={() => setFocusedIndex(null)}
    >
      <Pie data={data} options={options} />
      <div className="mt-4 text-sm text-gray-600" role="status" aria-live="polite">
        {focusedIndex !== null && (
          <p>
            Use arrow keys to navigate. Press Enter to select 
            {' '}{['thinking', 'decision', 'behavior'][focusedIndex]} patterns.
          </p>
        )}
      </div>
    </div>
  );
}; 