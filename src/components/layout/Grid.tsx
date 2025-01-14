import React from 'react';
import { useTheme } from '../../styles/theme';

type GridColumns = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
type GridGap = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';

interface GridProps extends React.HTMLAttributes<HTMLDivElement> {
  columns?: {
    base?: GridColumns;
    sm?: GridColumns;
    md?: GridColumns;
    lg?: GridColumns;
    xl?: GridColumns;
    '2xl'?: GridColumns;
  };
  gap?: GridGap;
  rowGap?: GridGap;
  columnGap?: GridGap;
  autoFlow?: 'row' | 'column' | 'dense' | 'row dense' | 'column dense';
  autoRows?: string;
  autoColumns?: string;
  templateRows?: string;
  templateColumns?: string;
  alignItems?: 'start' | 'end' | 'center' | 'stretch';
  justifyItems?: 'start' | 'end' | 'center' | 'stretch';
  alignContent?: 'start' | 'end' | 'center' | 'stretch' | 'space-between' | 'space-around' | 'space-evenly';
  justifyContent?: 'start' | 'end' | 'center' | 'stretch' | 'space-between' | 'space-around' | 'space-evenly';
}

export const Grid: React.FC<GridProps> = ({
  children,
  columns = { base: 1 },
  gap = 'md',
  rowGap,
  columnGap,
  autoFlow,
  autoRows,
  autoColumns,
  templateRows,
  templateColumns,
  alignItems,
  justifyItems,
  alignContent,
  justifyContent,
  className = '',
  ...props
}) => {
  const { theme } = useTheme();

  const getResponsiveColumns = () => {
    const breakpoints = Object.keys(theme.breakpoints) as (keyof typeof theme.breakpoints)[];
    const mediaQueries: { [key: string]: string } = {};

    breakpoints.forEach((breakpoint) => {
      if (columns[breakpoint]) {
        mediaQueries[`@media (min-width: ${theme.breakpoints[breakpoint]})`] = {
          gridTemplateColumns: `repeat(${columns[breakpoint]}, minmax(0, 1fr))`,
        };
      }
    });

    return mediaQueries;
  };

  const gridStyle = {
    display: 'grid',
    gap: rowGap || columnGap ? undefined : theme.spacing[gap],
    rowGap: rowGap ? theme.spacing[rowGap] : undefined,
    columnGap: columnGap ? theme.spacing[columnGap] : undefined,
    gridAutoFlow: autoFlow,
    gridAutoRows: autoRows,
    gridAutoColumns: autoColumns,
    gridTemplateRows: templateRows,
    gridTemplateColumns: templateColumns || `repeat(${columns.base}, minmax(0, 1fr))`,
    alignItems,
    justifyItems,
    alignContent,
    justifyContent,
    ...getResponsiveColumns(),
  };

  return (
    <div
      className={`grid ${className}`}
      style={gridStyle}
      {...props}
    >
      {children}
    </div>
  );
}; 