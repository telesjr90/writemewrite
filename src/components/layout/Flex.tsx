import React from 'react';
import { useTheme } from '../../styles/theme';

interface FlexProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: 'row' | 'row-reverse' | 'column' | 'column-reverse';
  wrap?: 'nowrap' | 'wrap' | 'wrap-reverse';
  justify?: 'start' | 'end' | 'center' | 'between' | 'around' | 'evenly';
  align?: 'start' | 'end' | 'center' | 'baseline' | 'stretch';
  gap?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
  grow?: boolean;
  shrink?: boolean;
  basis?: string;
  flex?: string;
  responsive?: {
    sm?: Partial<FlexProps>;
    md?: Partial<FlexProps>;
    lg?: Partial<FlexProps>;
    xl?: Partial<FlexProps>;
    '2xl'?: Partial<FlexProps>;
  };
}

export const Flex: React.FC<FlexProps> = ({
  children,
  direction = 'row',
  wrap = 'nowrap',
  justify = 'start',
  align = 'stretch',
  gap,
  grow = false,
  shrink = true,
  basis,
  flex,
  responsive,
  className = '',
  ...props
}) => {
  const { theme } = useTheme();

  const getJustifyContent = (value: string) => {
    const map: { [key: string]: string } = {
      start: 'flex-start',
      end: 'flex-end',
      center: 'center',
      between: 'space-between',
      around: 'space-around',
      evenly: 'space-evenly',
    };
    return map[value] || value;
  };

  const getAlignItems = (value: string) => {
    const map: { [key: string]: string } = {
      start: 'flex-start',
      end: 'flex-end',
      center: 'center',
      baseline: 'baseline',
      stretch: 'stretch',
    };
    return map[value] || value;
  };

  const getResponsiveStyles = () => {
    if (!responsive) return {};

    const breakpoints = Object.keys(theme.breakpoints) as (keyof typeof theme.breakpoints)[];
    const mediaQueries: { [key: string]: any } = {};

    breakpoints.forEach((breakpoint) => {
      if (responsive[breakpoint]) {
        mediaQueries[`@media (min-width: ${theme.breakpoints[breakpoint]})`] = {
          flexDirection: responsive[breakpoint]?.direction,
          flexWrap: responsive[breakpoint]?.wrap,
          justifyContent: responsive[breakpoint]?.justify && getJustifyContent(responsive[breakpoint]?.justify!),
          alignItems: responsive[breakpoint]?.align && getAlignItems(responsive[breakpoint]?.align!),
          gap: responsive[breakpoint]?.gap && theme.spacing[responsive[breakpoint]?.gap!],
        };
      }
    });

    return mediaQueries;
  };

  const flexStyle = {
    display: 'flex',
    flexDirection: direction,
    flexWrap: wrap,
    justifyContent: getJustifyContent(justify),
    alignItems: getAlignItems(align),
    gap: gap ? theme.spacing[gap] : undefined,
    flexGrow: grow ? 1 : undefined,
    flexShrink: shrink ? 1 : 0,
    flexBasis: basis,
    flex,
    ...getResponsiveStyles(),
  };

  return (
    <div
      className={`flex ${className}`}
      style={flexStyle}
      {...props}
    >
      {children}
    </div>
  );
}; 