/// <reference types="vite/client" />

declare module 'chart.js' {
  export * from 'chart.js';
  export interface ChartTypeRegistry {
    line: {
      chartOptions: import('./chart-types').ChartOptions<'line'>;
      datasetOptions: import('./chart-types').ChartDatasetOptions<'line'>;
      defaultDataPoint: number;
    };
    radar: {
      chartOptions: import('./chart-types').ChartOptions<'radar'>;
      datasetOptions: import('./chart-types').ChartDatasetOptions<'radar'>;
      defaultDataPoint: number;
    };
  }
}

declare module 'react-chartjs-2' {
  import type { ChartType } from 'chart.js';
  import type { ReactElement } from 'react';
  import type { ChartData, ChartOptions } from './chart-types';

  export interface ChartProps<TType extends ChartType = ChartType> {
    data: ChartData<TType>;
    options?: ChartOptions<TType>;
  }

  export function Line(props: ChartProps<'line'>): ReactElement;
  export function Radar(props: ChartProps<'radar'>): ReactElement;
}

declare module 'cytoscape' {
  import type { Core, NodeSingular, EdgeSingular } from 'cytoscape';
  
  export interface CytoscapeOptions {
    container: HTMLElement;
    elements?: any[];
    style?: any[];
    layout?: any;
    zoom?: number;
    pan?: { x: number; y: number };
    minZoom?: number;
    maxZoom?: number;
    zoomingEnabled?: boolean;
    userZoomingEnabled?: boolean;
    panningEnabled?: boolean;
    userPanningEnabled?: boolean;
    boxSelectionEnabled?: boolean;
    selectionType?: 'single' | 'additive';
    touchTapThreshold?: number;
    desktopTapThreshold?: number;
    autolock?: boolean;
    autoungrabify?: boolean;
    autounselectify?: boolean;
  }

  const cytoscape: {
    (options: CytoscapeOptions): Core;
    use(extension: any): void;
  };

  export default cytoscape;
}

declare module 'lucide-react' {
  import type { FC, SVGProps } from 'react';

  export interface IconProps extends SVGProps<SVGSVGElement> {
    size?: number | string;
    color?: string;
    strokeWidth?: number | string;
  }

  export const Edit2: FC<IconProps>;
  export const Save: FC<IconProps>;
  export const X: FC<IconProps>;
  export const Plus: FC<IconProps>;
  export const Trash2: FC<IconProps>;
  export const Upload: FC<IconProps>;
  export const Download: FC<IconProps>;
  export const KeyRound: FC<IconProps>;
} 