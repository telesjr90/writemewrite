import { useRecoilState, useRecoilValue } from 'recoil';
import { Settings, settingsState } from '../atoms/settings';
import {
  editorConfigSelector,
  fontSizeSelector,
  themeSelector,
} from '../selectors/settings';

export function useSettings() {
  const [settings, setSettings] = useRecoilState(settingsState);

  const updateSettings = (updates: Partial<Settings>) => {
    setSettings(current => ({
      ...current,
      ...updates,
    }));
  };

  return {
    settings,
    updateSettings,
    setSettings,
  };
}

export function useEditorConfig() {
  return useRecoilValue(editorConfigSelector);
}

export function useFontSize() {
  return useRecoilValue(fontSizeSelector);
}

export function useTheme() {
  return useRecoilValue(themeSelector);
}
