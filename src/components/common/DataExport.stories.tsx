import type { Meta, StoryObj } from '@storybook/react';
import { DataExport } from './DataExport';

const meta: Meta<typeof DataExport> = {
  title: 'Components/DataExport',
  component: DataExport,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj<typeof DataExport>;

const mockData = [
  {
    id: 1,
    name: 'John Doe',
    email: 'john@example.com',
    age: 30,
    status: 'active',
    lastLogin: '2024-02-20T10:00:00Z',
    subscription: 'premium',
    usage: 75.5,
    isVerified: true,
  },
  {
    id: 2,
    name: 'Jane Smith',
    email: 'jane@example.com',
    age: 25,
    status: 'inactive',
    lastLogin: '2024-02-19T15:30:00Z',
    subscription: 'basic',
    usage: 45.2,
    isVerified: false,
  },
  {
    id: 3,
    name: 'Bob Johnson',
    email: 'bob@example.com',
    age: 35,
    status: 'active',
    lastLogin: '2024-02-20T09:15:00Z',
    subscription: 'premium',
    usage: 90.0,
    isVerified: true,
  },
];

const mockFields = [
  { key: 'id', label: 'ID', type: 'number' },
  { key: 'name', label: 'Name', type: 'string' },
  { key: 'email', label: 'Email', type: 'string' },
  { key: 'age', label: 'Age', type: 'number' },
  { key: 'status', label: 'Status', type: 'string' },
  { key: 'lastLogin', label: 'Last Login', type: 'date' },
  { key: 'subscription', label: 'Subscription', type: 'string' },
  { key: 'usage', label: 'Usage', type: 'number' },
  { key: 'isVerified', label: 'Verified', type: 'boolean' },
];

export const Default: Story = {
  args: {
    data: mockData,
    fields: mockFields,
    onExport: async (format, fields, options) => {
      console.log('Exporting data:', { format, fields, options });
      await new Promise(resolve => setTimeout(resolve, 1500));
    },
  },
};

export const WithLimitedFormats: Story = {
  args: {
    data: mockData,
    fields: mockFields,
    formats: ['csv', 'json'],
    onExport: async (format, fields, options) => {
      console.log('Exporting data:', { format, fields, options });
      await new Promise(resolve => setTimeout(resolve, 1500));
    },
  },
};

export const WithCustomOptions: Story = {
  args: {
    data: mockData,
    fields: mockFields,
    defaultFormat: 'json',
    defaultOptions: {
      filename: 'custom-export',
      includeHeaders: true,
      dateFormat: 'DD/MM/YYYY',
      numberFormat: '#.##',
      delimiter: ';',
      encoding: 'utf-8',
      compress: true,
    },
    onExport: async (format, fields, options) => {
      console.log('Exporting data:', { format, fields, options });
      await new Promise(resolve => setTimeout(resolve, 1500));
    },
  },
};

export const WithError: Story = {
  args: {
    data: mockData,
    fields: mockFields,
    onExport: async () => {
      await new Promise(resolve => setTimeout(resolve, 1500));
      throw new Error('Failed to export data: Network error');
    },
  },
};

export const WithLargeDataset: Story = {
  args: {
    data: Array.from({ length: 1000 }, (_, i) => ({
      id: i + 1,
      name: `User ${i + 1}`,
      email: `user${i + 1}@example.com`,
      age: Math.floor(Math.random() * 50) + 20,
      status: Math.random() > 0.5 ? 'active' : 'inactive',
      lastLogin: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      subscription: Math.random() > 0.7 ? 'premium' : 'basic',
      usage: Math.random() * 100,
      isVerified: Math.random() > 0.3,
    })),
    fields: mockFields,
    onExport: async (format, fields, options) => {
      console.log('Exporting large dataset:', { format, fields, options });
      await new Promise(resolve => setTimeout(resolve, 3000));
    },
  },
};

export const MinimalFields: Story = {
  args: {
    data: mockData,
    fields: mockFields.slice(0, 3),
    formats: ['csv'],
    onExport: async (format, fields, options) => {
      console.log('Exporting data:', { format, fields, options });
      await new Promise(resolve => setTimeout(resolve, 1500));
    },
  },
};

export const CustomStyling: Story = {
  args: {
    data: mockData,
    fields: mockFields,
    className: 'max-w-4xl mx-auto bg-gray-50 p-6 rounded-xl shadow-lg',
    onExport: async (format, fields, options) => {
      console.log('Exporting data:', { format, fields, options });
      await new Promise(resolve => setTimeout(resolve, 1500));
    },
  },
}; 