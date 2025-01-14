import { editor } from 'monaco-editor';
import { EditorConfig } from '../types';

export const defaultEditorConfig: editor.IStandaloneEditorConstructionOptions =
  {
    theme: 'vs-light',
    fontSize: 14,
    lineNumbers: 'on',
    wordWrap: 'on',
    minimap: { enabled: false },
    formatOnType: true,
    suggestOnTriggerCharacters: true,
    lineHeight: 1.6,
    padding: { top: 16, bottom: 16 },
    scrollBeyondLastLine: false,
    folding: true,
    renderLineHighlight: 'line',
    language: 'markdown',
  };

export const markdownLanguageConfig = {
  comments: {
    blockComment: ['<!--', '-->'],
  },
  brackets: [
    ['{', '}'],
    ['[', ']'],
    ['(', ')'],
  ],
  autoClosingPairs: [
    { open: '{', close: '}' },
    { open: '[', close: ']' },
    { open: '(', close: ')' },
    { open: '*', close: '*' },
    { open: '_', close: '_' },
    { open: '`', close: '`' },
  ],
  surroundingPairs: [
    { open: '{', close: '}' },
    { open: '[', close: ']' },
    { open: '(', close: ')' },
    { open: '*', close: '*' },
    { open: '_', close: '_' },
    { open: '`', close: '`' },
  ],
};

export const defaultConfig: EditorConfig = {
  theme: 'light',
  fontSize: 14,
  lineNumbers: true,
  wordWrap: 'on',
  formatOnType: true,
  suggestOnTriggerCharacters: true,
  minimap: {
    enabled: false,
  },
};
