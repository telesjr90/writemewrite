declare module 'novo-elements' {
  import { ReactNode } from 'react';

  export interface NovoCardProps {
    children: ReactNode;
    className?: string;
  }
  export const NovoCard: React.FC<NovoCardProps>;

  export interface NovoTabsProps {
    value: string;
    onChange: (value: string) => void;
    children: ReactNode;
  }
  export const NovoTabs: React.FC<NovoTabsProps>;

  export interface NovoTabProps {
    value: string;
    label: string;
    children: ReactNode;
  }
  export const NovoTab: React.FC<NovoTabProps>;

  export interface NovoGridProps<T> {
    data: T[];
    columns: {
      field: keyof T;
      header: string;
      render?: (item: T) => ReactNode;
    }[];
  }
  export const NovoGrid: <T extends object>(props: NovoGridProps<T>) => JSX.Element;

  export interface NovoChartProps {
    type: 'radar' | 'line' | 'bar';
    data: Array<{ label: string; value: number }>;
    options?: Record<string, any>;
  }
  export const NovoChart: React.FC<NovoChartProps>;

  export interface NovoListProps {
    children: ReactNode;
  }
  export const NovoList: React.FC<NovoListProps>;

  export interface NovoListItemProps {
    key?: string | number;
    children: ReactNode;
  }
  export const NovoListItem: React.FC<NovoListItemProps>;

  export interface NovoIconProps {
    name: string;
    size?: 'sm' | 'md' | 'lg';
    color?: 'success' | 'warning' | 'error' | 'info';
  }
  export const NovoIcon: React.FC<NovoIconProps>;

  export interface NovoTextProps {
    children: ReactNode;
    bold?: boolean;
    color?: 'success' | 'warning' | 'error' | 'info';
    className?: string;
  }
  export const NovoText: React.FC<NovoTextProps>;

  export interface NovoGraphProps {
    data: {
      nodes: Array<{
        id: string;
        label: string;
        type: string;
        data: Record<string, any>;
      }>;
      edges: Array<{
        source: string;
        target: string;
        type: string;
        data: Record<string, any>;
      }>;
    };
    layout: 'force' | 'circular' | 'hierarchical';
    options?: {
      nodeFill?: (node: any) => string;
      edgeWidth?: (edge: any) => number;
    };
  }
  export const NovoGraph: React.FC<NovoGraphProps>;

  export interface NovoToolbarProps {
    children: ReactNode;
    className?: string;
  }
  export const NovoToolbar: React.FC<NovoToolbarProps>;

  export interface NovoSelectProps {
    placeholder?: string;
    onChange: (value: string) => void;
    options: Array<{
      value: string;
      label: string;
    }>;
    value?: string;
    className?: string;
  }
  export const NovoSelect: React.FC<NovoSelectProps>;

  export interface NovoInputProps {
    type?: 'text' | 'search' | 'number';
    placeholder?: string;
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    value?: string;
    className?: string;
  }
  export const NovoInput: React.FC<NovoInputProps>;

  export interface NovoButtonProps {
    theme?: 'primary' | 'secondary' | 'tertiary';
    icon?: string;
    onClick?: () => void;
    tooltip?: string;
    children?: ReactNode;
    className?: string;
  }
  export const NovoButton: React.FC<NovoButtonProps>;

  export interface NovoHeadingProps {
    size?: 'sm' | 'md' | 'lg';
    children: ReactNode;
    className?: string;
  }
  export const NovoHeading: React.FC<NovoHeadingProps>;
} 