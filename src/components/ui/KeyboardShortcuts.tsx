import React, { useEffect, useState } from 'react';

interface Shortcut {
  key: string;
  description: string;
  command: string;
  action: () => void;
}

interface KeyboardShortcutsProps {
  shortcuts: Shortcut[];
  isEnabled?: boolean;
}

export const KeyboardShortcuts: React.FC<KeyboardShortcutsProps> = ({
  shortcuts,
  isEnabled = true
}) => {
  const [showHelp, setShowHelp] = useState(false);
  const [activeShortcuts, setActiveShortcuts] = useState<string[]>([]);

  useEffect(() => {
    if (!isEnabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in input fields
      if (event.target instanceof HTMLInputElement ||
          event.target instanceof HTMLTextAreaElement) {
        return;
      }

      // Check for help shortcut (?)
      if (event.key === '?' && !event.shiftKey && !event.ctrlKey && !event.altKey) {
        setShowHelp(prev => !prev);
        event.preventDefault();
        return;
      }

      // Track pressed keys for combinations
      const pressedKey = event.key.toLowerCase();
      setActiveShortcuts(prev => [...prev, pressedKey]);

      // Check for matching shortcuts
      for (const shortcut of shortcuts) {
        const keys = shortcut.command.toLowerCase().split('+');
        const isMatch = keys.every(key =>
          (key === 'ctrl' && event.ctrlKey) ||
          (key === 'shift' && event.shiftKey) ||
          (key === 'alt' && event.altKey) ||
          key === pressedKey
        );

        if (isMatch) {
          event.preventDefault();
          shortcut.action();
          break;
        }
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      const releasedKey = event.key.toLowerCase();
      setActiveShortcuts(prev => prev.filter(key => key !== releasedKey));
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
    };
  }, [shortcuts, isEnabled]);

  if (!isEnabled) return null;

  return (
    <>
      {showHelp && (
        <div className="keyboard-shortcuts-help">
          <div className="help-overlay" onClick={() => setShowHelp(false)} />
          <div className="help-dialog">
            <div className="help-header">
              <h2>Keyboard Shortcuts</h2>
              <button
                className="close-button"
                onClick={() => setShowHelp(false)}
                title="Close"
              >
                ×
              </button>
            </div>
            <div className="shortcuts-list">
              {shortcuts.map((shortcut, index) => (
                <div key={index} className="shortcut-item">
                  <div className="shortcut-command">
                    {shortcut.command.split('+').map((key, i) => (
                      <React.Fragment key={i}>
                        {i > 0 && <span className="key-separator">+</span>}
                        <kbd className={`key ${activeShortcuts.includes(key.toLowerCase()) ? 'active' : ''}`}>
                          {key}
                        </kbd>
                      </React.Fragment>
                    ))}
                  </div>
                  <div className="shortcut-description">
                    {shortcut.description}
                  </div>
                </div>
              ))}
            </div>
            <div className="help-footer">
              <p>Press <kbd>?</kbd> to toggle this help dialog</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
