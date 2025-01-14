import React, { useState, useRef, useCallback, memo, useMemo, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

export interface RecommendationAction {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  icon?: React.ReactNode;
}

export interface RecommendationMetric {
  label: string;
  value: number;
  unit?: string;
  trend?: 'up' | 'down' | 'neutral';
}

export interface RecommendationTag {
  label: string;
  color?: string;
}

export interface RecommendationProps {
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  category: string;
  impact?: number;
  confidence?: number;
  metrics?: RecommendationMetric[];
  tags?: RecommendationTag[];
  actions: RecommendationAction[];
  onDismiss?: () => void;
  className?: string;
}

const actionVariants = {
  primary: 'bg-blue-500 hover:bg-blue-600 text-white',
  secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700',
  danger: 'bg-red-500 hover:bg-red-600 text-white',
};

const priorityColors = {
  low: 'bg-blue-50 text-blue-700 border-blue-100',
  medium: 'bg-yellow-50 text-yellow-700 border-yellow-100',
  high: 'bg-red-50 text-red-700 border-red-100',
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

const expandVariants = {
  collapsed: { height: 0, opacity: 0 },
  expanded: { height: 'auto', opacity: 1 },
};

const MemoizedMetric = memo(({ metric }: { metric: RecommendationMetric }) => {
  const renderMetricTrend = (trend?: 'up' | 'down' | 'neutral') => {
    const trendColors = {
      up: 'text-green-500',
      down: 'text-red-500',
      neutral: 'text-gray-500',
    };

    const trendLabels = {
      up: 'Trending up',
      down: 'Trending down',
      neutral: 'Trending neutral',
    };

    if (!trend) return null;

    return (
      <span className={`ml-1 ${trendColors[trend]}`} aria-label={trendLabels[trend]}>
        {trend === 'up' && '↑'}
        {trend === 'down' && '↓'}
        {trend === 'neutral' && '→'}
      </span>
    );
  };

  return (
    <div className="text-center">
      <div className="text-2xl font-semibold">
        {metric.value}
        {metric.unit && <span className="text-sm ml-1">{metric.unit}</span>}
        {renderMetricTrend(metric.trend)}
      </div>
      <div className="text-sm text-gray-500">{metric.label}</div>
    </div>
  );
});

MemoizedMetric.displayName = 'MemoizedMetric';

const MemoizedTag = memo(({ tag }: { tag: RecommendationTag }) => (
  <span
    role="listitem"
    className={`px-2 py-0.5 text-xs rounded-full ${
      tag.color || 'bg-gray-100 text-gray-700'
    }`}
  >
    {tag.label}
  </span>
));

MemoizedTag.displayName = 'MemoizedTag';

const MemoizedAction = memo(({ action }: { action: RecommendationAction }) => {
  const handleClick = useCallback(() => {
    action.onClick();
  }, [action]);

  return (
    <motion.button
      onClick={handleClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
        actionVariants[action.variant || 'secondary']
      }`}
      aria-label={action.label}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      {action.icon}
      {action.label}
    </motion.button>
  );
});

MemoizedAction.displayName = 'MemoizedAction';

export const RecommendationCard: React.FC<RecommendationProps> = memo(({
  title,
  description,
  priority,
  category,
  impact = 0,
  confidence = 0,
  metrics = [],
  tags = [],
  actions = [],
  onDismiss,
  className = '',
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDismissing, setIsDismissing] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const handleDismiss = useCallback(() => {
    setIsDismissing(true);
    setTimeout(() => {
      onDismiss?.();
    }, shouldReduceMotion ? 0 : 300);
  }, [onDismiss, shouldReduceMotion]);

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      setIsExpanded(!isExpanded);
    }
  }, [isExpanded]);

  // Memoize the metrics section to prevent unnecessary re-renders
  const metricsSection = useMemo(() => {
    if (!metrics.length) return null;
    return (
      <div 
        className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4"
        role="group"
        aria-label="Detailed metrics"
      >
        {metrics.map((metric, index) => (
          <MemoizedMetric key={index} metric={metric} />
        ))}
      </div>
    );
  }, [metrics]);

  // Memoize the tags section
  const tagsSection = useMemo(() => {
    if (!tags.length) return null;
    return (
      <div 
        className="flex flex-wrap gap-2 mb-4"
        role="list"
        aria-label="Tags"
      >
        {tags.map((tag, index) => (
          <MemoizedTag key={index} tag={tag} />
        ))}
      </div>
    );
  }, [tags]);

  // Memoize the actions section
  const actionsSection = useMemo(() => {
    if (!actions.length) return null;
    return (
      <div 
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Actions"
      >
        {actions.map((action, index) => (
          <MemoizedAction key={index} action={action} />
        ))}
      </div>
    );
  }, [actions]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Clear any pending timeouts
      if (isDismissing) {
        clearTimeout(handleDismiss as unknown as number);
      }
    };
  }, [isDismissing, handleDismiss]);

  const animationConfig = useMemo(() => ({
    ...cardVariants,
    transition: {
      duration: shouldReduceMotion ? 0 : 0.2,
      ease: 'easeInOut',
    },
  }), [shouldReduceMotion]);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        ref={cardRef}
        layout
        variants={animationConfig}
        initial="hidden"
        animate={isDismissing ? "exit" : "visible"}
        exit="exit"
        className={`bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden ${className}`}
        role="article"
        aria-labelledby={`${title}-heading`}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        layoutId={`card-${title}`}
      >
        <div className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <motion.span 
                  className={`px-2 py-0.5 text-xs rounded-full ${priorityColors[priority]}`}
                  role="status"
                  aria-label={`Priority: ${priority}`}
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
                >
                  {priority}
                </motion.span>
                <span className="text-sm text-gray-500" aria-label={`Category: ${category}`}>{category}</span>
              </div>
              <motion.h3 
                id={`${title}-heading`} 
                className="text-lg font-semibold mb-2"
                layout
              >
                {title}
              </motion.h3>
              <motion.p 
                className="text-gray-600 mb-4"
                layout
              >
                {description}
              </motion.p>
            </div>
            {onDismiss && (
              <motion.button
                onClick={handleDismiss}
                className="text-gray-400 hover:text-gray-600 transition-colors p-2"
                aria-label="Dismiss recommendation"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </motion.button>
            )}
          </div>

          <motion.div 
            className="flex items-center gap-4 mb-4" 
            role="group" 
            aria-label="Metrics"
            layout
          >
            {impact > 0 && (
              <div className="flex items-center gap-1">
                <span className="text-sm text-gray-500">Impact</span>
                <div 
                  className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden"
                  role="progressbar"
                  aria-valuenow={impact}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <motion.div
                    className="h-full bg-blue-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${impact}%` }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.5, ease: 'easeOut' }}
                  />
                </div>
                <span className="text-sm font-medium">{impact}%</span>
              </div>
            )}
            {confidence > 0 && (
              <div className="flex items-center gap-1">
                <span className="text-sm text-gray-500">Confidence</span>
                <div 
                  className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden"
                  role="progressbar"
                  aria-valuenow={confidence}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <motion.div
                    className="h-full bg-green-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${confidence}%` }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.5, ease: 'easeOut' }}
                  />
                </div>
                <span className="text-sm font-medium">{confidence}%</span>
              </div>
            )}
          </motion.div>

          <AnimatePresence mode="wait">
            {tagsSection}
            {metricsSection}
            {actionsSection}
          </AnimatePresence>
        </div>
      </motion.div>
    </AnimatePresence>
  );
});

RecommendationCard.displayName = 'RecommendationCard';

export default RecommendationCard; 