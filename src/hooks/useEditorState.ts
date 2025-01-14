import * as monaco from 'monaco-editor';
import { useCallback, useState } from 'react';

export const useEditorState = (
  initialContent: string,
  onChange?: (content: string) => void
) => {
  const [content, setContent] = useState(initialContent);
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 });
  const [editorInstance, setEditorInstance] =
    useState<monaco.editor.IStandaloneCodeEditor | null>(null);

  const handleContentChange = useCallback((newContent: string) => {
    setContent(newContent);
    onChange?.(newContent);
  }, [onChange]);

  const handleCursorChange = useCallback((position: { line: number; column: number }) => {
    setCursorPosition(position);
  }, []);

  return {
    content,
    cursorPosition,
    editorInstance,
    handleContentChange,
    handleCursorChange,
    setEditorInstance
  };
};
