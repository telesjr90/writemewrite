import { Editor as MonacoEditor } from '@monaco-editor/react';
import React from 'react';
import { useEditor } from '../contexts/EditorContext';
import { EditorProps } from '../types';
import { defaultEditorConfig } from '../utils/config';
import './editor.css';
import { EditorStatusBar } from './EditorStatusBar';
import { EditorToolbar } from './EditorToolbar';

export const Editor: React.FC<EditorProps> = ({
  content,
  onChange,
  onSave,
  readOnly = false,
  language = 'markdown',
  theme = 'vs-light',
  options = {},
}) => {
  const { config, updateState } = useEditor();

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined && onChange) {
      onChange(value);
      updateState({ content: value });
    }
  };

  const editorOptions = {
    ...defaultEditorConfig,
    ...options,
    readOnly,
  };

  return (
    <div className="editor-wrapper">
      <EditorToolbar />
      <div className="monaco-editor-container">
        <MonacoEditor
          height="100%"
          language={language}
          value={content}
          onChange={handleEditorChange}
          theme={theme}
          options={editorOptions}
        />
      </div>
      <EditorStatusBar />
    </div>
  );
};
