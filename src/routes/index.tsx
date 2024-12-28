import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { RouteWrapper } from '../components/common/RouteWrapper';
import { withLazyLoading } from '../utils/lazyLoad';
import { performanceMonitor } from '../performance/monitor';
import { logger } from '../logging/config';

// Lazy load components with performance monitoring
const BeliefSystemAnalysis = withLazyLoading(
  () => import('../components/analysis/BeliefSystemAnalysisView').then(m => ({ default: m.BeliefSystemAnalysisView })),
  {
    onLoad: () => logger.debug('BeliefSystemAnalysis component loaded'),
    onError: (error: Error) => logger.error('Failed to load BeliefSystemAnalysis', { error })
  }
);

const CognitiveAnalysis = withLazyLoading(
  () => import('../components/analysis/CognitiveAnalysisView').then(m => ({ default: m.CognitiveAnalysisView })),
  {
    onLoad: () => logger.debug('CognitiveAnalysis component loaded'),
    onError: (error: Error) => logger.error('Failed to load CognitiveAnalysis', { error })
  }
);

const DomainAnalysis = withLazyLoading(
  () => import('../components/analysis/DomainAnalysisView').then(m => ({ default: m.DomainAnalysisView })),
  {
    onLoad: () => logger.debug('DomainAnalysis component loaded'),
    onError: (error: Error) => logger.error('Failed to load DomainAnalysis', { error })
  }
);

const ImpactAnalysis = withLazyLoading(
  () => import('../components/analysis/ImpactAnalysisView').then(m => ({ default: m.ImpactAnalysisView })),
  {
    onLoad: () => logger.debug('ImpactAnalysis component loaded'),
    onError: (error: Error) => logger.error('Failed to load ImpactAnalysis', { error })
  }
);

const TrendAnalysis = withLazyLoading(
  () => import('../components/analysis/TrendAnalysisView').then(m => ({ default: m.TrendAnalysisView })),
  {
    onLoad: () => logger.debug('TrendAnalysis component loaded'),
    onError: (error: Error) => logger.error('Failed to load TrendAnalysis', { error })
  }
);

const MonitoringDashboard = withLazyLoading(
  () => import('../components/monitoring/MonitoringDashboard').then(m => ({ default: m.MonitoringDashboard })),
  {
    onLoad: () => logger.debug('MonitoringDashboard component loaded'),
    onError: (error: Error) => logger.error('Failed to load MonitoringDashboard', { error })
  }
);

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/analysis">
        <Route 
          path="belief-system" 
          element={
            <RouteWrapper 
              routePath="/analysis/belief-system"
              prefetchPaths={['/analysis/cognitive', '/analysis/domain']}
            >
              <BeliefSystemAnalysis />
            </RouteWrapper>
          } 
        />
        <Route 
          path="cognitive" 
          element={
            <RouteWrapper 
              routePath="/analysis/cognitive"
              prefetchPaths={['/analysis/domain', '/analysis/impact']}
            >
              <CognitiveAnalysis />
            </RouteWrapper>
          } 
        />
        <Route 
          path="domain" 
          element={
            <RouteWrapper 
              routePath="/analysis/domain"
              prefetchPaths={['/analysis/impact', '/analysis/trend']}
            >
              <DomainAnalysis />
            </RouteWrapper>
          } 
        />
        <Route 
          path="impact" 
          element={
            <RouteWrapper 
              routePath="/analysis/impact"
              prefetchPaths={['/analysis/trend', '/monitoring']}
            >
              <ImpactAnalysis />
            </RouteWrapper>
          } 
        />
        <Route 
          path="trend" 
          element={
            <RouteWrapper 
              routePath="/analysis/trend"
              prefetchPaths={['/monitoring']}
            >
              <TrendAnalysis />
            </RouteWrapper>
          } 
        />
      </Route>
      <Route 
        path="/monitoring" 
        element={
          <RouteWrapper 
            routePath="/monitoring"
            prefetchPaths={['/analysis/belief-system']}
          >
            <MonitoringDashboard />
          </RouteWrapper>
        } 
      />
    </Routes>
  );
}; 