import { useAnalysisStore } from '@/store/analysisStore';
import { StatusIndicator } from '../common/StatusIndicator';

export const StatusBar: React.FC = () => {
  const { isAnalyzing, analysisStatus } = useAnalysisStore();

  return (
    <div className="flex items-center justify-between px-4 py-1 bg-surface border-t">
      <div className="flex items-center space-x-2">
        <StatusIndicator active={isAnalyzing} />
        <span className="text-sm">
          {isAnalyzing ? analysisStatus : 'Ready'}
        </span>
      </div>
      {/* Existing StatusBar items */}
    </div>
  );
};

StatusBar.displayName = 'StatusBar';
