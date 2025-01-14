import React from 'react';
import {
  Skeleton as MuiSkeleton,
  SkeletonProps as MuiSkeletonProps,
  Box,
  styled,
  keyframes,
} from '@mui/material';

export type SkeletonVariant =
  | 'text'
  | 'rectangular'
  | 'circular'
  | 'rounded'
  | 'card'
  | 'list'
  | 'table'
  | 'avatar'
  | 'button';

export interface SkeletonProps extends Omit<MuiSkeletonProps, 'variant'> {
  variant?: SkeletonVariant;
  rows?: number;
  rowHeight?: number;
  rowGap?: number;
  aspectRatio?: number;
  borderRadius?: number | string;
  showShimmer?: boolean;
}

const shimmer = keyframes`
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
`;

const StyledSkeleton = styled(MuiSkeleton, {
  shouldForwardProp: (prop) =>
    !['showShimmer', 'aspectRatio', 'borderRadius'].includes(prop as string),
})<{
  showShimmer?: boolean;
  aspectRatio?: number;
  borderRadius?: number | string;
}>(({ theme, showShimmer, aspectRatio, borderRadius }) => ({
  position: 'relative',
  overflow: 'hidden',
  borderRadius: borderRadius ?? theme.shape.borderRadius,
  ...(aspectRatio && {
    width: '100%',
    paddingTop: `${(1 / aspectRatio) * 100}%`,
    '& > *': {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
    },
  }),
  ...(showShimmer && {
    '&::after': {
      content: '""',
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      background: `linear-gradient(90deg, 
        transparent, 
        ${theme.palette.action.hover}, 
        transparent
      )`,
      animation: `${shimmer} 1.5s infinite`,
    },
  }),
}));

const SkeletonList = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  '& > *:not(:last-child)': {
    marginBottom: theme.spacing(1),
  },
}));

const SkeletonTable = styled(Box)(({ theme }) => ({
  width: '100%',
  '& .skeleton-table-header': {
    height: 56,
    marginBottom: theme.spacing(2),
  },
  '& .skeleton-table-row': {
    display: 'flex',
    alignItems: 'center',
    height: 52,
    '& > *:not(:last-child)': {
      marginRight: theme.spacing(2),
    },
  },
}));

const SkeletonCard = styled(Box)(({ theme }) => ({
  width: '100%',
  '& .skeleton-card-media': {
    width: '100%',
    height: 200,
    marginBottom: theme.spacing(2),
  },
  '& .skeleton-card-content': {
    '& > *:not(:last-child)': {
      marginBottom: theme.spacing(1),
    },
  },
}));

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'text',
  rows = 1,
  rowHeight = 20,
  rowGap = 8,
  aspectRatio,
  borderRadius,
  showShimmer = true,
  width,
  height,
  ...props
}) => {
  const renderVariant = () => {
    switch (variant) {
      case 'card':
        return (
          <SkeletonCard>
            <StyledSkeleton
              variant="rectangular"
              className="skeleton-card-media"
              showShimmer={showShimmer}
              borderRadius={borderRadius}
            />
            <Box className="skeleton-card-content">
              <StyledSkeleton
                variant="text"
                width="60%"
                height={24}
                showShimmer={showShimmer}
              />
              <StyledSkeleton
                variant="text"
                width="100%"
                height={rowHeight}
                showShimmer={showShimmer}
              />
              <StyledSkeleton
                variant="text"
                width="100%"
                height={rowHeight}
                showShimmer={showShimmer}
              />
            </Box>
          </SkeletonCard>
        );

      case 'list':
        return (
          <SkeletonList>
            {Array.from({ length: rows }).map((_, index) => (
              <StyledSkeleton
                key={index}
                variant="text"
                width="100%"
                height={rowHeight}
                showShimmer={showShimmer}
                style={{ marginBottom: index < rows - 1 ? rowGap : 0 }}
              />
            ))}
          </SkeletonList>
        );

      case 'table':
        return (
          <SkeletonTable>
            <StyledSkeleton
              variant="rectangular"
              className="skeleton-table-header"
              showShimmer={showShimmer}
              borderRadius={borderRadius}
            />
            {Array.from({ length: rows }).map((_, index) => (
              <div key={index} className="skeleton-table-row">
                <StyledSkeleton
                  variant="rectangular"
                  width={24}
                  height={24}
                  showShimmer={showShimmer}
                  borderRadius={4}
                />
                <StyledSkeleton
                  variant="text"
                  width="30%"
                  height={20}
                  showShimmer={showShimmer}
                />
                <StyledSkeleton
                  variant="text"
                  width="40%"
                  height={20}
                  showShimmer={showShimmer}
                />
                <StyledSkeleton
                  variant="text"
                  width="20%"
                  height={20}
                  showShimmer={showShimmer}
                />
              </div>
            ))}
          </SkeletonTable>
        );

      case 'avatar':
        return (
          <StyledSkeleton
            variant="circular"
            width={width || 40}
            height={height || 40}
            showShimmer={showShimmer}
          />
        );

      case 'button':
        return (
          <StyledSkeleton
            variant="rectangular"
            width={width || 100}
            height={height || 36}
            showShimmer={showShimmer}
            borderRadius={borderRadius ?? 18}
          />
        );

      default:
        if (rows > 1) {
          return (
            <SkeletonList>
              {Array.from({ length: rows }).map((_, index) => (
                <StyledSkeleton
                  key={index}
                  variant={variant}
                  width={width}
                  height={height || rowHeight}
                  showShimmer={showShimmer}
                  borderRadius={borderRadius}
                  style={{ marginBottom: index < rows - 1 ? rowGap : 0 }}
                  {...props}
                />
              ))}
            </SkeletonList>
          );
        }

        return (
          <StyledSkeleton
            variant={variant}
            width={width}
            height={height}
            showShimmer={showShimmer}
            aspectRatio={aspectRatio}
            borderRadius={borderRadius}
            {...props}
          />
        );
    }
  };

  return renderVariant();
}; 