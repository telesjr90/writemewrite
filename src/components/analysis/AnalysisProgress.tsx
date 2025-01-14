import { LinearProgress, Tooltip } from '@mui/material';

interface AnalysisProgressProps {
  progress: number;
  className?: string;
}

export const AnalysisProgress: React.FC<AnalysisProgressProps> = ({
  progress,
  className,
}) => {
  return (
    <Tooltip title={`Analysis Progress: ${Math.round(progress)}%`}>
      <div className={`flex flex-col ${className}`}>
        <LinearProgress
          variant="determinate"
          value={progress}
          className="w-full"
        />
        <span className="text-xs text-center mt-1">
          Analyzing: {Math.round(progress)}%
        </span>
      </div>
    </Tooltip>
  );
};
