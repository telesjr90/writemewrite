import clsx from 'clsx';
import React, { useEffect, useState } from 'react';
import { AnalysisResult, AnalysisStatus } from '../../types/analysis';
import { ProgressBar } from '../common/ProgressBar';
import { Tab } from '../tabs/Tab';
import { TabPanel } from '../tabs/TabPanel';
import styles from './AnalysisPanel.module.scss';
import { MetricCard } from './components/MetricCard';

type TabId = 'overview' | 'story' | 'connections' | 'style';

interface AnalysisPanelProps {
  isOpen: boolean;
  onClose: () => void;
  content: string;
  metrics?: {
    readability: number;
    engagement: number;
    clarity: number;
    coherence: number;
  };
  loading?: boolean;
}

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({
  isOpen,
  onClose,
  content,
  metrics = {
    readability: 0,
    engagement: 0,
    clarity: 0,
    coherence: 0
  },
  loading = false
}) => {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    if (content && !loading) {
      // Mock analysis result - replace with actual analysis
      setAnalysis({
        status: AnalysisStatus.Complete,
        metrics: {
          readability: metrics.readability,
          engagement: metrics.engagement,
          clarity: metrics.clarity,
          coherence: metrics.coherence
        },
        story: {
          structure: [],
          themes: [],
          characters: []
        },
        connections: {
          relationships: [],
          arcs: []
        },
        style: {
          tone: '',
          voice: '',
          pacing: 0
        }
      });
    }
  }, [content, loading, metrics]);

  return (
    <div className={clsx(styles.analysisPanel, { [styles.open]: isOpen })}>
      <div className={styles.header}>
        <h2>Analysis</h2>
        <button
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Close analysis panel"
        >
          ×
        </button>
      </div>

      <div className={styles.content}>
        <div className={styles.tabs}>
          <Tab
            id="overview"
            label="Overview"
            selected={activeTab === 'overview'}
            onClick={() => setActiveTab('overview')}
          />
          <Tab
            id="story"
            label="Story"
            selected={activeTab === 'story'}
            onClick={() => setActiveTab('story')}
          />
          <Tab
            id="connections"
            label="Connections"
            selected={activeTab === 'connections'}
            onClick={() => setActiveTab('connections')}
          />
          <Tab
            id="style"
            label="Style"
            selected={activeTab === 'style'}
            onClick={() => setActiveTab('style')}
          />
        </div>

        {loading ? (
          <div className={styles.loadingState}>
            <ProgressBar progress={50} />
            <span>Analyzing content...</span>
          </div>
        ) : (
          <>
            <TabPanel id="overview" selected={activeTab === 'overview'}>
              <div className={styles.section}>
                <h4>Key Metrics</h4>
                <div className={styles.metricGrid}>
                  <MetricCard
                    label="Readability"
                    value={metrics.readability}
                    trend={5}
                    icon="📚"
                  />
                  <MetricCard
                    label="Engagement"
                    value={metrics.engagement}
                    trend={2}
                    icon="🎯"
                  />
                  <MetricCard
                    label="Clarity"
                    value={metrics.clarity}
                    trend={-1}
                    icon="💡"
                  />
                  <MetricCard
                    label="Coherence"
                    value={metrics.coherence}
                    trend={3}
                    icon="🔄"
                  />
                </div>
              </div>
            </TabPanel>

            <TabPanel id="story" selected={activeTab === 'story'}>
              <div className={styles.storySection}>
                <h3>Story Structure</h3>
                {/* Story analysis content */}
              </div>
            </TabPanel>

            <TabPanel id="connections" selected={activeTab === 'connections'}>
              <div className={styles.connectionsSection}>
                <h3>Character Relationships</h3>
                {/* Connections analysis content */}
              </div>
            </TabPanel>

            <TabPanel id="style" selected={activeTab === 'style'}>
              <div className={styles.styleSection}>
                <h3>Writing Style</h3>
                {/* Style analysis content */}
              </div>
            </TabPanel>
          </>
        )}
      </div>
    </div>
  );
};

export default AnalysisPanel;
