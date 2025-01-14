import type { Meta, StoryObj } from '@storybook/react';
import { CustomWidgets } from './CustomWidgets';
import {
  BarChart2,
  Users,
  AlertTriangle,
  Clock,
  TrendingUp,
  DollarSign,
  Activity,
  List,
  Table,
  Settings,
} from 'lucide-react';

const meta: Meta<typeof CustomWidgets> = {
  title: 'Components/CustomWidgets',
  component: CustomWidgets,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj<typeof CustomWidgets>;

const mockWidgets = [
  {
    id: '1',
    title: 'Performance Metrics',
    type: 'chart',
    size: 'medium',
    content: (
      <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
        <BarChart2 className="w-12 h-12 text-blue-500" />
        <span className="ml-2 text-gray-600">Performance Chart</span>
      </div>
    ),
    description: 'System performance metrics over time',
    actions: [
      {
        label: 'View Details',
        onClick: () => console.log('Viewing performance details...'),
        icon: <Activity className="w-4 h-4" />,
      },
      {
        label: 'Export Data',
        onClick: () => console.log('Exporting performance data...'),
      },
    ],
    lastUpdated: new Date().toLocaleString(),
  },
  {
    id: '2',
    title: 'Active Users',
    type: 'metric',
    size: 'small',
    content: (
      <div className="text-center">
        <Users className="w-8 h-8 text-purple-500 mx-auto mb-2" />
        <div className="text-3xl font-bold">1,234</div>
        <div className="text-sm text-gray-500">Current active users</div>
      </div>
    ),
    actions: [
      {
        label: 'View Users',
        onClick: () => console.log('Viewing user list...'),
      },
    ],
    refreshInterval: 60000,
  },
  {
    id: '3',
    title: 'System Alerts',
    type: 'list',
    size: 'large',
    content: (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-yellow-500" />
            <span className="text-sm">Alert message {i}</span>
          </div>
        ))}
      </div>
    ),
    actions: [
      {
        label: 'Clear All',
        onClick: () => console.log('Clearing alerts...'),
      },
    ],
  },
  {
    id: '4',
    title: 'Response Times',
    type: 'chart',
    size: 'medium',
    content: (
      <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
        <Clock className="w-12 h-12 text-green-500" />
        <span className="ml-2 text-gray-600">Response Time Chart</span>
      </div>
    ),
    isLoading: true,
  },
  {
    id: '5',
    title: 'Revenue Trends',
    type: 'chart',
    size: 'large',
    content: (
      <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
        <TrendingUp className="w-12 h-12 text-indigo-500" />
        <span className="ml-2 text-gray-600">Revenue Chart</span>
      </div>
    ),
    error: 'Failed to load revenue data',
  },
  {
    id: '6',
    title: 'Recent Transactions',
    type: 'table',
    size: 'large',
    content: (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Amount
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {[1, 2, 3].map((i) => (
              <tr key={i}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  #{i}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  ${(Math.random() * 1000).toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    Completed
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ),
  },
];

export const Default: Story = {
  args: {
    widgets: mockWidgets,
    onWidgetResize: (widgetId, newSize) => console.log(`Resizing widget ${widgetId} to ${newSize}`),
    onWidgetRemove: (widgetId) => console.log(`Removing widget ${widgetId}`),
    onWidgetRefresh: (widgetId) => console.log(`Refreshing widget ${widgetId}`),
  },
};

export const LoadingState: Story = {
  args: {
    widgets: mockWidgets.map(widget => ({
      ...widget,
      isLoading: true,
    })),
  },
};

export const ErrorState: Story = {
  args: {
    widgets: mockWidgets.map(widget => ({
      ...widget,
      error: 'Failed to load widget data',
    })),
  },
};

export const SmallWidgets: Story = {
  args: {
    widgets: mockWidgets.map(widget => ({
      ...widget,
      size: 'small',
    })),
  },
};

export const MediumWidgets: Story = {
  args: {
    widgets: mockWidgets.map(widget => ({
      ...widget,
      size: 'medium',
    })),
  },
};

export const LargeWidgets: Story = {
  args: {
    widgets: mockWidgets.map(widget => ({
      ...widget,
      size: 'large',
    })),
  },
};

export const MinimalWidgets: Story = {
  args: {
    widgets: [
      {
        id: '1',
        title: 'Simple Widget',
        type: 'custom',
        size: 'small',
        content: (
          <div className="text-center p-4">
            <Settings className="w-8 h-8 text-gray-500 mx-auto mb-2" />
            <div className="text-gray-600">Basic Content</div>
          </div>
        ),
      },
    ],
  },
};

export const CustomStyling: Story = {
  args: {
    widgets: mockWidgets,
    className: 'max-w-7xl mx-auto bg-gray-50 p-6 rounded-xl shadow-lg',
  },
}; 