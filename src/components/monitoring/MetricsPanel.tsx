import React from 'react';
import { Line } from 'react-chartjs-2';
import { MonitoringEvent } from '../../types/monitoring';
import { ChartData } from '../../types/monitoring';

interface MetricsPanelProps {
  data: ChartData;
  events: MonitoringEvent[];
}

export const MetricsPanel: React.FC<MetricsPanelProps> = ({ data, events }) => {
  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="font-medium mb-4">System Metrics</h3>
        <Line
          data={data}
          options={{
            responsive: true,
            scales: {
              y: {
                beginAtZero: true,
                max: 1
              }
            }
          }}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-medium mb-4">Memory Usage</h3>
          <div className="text-3xl font-bold">
            {(events
              .filter(e => e.data.name === 'memory_usage')
              .slice(-1)[0]?.data.value * 100
              ).toFixed(1)}%
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-medium mb-4">CPU Usage</h3>
          <div className="text-3xl font-bold">
            {(events
              .filter(e => e.data.name === 'cpu_usage')
              .slice(-1)[0]?.data.value * 100
              ).toFixed(1)}%
          </div>
        </div>
      </div>
    </div>
  );
}; 