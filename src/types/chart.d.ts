declare module 'chart.js' {
  export const Chart: any;
  export const registerables: any[];
  
  export interface ChartConfiguration {
    type: 'line' | 'bar' | 'radar' | 'doughnut' | 'pie' | 'polarArea' | 'bubble' | 'scatter';
    data: ChartData;
    options?: ChartOptions;
  }

  export interface ChartData {
    labels?: string[];
    datasets: ChartDataset[];
  }

  export interface ChartDataset {
    label?: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
    hoverBackgroundColor?: string | string[];
    [key: string]: any;
  }

  export interface ChartOptions {
    responsive?: boolean;
    animation?: {
      animateScale?: boolean;
      animateRotate?: boolean;
      duration?: number;
    };
    plugins?: {
      legend?: {
        position?: 'top' | 'left' | 'bottom' | 'right';
        labels?: {
          generateLabels?: (chart: any) => Array<{
            text: string;
            fillStyle: string;
            strokeStyle: string;
            hidden: boolean;
            lineCap: string;
            lineWidth: number;
          }>;
        };
      };
      tooltip?: {
        callbacks?: {
          label?: (context: any) => string | string[];
        };
      };
    };
    onClick?: (event: any, elements: any[]) => void;
    onHover?: (event: any, elements: any[]) => void;
    [key: string]: any;
  }
}

declare module 'react-chartjs-2' {
  import { FC } from 'react';
  import { ChartConfiguration } from 'chart.js';

  interface ChartProps extends Omit<ChartConfiguration, 'type'> {
    data: ChartConfiguration['data'];
    options?: ChartConfiguration['options'];
  }

  export const Line: FC<ChartProps>;
  export const Bar: FC<ChartProps>;
  export const Radar: FC<ChartProps>;
  export const Doughnut: FC<ChartProps>;
  export const Pie: FC<ChartProps>;
  export const PolarArea: FC<ChartProps>;
  export const Bubble: FC<ChartProps>;
  export const Scatter: FC<ChartProps>;
} 