import type { Meta, StoryObj } from '@storybook/react';
import { PrintLayout } from './PrintLayout';
import {
  BarChart2,
  Users,
  Activity,
  DollarSign,
  TrendingUp,
  Clock,
} from 'lucide-react';

const meta: Meta<typeof PrintLayout> = {
  title: 'Components/PrintLayout',
  component: PrintLayout,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj<typeof PrintLayout>;

const mockSections = [
  {
    id: '1',
    title: 'Executive Summary',
    content: (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Q4 2023 Performance Report</h2>
        <p className="text-gray-600">
          This report provides a comprehensive overview of our company's performance
          during the fourth quarter of 2023. Key highlights include revenue growth,
          user engagement metrics, and operational efficiency improvements.
        </p>
        <div className="grid grid-cols-3 gap-6">
          <div className="p-4 bg-blue-50 rounded-lg">
            <DollarSign className="w-8 h-8 text-blue-500 mb-2" />
            <div className="text-2xl font-bold">$2.5M</div>
            <div className="text-sm text-gray-600">Revenue</div>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <Users className="w-8 h-8 text-green-500 mb-2" />
            <div className="text-2xl font-bold">15,000</div>
            <div className="text-sm text-gray-600">Active Users</div>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg">
            <TrendingUp className="w-8 h-8 text-purple-500 mb-2" />
            <div className="text-2xl font-bold">25%</div>
            <div className="text-sm text-gray-600">Growth</div>
          </div>
        </div>
      </div>
    ),
    pageBreak: true,
    showHeader: true,
    showFooter: true,
  },
  {
    id: '2',
    title: 'Performance Metrics',
    content: (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">User Engagement</h3>
            <div className="p-4 bg-gray-50 rounded-lg space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Daily Active Users</span>
                <span className="font-semibold">5,200</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Session Duration</span>
                <span className="font-semibold">12.5 min</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Retention Rate</span>
                <span className="font-semibold">85%</span>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">System Performance</h3>
            <div className="p-4 bg-gray-50 rounded-lg space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Response Time</span>
                <span className="font-semibold">120ms</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Uptime</span>
                <span className="font-semibold">99.9%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Error Rate</span>
                <span className="font-semibold">0.1%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    columns: 2,
    orientation: 'landscape',
    showHeader: true,
    showFooter: true,
  },
  {
    id: '3',
    title: 'Financial Overview',
    content: (
      <div className="space-y-6">
        <div className="grid grid-cols-3 gap-6">
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Revenue</h3>
            <div className="p-4 bg-gray-50 rounded-lg">
              <BarChart2 className="w-12 h-12 text-blue-500 mx-auto mb-4" />
              <div className="text-center">
                <div className="text-3xl font-bold">$2.5M</div>
                <div className="text-sm text-gray-600">Q4 2023</div>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Growth</h3>
            <div className="p-4 bg-gray-50 rounded-lg">
              <Activity className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <div className="text-center">
                <div className="text-3xl font-bold">25%</div>
                <div className="text-sm text-gray-600">YoY Growth</div>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Efficiency</h3>
            <div className="p-4 bg-gray-50 rounded-lg">
              <Clock className="w-12 h-12 text-purple-500 mx-auto mb-4" />
              <div className="text-center">
                <div className="text-3xl font-bold">15%</div>
                <div className="text-sm text-gray-600">Cost Reduction</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    columns: 3,
    pageBreak: true,
    showHeader: true,
    showFooter: true,
  },
];

export const Default: Story = {
  args: {
    sections: mockSections,
    header: {
      title: 'Quarterly Performance Report',
      subtitle: 'Q4 2023',
      logo: 'https://via.placeholder.com/150x50',
      date: true,
      pageNumber: true,
    },
    footer: {
      text: 'Confidential Document',
      copyright: true,
      pageNumber: true,
      date: true,
    },
    onPrint: () => console.log('Printing document...'),
    onPreview: () => console.log('Previewing document...'),
  },
};

export const SingleSection: Story = {
  args: {
    sections: [mockSections[0]],
    header: {
      title: 'Executive Summary',
      date: true,
    },
    footer: {
      copyright: true,
    },
  },
};

export const LandscapeLayout: Story = {
  args: {
    sections: mockSections.map(section => ({
      ...section,
      orientation: 'landscape',
    })),
    header: Default.args?.header,
    footer: Default.args?.footer,
  },
};

export const WithoutHeaderFooter: Story = {
  args: {
    sections: mockSections.map(section => ({
      ...section,
      showHeader: false,
      showFooter: false,
    })),
  },
};

export const SingleColumn: Story = {
  args: {
    sections: mockSections.map(section => ({
      ...section,
      columns: 1,
    })),
    header: Default.args?.header,
    footer: Default.args?.footer,
  },
};

export const CustomPageSize: Story = {
  args: {
    sections: mockSections,
    header: Default.args?.header,
    footer: Default.args?.footer,
    pageSize: 'letter',
  },
};

export const CustomMargins: Story = {
  args: {
    sections: mockSections,
    header: Default.args?.header,
    footer: Default.args?.footer,
    margins: {
      top: '3cm',
      right: '2.5cm',
      bottom: '3cm',
      left: '2.5cm',
    },
  },
};

export const MinimalLayout: Story = {
  args: {
    sections: [
      {
        id: '1',
        title: 'Simple Report',
        content: (
          <div className="p-6 text-center">
            <h2 className="text-2xl font-bold mb-4">Basic Content</h2>
            <p className="text-gray-600">
              This is a simple report with minimal layout options.
            </p>
          </div>
        ),
      },
    ],
  },
}; 