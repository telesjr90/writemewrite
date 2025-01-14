import { selector } from 'recoil';
import { settingsState } from '../atoms/settings';

export const fontSizeSelector = selector({
  key: 'fontSize',
  get: ({ get }) => get(settingsState).fontSize,
});

export const themeSelector = selector({
  key: 'theme',
  get: ({ get }) => get(settingsState).theme,
});

export const editorConfigSelector = selector({
  key: 'editorConfig',
  get: ({ get }) => {
    const settings = get(settingsState);
    return {
      fontSize: settings.fontSize,
      lineHeight: settings.lineHeight,
      fontFamily: settings.fontFamily,
      showLineNumbers: settings.showLineNumbers,
      wordWrap: settings.wordWrap,
    };
  },
});
