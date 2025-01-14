import { editor } from 'monaco-editor';

export type EditorTheme = 'vs' | 'vs-dark' | 'hc-black';

export interface EditorState {
  content: string;
  selection?: editor.ISelection;
  scrollPosition?: editor.IScrollPosition;
  viewState?: editor.ICodeEditorViewState;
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
  onAnalyze?: () => void;
  wordCount?: number;
  readingTime?: number;
  isAnalyzing?: boolean;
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
  wordWrap: 'on' | 'off';
  formatOnType: boolean;
  suggestOnTriggerCharacters: boolean;
  minimap: {
    enabled: boolean;
  };
}

export interface TextAnalysis {
  readability: {
    score: number;
    level: string;
    suggestions: string[];
  };
  style: {
    passiveVoice: number;
    sentenceLengthVariation: number;
    suggestions: string[];
  };
  structure: {
    paragraphCount: number;
    sentenceCount: number;
    suggestions: string[];
  };
  emotions: {
    dominant: string;
    intensity: number;
    suggestions: string[];
  };
}

export interface AnalysisFeedback {
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  details?: string;
}

export interface EditorMetrics {
  performance: {
    loadTime: number;
    renderTime: number;
    scrollFPS: number;
    memoryUsage: number;
  };
  features: {
    charactersDetected: number;
    chaptersIdentified: number;
    activeDecorations: number;
  };
}
