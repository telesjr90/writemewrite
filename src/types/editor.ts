import { editor } from 'monaco-editor';

export type EditorTheme = 'vs' | 'vs-dark' | 'hc-black';

export interface EditorState {
  content: string;
  selection?: {
    startLineNumber: number;
    startColumn: number;
    endLineNumber: number;
    endColumn: number;
  };
  scrollPosition?: {
    scrollTop: number;
    scrollLeft: number;
  };
}

export interface EditorChangeEvent {
  content: string;
  event: editor.IModelContentChangedEvent;
}

export interface EditorInstance {
  editor: editor.IStandaloneCodeEditor;
  model: editor.ITextModel;
}

export interface EditorProps {
  content: string;
  onChange?: (content: string) => void;
  onSave?: () => void;
  readOnly?: boolean;
  language?: string;
  theme?: EditorTheme;
  options?: Partial<editor.IStandaloneEditorConstructionOptions>;
}

export interface TextEditorProps {
  content: string;
  onChange: (content: string) => void;
  onAnalyze: () => void;
  wordCount: number;
  readingTime: number;
}

export interface EditorStatusBarProps {
  wordCount: number;
  readingTime: number;
  isAnalyzing: boolean;
}

export interface EditorCommand {
  id: string;
  keybinding: number;
  handler: () => void;
}

export interface EditorConfig {
  theme: 'light' | 'dark';
  fontSize: number;
  lineNumbers: boolean;
  wordWrap: 'on' | 'off' | 'wordWrapColumn' | 'bounded';
  formatOnType: boolean;
  suggestOnTriggerCharacters: boolean;
  minimap: {
    enabled: boolean;
  };
}
