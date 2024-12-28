import React, { useState, useEffect, useMemo } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import { monitoring } from '../../services/monitoring';
import { MonitoringEvent } from '../../types/monitoring';
import { usePerformanceMonitor } from '../../hooks/usePerformanceMonitor';
import { AlertBadge } from './AlertBadge';
import { EventList } from './EventList';
import { MetricsPanel } from './MetricsPanel';

export const MonitoringDashboard: React.FC = () => {
  const [events, setEvents] = useState<MonitoringEvent[]>([]);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'events' | 'metrics' | 'alerts'>('overview');
  usePerformanceMonitor('MonitoringDashboard');

  // Subscribe to monitoring events
  useEffect(() => {
    const unsubscribe = monitoring.subscribe(event => {
      setEvents(prev => [event, ...prev].slice(0, 1000));
    });

    // Load initial events
    setEvents(monitoring.getEvents());

    return unsubscribe;
  }, []);

  // Process events for overview metrics
  const overview = useMemo(() => {
    const last5Minutes = Date.now() - 5 * 60 * 1000;
    const recentEvents = events.filter(e => e.timestamp >= last5Minutes);

    return {
      totalEvents: events.length,
      recentEvents: recentEvents.length,
      errorRate: recentEvents.filter(e => e.type === 'error').length / recentEvents.length || 0,
      activeAlerts: recentEvents.filter(e => e.type === 'alert').length
    };
  }, [events]);

  // Process metrics data for charts
  const metricsData = useMemo(() => {
    const metricEvents = events.filter(e => e.type === 'metric');
    const timestamps = metricEvents.map(e => new Date(e.timestamp).toLocaleTimeString());

    return {
      labels: timestamps,
      datasets: [
        {
          label: 'Memory Usage',
          data: metricEvents.filter(e => e.data.name === 'memory_usage').map(e => e.data.value),
          borderColor: 'rgb(59, 130, 246)',
          tension: 0.4
        },
        {
          label: 'CPU Usage',
          data: metricEvents.filter(e => e.data.name === 'cpu_usage').map(e => e.data.value),
          borderColor: 'rgb(16, 185, 129)',
          tension: 0.4
        }
      ]
    };
  }, [events]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Monitoring Dashboard</h2>
        <div className="flex space-x-4">
          {(['overview', 'events', 'metrics', 'alerts'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setSelectedTab(tab)}
              className={`px-4 py-2 rounded-lg ${
                selectedTab === tab
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {selectedTab === 'overview' && (
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-600">Total Events</div>
            <div className="text-2xl font-bold">{overview.totalEvents}</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-600">Events (5m)</div>
            <div className="text-2xl font-bold">{overview.recentEvents}</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-600">Error Rate</div>
            <div className={`text-2xl font-bold ${
              overview.errorRate > 0.05 ? 'text-red-600' : 'text-green-600'
            }`}>
              {(overview.errorRate * 100).toFixed(1)}%
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-600">Active Alerts</div>
            <div className="text-2xl font-bold">{overview.activeAlerts}</div>
          </div>
        </div>
      )}

      {selectedTab === 'events' && (
        <EventList 
          events={events}
          onClear={() => setEvents([])}
        />
      )}

      {selectedTab === 'metrics' && (
        <MetricsPanel 
          data={metricsData}
          events={events.filter(e => e.type === 'metric')}
        />
      )}

      {selectedTab === 'alerts' && (
        <div className="space-y-4">
          {events
            .filter(e => e.type === 'alert')
            .map((alert, index) => (
              <AlertBadge
                key={index}
                alert={alert}
                onDismiss={() => {
                  setEvents(prev => prev.filter(e => e !== alert));
                }}
              />
            ))}
        </div>
      )}
    </div>
  );
}; 