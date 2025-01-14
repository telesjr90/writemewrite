import React, { useCallback } from 'react';
import { FocusModeConfig } from './FocusMode';

interface FontControlsProps {
  config: FocusModeConfig;
  onConfigChange: (config: Partial<FocusModeConfig>) => void;
  className?: string;
}

interface FontOption {
  label: string;
  value: string;
}

const fontOptions: FontOption[] = [
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Times New Roman', value: 'Times New Roman, serif' },
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Helvetica', value: 'Helvetica, sans-serif' },
  { label: 'Courier New', value: 'Courier New, monospace' },
];

export const FontControls: React.FC<FontControlsProps> = ({
  config,
  onConfigChange,
  className = '',
}) => {
  const handleFontSizeChange = useCallback(
    (delta: number) => {
      const newSize = Math.max(8, Math.min(32, config.fontSize + delta));
      onConfigChange({ fontSize: newSize });
    },
    [config.fontSize, onConfigChange]
  );

  const handleFontFamilyChange = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      onConfigChange({ fontFamily: event.target.value });
    },
    [onConfigChange]
  );

  const handleLineHeightChange = useCallback(
    (delta: number) => {
      const newLineHeight = Math.max(
        1,
        Math.min(2.5, config.lineHeight + delta)
      );
      onConfigChange({ lineHeight: newLineHeight });
    },
    [config.lineHeight, onConfigChange]
  );

  return (
    <div className={`font-controls ${className}`}>
      <div className="font-size-controls">
        <button
          onClick={() => handleFontSizeChange(-1)}
          className="font-size-button"
          title="Decrease Font Size (Ctrl+-)"
        >
          A-
        </button>
        <span className="font-size-display">{config.fontSize}px</span>
        <button
          onClick={() => handleFontSizeChange(1)}
          className="font-size-button"
          title="Increase Font Size (Ctrl++)"
        >
          A+
        </button>
      </div>

      <div className="font-family-controls">
        <select
          value={config.fontFamily}
          onChange={handleFontFamilyChange}
          className="font-family-select"
        >
          {fontOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="line-height-controls">
        <button
          onClick={() => handleLineHeightChange(-0.1)}
          className="line-height-button"
          title="Decrease Line Height"
        >
          ↕-
        </button>
        <span className="line-height-display">
          {config.lineHeight.toFixed(1)}
        </span>
        <button
          onClick={() => handleLineHeightChange(0.1)}
          className="line-height-button"
          title="Increase Line Height"
        >
          ↕+
        </button>
      </div>
    </div>
  );
};

// Keyboard shortcuts hook
export const useFontControlsKeyboardShortcuts = (
  config: FocusModeConfig,
  onConfigChange: (config: Partial<FocusModeConfig>) => void
) => {
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey) {
        switch (e.key) {
          case '+':
          case '=':
            e.preventDefault();
            onConfigChange({
              fontSize: Math.min(32, config.fontSize + 1),
            });
            break;
          case '-':
            e.preventDefault();
            onConfigChange({
              fontSize: Math.max(8, config.fontSize - 1),
            });
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [config.fontSize, onConfigChange]);
};
