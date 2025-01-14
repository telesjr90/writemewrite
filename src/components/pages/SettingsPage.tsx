import * as React from 'react';
import { useTheme } from '../../context/ThemeContext';
import styles from './SettingsPage.module.scss';

interface Settings {
  general: {
    autoSave: boolean;
    autoSaveInterval: number;
    wordCountTarget: number;
  };
  editor: {
    fontSize: number;
    lineHeight: number;
    showLineNumbers: boolean;
    spellCheck: boolean;
  };
  analysis: {
    autoAnalyze: boolean;
    showSuggestions: boolean;
    minWordCount: number;
  };
}

export const SettingsPage: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [settings, setSettings] = React.useState<Settings>({
    general: {
      autoSave: true,
      autoSaveInterval: 30,
      wordCountTarget: 2000,
    },
    editor: {
      fontSize: 16,
      lineHeight: 1.6,
      showLineNumbers: true,
      spellCheck: true,
    },
    analysis: {
      autoAnalyze: true,
      showSuggestions: true,
      minWordCount: 500,
    },
  });

  const handleSettingChange = (
    category: keyof Settings,
    setting: string,
    value: any
  ) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [setting]: value,
      },
    }));
  };

  return (
    <div className={styles.settingsPage}>
      <div className={styles.editorToolbar}>
        <button className={styles.toolbarButton}>Save Changes</button>
        <button className={styles.toolbarButton}>Reset Defaults</button>
        <button className={styles.toolbarButton}>Export Settings</button>
      </div>
      <div className={styles.settingsContent}>
        <div className={styles.settingsSection}>
          <h2>Theme</h2>
          <div className={styles.settingGroup}>
            <label>Color Theme</label>
            <button className={styles.themeToggle} onClick={toggleTheme}>
              {theme === 'dark' ? '🌙 Dark' : '☀️ Light'}
            </button>
          </div>
        </div>

        <div className={styles.settingsSection}>
          <h2>General</h2>
          <div className={styles.settingGroup}>
            <label>Auto Save</label>
            <label className={styles.switch}>
              <input
                type="checkbox"
                checked={settings.general.autoSave}
                onChange={e =>
                  handleSettingChange('general', 'autoSave', e.target.checked)
                }
              />
              <span className={styles.slider} />
            </label>
          </div>
          <div className={styles.settingGroup}>
            <label>Auto Save Interval (seconds)</label>
            <input
              type="number"
              value={settings.general.autoSaveInterval}
              onChange={e =>
                handleSettingChange(
                  'general',
                  'autoSaveInterval',
                  parseInt(e.target.value)
                )
              }
              min="10"
              max="300"
            />
          </div>
          <div className={styles.settingGroup}>
            <label>Daily Word Count Target</label>
            <input
              type="number"
              value={settings.general.wordCountTarget}
              onChange={e =>
                handleSettingChange(
                  'general',
                  'wordCountTarget',
                  parseInt(e.target.value)
                )
              }
              min="100"
              step="100"
            />
          </div>
        </div>

        <div className={styles.settingsSection}>
          <h2>Editor</h2>
          <div className={styles.settingGroup}>
            <label>Font Size (px)</label>
            <input
              type="number"
              value={settings.editor.fontSize}
              onChange={e =>
                handleSettingChange(
                  'editor',
                  'fontSize',
                  parseInt(e.target.value)
                )
              }
              min="12"
              max="24"
            />
          </div>
          <div className={styles.settingGroup}>
            <label>Line Height</label>
            <input
              type="number"
              value={settings.editor.lineHeight}
              onChange={e =>
                handleSettingChange(
                  'editor',
                  'lineHeight',
                  parseFloat(e.target.value)
                )
              }
              min="1"
              max="2"
              step="0.1"
            />
          </div>
          <div className={styles.settingGroup}>
            <label>Show Line Numbers</label>
            <label className={styles.switch}>
              <input
                type="checkbox"
                checked={settings.editor.showLineNumbers}
                onChange={e =>
                  handleSettingChange(
                    'editor',
                    'showLineNumbers',
                    e.target.checked
                  )
                }
              />
              <span className={styles.slider} />
            </label>
          </div>
          <div className={styles.settingGroup}>
            <label>Spell Check</label>
            <label className={styles.switch}>
              <input
                type="checkbox"
                checked={settings.editor.spellCheck}
                onChange={e =>
                  handleSettingChange('editor', 'spellCheck', e.target.checked)
                }
              />
              <span className={styles.slider} />
            </label>
          </div>
        </div>

        <div className={styles.settingsSection}>
          <h2>Analysis</h2>
          <div className={styles.settingGroup}>
            <label>Auto Analyze</label>
            <label className={styles.switch}>
              <input
                type="checkbox"
                checked={settings.analysis.autoAnalyze}
                onChange={e =>
                  handleSettingChange(
                    'analysis',
                    'autoAnalyze',
                    e.target.checked
                  )
                }
              />
              <span className={styles.slider} />
            </label>
          </div>
          <div className={styles.settingGroup}>
            <label>Show Suggestions</label>
            <label className={styles.switch}>
              <input
                type="checkbox"
                checked={settings.analysis.showSuggestions}
                onChange={e =>
                  handleSettingChange(
                    'analysis',
                    'showSuggestions',
                    e.target.checked
                  )
                }
              />
              <span className={styles.slider} />
            </label>
          </div>
          <div className={styles.settingGroup}>
            <label>Minimum Word Count for Analysis</label>
            <input
              type="number"
              value={settings.analysis.minWordCount}
              onChange={e =>
                handleSettingChange(
                  'analysis',
                  'minWordCount',
                  parseInt(e.target.value)
                )
              }
              min="100"
              step="100"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
