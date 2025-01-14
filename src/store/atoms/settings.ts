import { atom } from 'recoil';
import { persistAtom } from '../effects/persistence';

export interface Settings {
  fontSize: number;
  lineHeight: number;
  fontFamily: string;
  showLineNumbers: boolean;
  wordWrap: boolean;
  autoSave: boolean;
  theme: 'light' | 'dark' | 'high-contrast';
}

export const defaultSettings: Settings = {
  fontSize: 16,
  lineHeight: 1.5,
  fontFamily: 'Inter, system-ui, sans-serif',
  showLineNumbers: true,
  wordWrap: true,
  autoSave: true,
  theme: 'light',
};

export const settingsState = atom<Settings>({
  key: 'settings',
  default: defaultSettings,
  effects: [persistAtom('settings')],
});
