import React, { useCallback, useEffect, useState } from 'react';

export interface FocusModeConfig {
  backgroundColor: string;
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  maxWidth: string;
  theme: 'light' | 'dark';
}

interface FocusModeProps {
  initialConfig?: Partial<FocusModeConfig>;
  onConfigChange?: (config: FocusModeConfig) => void;
  children: React.ReactNode;
}

const defaultConfig: FocusModeConfig = {
  backgroundColor: '#fafafa',
  fontFamily: 'Georgia, serif',
  fontSize: 16,
  lineHeight: 1.6,
  maxWidth: '800px',
  theme: 'light',
};

export const FocusMode: React.FC<FocusModeProps> = ({
  initialConfig,
  onConfigChange,
  children,
}) => {
  const [isActive, setIsActive] = useState(false);
  const [config, setConfig] = useState<FocusModeConfig>({
    ...defaultConfig,
    ...initialConfig,
  });

  const toggleFocusMode = useCallback(() => {
    setIsActive(prev => !prev);
  }, []);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsActive(false);
      }
      if (e.ctrlKey && e.key === 'f') {
        e.preventDefault();
        toggleFocusMode();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [toggleFocusMode]);

  useEffect(() => {
    if (onConfigChange) {
      onConfigChange(config);
    }
  }, [config, onConfigChange]);

  const containerStyle: React.CSSProperties = {
    backgroundColor: isActive ? config.backgroundColor : 'transparent',
    fontFamily: config.fontFamily,
    fontSize: `${config.fontSize}px`,
    lineHeight: config.lineHeight,
    maxWidth: isActive ? config.maxWidth : 'none',
    margin: '0 auto',
    padding: isActive ? '2rem' : '0',
    transition: 'all 0.3s ease-in-out',
    height: '100%',
    position: 'relative',
  };

  const overlayStyle: React.CSSProperties = isActive
    ? {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor:
          config.theme === 'dark' ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.8)',
        zIndex: 9,
        transition: 'all 0.3s ease-in-out',
      }
    : {};

  const contentStyle: React.CSSProperties = {
    position: 'relative',
    zIndex: isActive ? 10 : 'auto',
    backgroundColor: isActive ? config.backgroundColor : 'transparent',
    borderRadius: isActive ? '8px' : '0',
    boxShadow: isActive ? '0 4px 12px rgba(0,0,0,0.1)' : 'none',
  };

  return (
    <>
      {isActive && <div style={overlayStyle} />}
      <div style={containerStyle}>
        <div style={contentStyle}>
          <div className="focus-mode-controls">
            <button
              onClick={toggleFocusMode}
              className="focus-mode-toggle"
              title={
                isActive ? 'Exit Focus Mode (Esc)' : 'Enter Focus Mode (Ctrl+F)'
              }
            >
              {isActive ? 'Exit Focus Mode' : 'Focus Mode'}
            </button>
          </div>
          {children}
        </div>
      </div>
    </>
  );
};

export const useFocusMode = (initialConfig?: Partial<FocusModeConfig>) => {
  const [config, setConfig] = useState<FocusModeConfig>({
    ...defaultConfig,
    ...initialConfig,
  });

  const updateConfig = useCallback((newConfig: Partial<FocusModeConfig>) => {
    setConfig(prev => ({ ...prev, ...newConfig }));
  }, []);

  return {
    config,
    updateConfig,
  };
};
