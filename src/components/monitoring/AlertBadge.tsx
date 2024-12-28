import React from 'react';
import { MonitoringEvent } from '../../types/monitoring';
import { XCircle } from 'lucide-react';

interface AlertBadgeProps {
  alert: MonitoringEvent & {
    data: MonitoringAlert['data'];
  };
  onDismiss: () => void;
}

export const AlertBadge: React.FC<AlertBadgeProps> = ({ alert, onDismiss }) => {
  const severityColors = {
    critical: 'bg-red-100 text-red-800 border-red-200',
    high: 'bg-orange-100 text-orange-800 border-orange-200',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    low: 'bg-blue-100 text-blue-800 border-blue-200'
  };

  const color = severityColors[alert.data.severity] || severityColors.low;

  return (
    <div className={`p-4 rounded-lg border ${color} relative`}>
      <button
        onClick={onDismiss}
        className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
      >
        <XCircle className="h-5 w-5" />
      </button>
      <div className="font-medium">{alert.data.type}</div>
      <div className="text-sm mt-1">{alert.data.message}</div>
      <div className="text-xs mt-2">
        {new Date(alert.timestamp).toLocaleString()}
      </div>
    </div>
  );
}; 