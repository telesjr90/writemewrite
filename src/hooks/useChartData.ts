import { useMemo } from 'react';
import type { ChartData, ChartType } from '../types/charts';

export function useChartData<T extends ChartType>(
  type: T,
  data: any[],
  options: {
    labels?: string[];
    valueKey?: string;
    colorKey?: string;
    labelKey?: string;
  }
): ChartData<T> {
  return useMemo(() => {
    const { labels, valueKey = 'value', colorKey = 'color', labelKey = 'label' } = options;

    return {
      labels: labels || data.map(d => d[labelKey]),
      datasets: [{
        data: data.map(d => d[valueKey]),
        backgroundColor: data.map(d => d[colorKey]),
        borderColor: data.map(d => d[colorKey]),
        label: 'Value'
      }]
    };
  }, [data, options]);
} 