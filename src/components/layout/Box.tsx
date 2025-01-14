import React from 'react';
import { useTheme } from '../../styles/theme';

type SpacingValue = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';

interface BoxProps extends React.HTMLAttributes<HTMLDivElement> {
  m?: SpacingValue;
  mx?: SpacingValue;
  my?: SpacingValue;
  mt?: SpacingValue;
  mr?: SpacingValue;
  mb?: SpacingValue;
  ml?: SpacingValue;
  p?: SpacingValue;
  px?: SpacingValue;
  py?: SpacingValue;
  pt?: SpacingValue;
  pr?: SpacingValue;
  pb?: SpacingValue;
  pl?: SpacingValue;
  width?: string;
  height?: string;
  minWidth?: string;
  maxWidth?: string;
  minHeight?: string;
  maxHeight?: string;
  bg?: string;
  color?: string;
  border?: string;
  borderRadius?: SpacingValue;
  shadow?: 'sm' | 'md' | 'lg' | 'xl' | 'inner';
  position?: 'static' | 'relative' | 'absolute' | 'fixed' | 'sticky';
  top?: string;
  right?: string;
  bottom?: string;
  left?: string;
  zIndex?: number;
  overflow?: 'visible' | 'hidden' | 'scroll' | 'auto';
}

export const Box: React.FC<BoxProps> = ({
  children,
  m,
  mx,
  my,
  mt,
  mr,
  mb,
  ml,
  p,
  px,
  py,
  pt,
  pr,
  pb,
  pl,
  width,
  height,
  minWidth,
  maxWidth,
  minHeight,
  maxHeight,
  bg,
  color,
  border,
  borderRadius,
  shadow,
  position,
  top,
  right,
  bottom,
  left,
  zIndex,
  overflow,
  className = '',
  ...props
}) => {
  const { theme } = useTheme();

  const boxStyle = {
    margin: m ? theme.spacing[m] : undefined,
    marginLeft: ml || mx ? theme.spacing[ml || mx] : undefined,
    marginRight: mr || mx ? theme.spacing[mr || mx] : undefined,
    marginTop: mt || my ? theme.spacing[mt || my] : undefined,
    marginBottom: mb || my ? theme.spacing[mb || my] : undefined,
    padding: p ? theme.spacing[p] : undefined,
    paddingLeft: pl || px ? theme.spacing[pl || px] : undefined,
    paddingRight: pr || px ? theme.spacing[pr || px] : undefined,
    paddingTop: pt || py ? theme.spacing[pt || py] : undefined,
    paddingBottom: pb || py ? theme.spacing[pb || py] : undefined,
    width,
    height,
    minWidth,
    maxWidth,
    minHeight,
    maxHeight,
    backgroundColor: bg,
    color,
    border,
    borderRadius: borderRadius ? theme.spacing[borderRadius] : undefined,
    boxShadow: shadow ? theme.shadows[shadow] : undefined,
    position,
    top,
    right,
    bottom,
    left,
    zIndex,
    overflow,
  };

  return (
    <div
      className={`box ${className}`}
      style={boxStyle}
      {...props}
    >
      {children}
    </div>
  );
}; 