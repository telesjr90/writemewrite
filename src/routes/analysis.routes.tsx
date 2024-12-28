import React from 'react';
const { lazy, Suspense } = React;
import { RouteObject } from 'react-router-dom';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

// Lazy load components
const BeliefSystemAnalysisView = lazy(() => 
  import('../components/analysis/BeliefSystemAnalysisView').then(m => ({
    default: m.BeliefSystemAnalysisView
  }))
);

const CognitiveAnalysisView = lazy(() => 
  import('../components/analysis/CognitiveAnalysisView').then(m => ({
    default: m.CognitiveAnalysisView
  }))
);

const DomainAnalysisView = lazy(() => 
  import('../components/analysis/DomainAnalysisView').then(m => ({
    default: m.DomainAnalysisView
  }))
);

const ImpactAnalysisView = lazy(() => 
  import('../components/analysis/ImpactAnalysisView').then(m => ({
    default: m.ImpactAnalysisView
  }))
);

const TrendAnalysisView = lazy(() => 
  import('../components/analysis/TrendAnalysisView').then(m => ({
    default: m.TrendAnalysisView
  }))
);

const AnalysisController = lazy(() => 
  import('../components/analysis/AnalysisController').then(m => ({
    default: m.AnalysisController
  }))
);

// Wrap component with Suspense
const withSuspense = (Component: React.ComponentType) => (
  <Suspense fallback={<LoadingSpinner />}>
    <Component />
  </Suspense>
);

export const analysisRoutes: RouteObject[] = [
  {
    path: '/analysis',
    element: withSuspense(AnalysisController),
    children: [
      {
        path: 'belief-system',
        element: withSuspense(BeliefSystemAnalysisView)
      },
      {
        path: 'cognitive',
        element: withSuspense(CognitiveAnalysisView)
      },
      {
        path: 'domain',
        element: withSuspense(DomainAnalysisView)
      },
      {
        path: 'impact',
        element: withSuspense(ImpactAnalysisView)
      },
      {
        path: 'trend',
        element: withSuspense(TrendAnalysisView)
      }
    ]
  }
]; 