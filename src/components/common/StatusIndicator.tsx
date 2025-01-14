interface StatusIndicatorProps {
  active: boolean;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ active }) => {
  return (
    <div
      className={`w-2 h-2 rounded-full ${
        active ? 'bg-blue-500 animate-pulse' : 'bg-gray-300'
      }`}
      role="status"
      aria-label={active ? 'Processing' : 'Idle'}
    />
  );
};
