import type { MutableRefObject, ReactNode } from 'react';
import type { CSSProperties } from 'react';
import type { ChartEventHandlers } from './events';

export interface ChartInteractionsConfig {
  chartRef: MutableRefObject<any>;
  containerProps: ChartEventHandlers & {
    style: CSSProperties;
  };
  zoomLevel: number;
  isPanning: boolean;
}

export interface ChartInteractionsProps {
  children: (config: ChartInteractionsConfig) => ReactNode;
  onZoomChange?: (factor: number) => void;
  onPanChange?: (offset: { x: number; y: number }) => void;
  onSelectionChange?: (range: { start: number; end: number }) => void;
}

export interface ChartZoomState {
  factor: number;
  offset: { x: number; y: number };
}

export interface ChartSelectionRange {
  start: number;
  end: number;
} 