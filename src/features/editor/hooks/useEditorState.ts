import { editor } from 'monaco-editor';
import { useCallback, useEffect, useState } from 'react';
import { EditorInstance, EditorState } from '../types';

export const useEditorState = (
  initialContent: string = '',
  onChange?: (content: string) => void
) => {
  const [content, setContent] = useState(initialContent);
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 });
  const [editorInstance, setEditorInstance] = useState<EditorInstance | null>(
    null
  );

  useEffect(() => {
    if (editorInstance) {
      const disposable = editorInstance.editor.onDidChangeCursorPosition(e => {
        setCursorPosition({
          line: e.position.lineNumber,
          column: e.position.column,
        });
      });

      return () => {
        disposable.dispose();
      };
    }
  }, [editorInstance]);

  const handleContentChange = useCallback(
    (newContent: string) => {
      setContent(newContent);
      onChange?.(newContent);
    },
    [onChange]
  );

  const handleCursorChange = useCallback(
    (e: editor.ICursorPositionChangedEvent) => {
      setCursorPosition({
        line: e.position.lineNumber,
        column: e.position.column,
      });
    },
    []
  );

  const getState = useCallback((): EditorState => {
    if (!editorInstance) {
      return {
        content,
      };
    }

    return {
      content,
      selection: editorInstance.editor.getSelection() || undefined,
      scrollPosition: editorInstance.editor.getScrollPosition(),
      viewState: editorInstance.editor.saveViewState() || undefined,
    };
  }, [content, editorInstance]);

  const setState = useCallback(
    (state: EditorState) => {
      if (!editorInstance) return;

      if (state.content !== content) {
        handleContentChange(state.content);
      }

      if (state.selection) {
        editorInstance.editor.setSelection(state.selection);
      }

      if (state.scrollPosition) {
        editorInstance.editor.setScrollPosition(state.scrollPosition);
      }

      if (state.viewState) {
        editorInstance.editor.restoreViewState(state.viewState);
      }
    },
    [content, editorInstance, handleContentChange]
  );

  return {
    content,
    cursorPosition,
    editorInstance,
    handleContentChange,
    handleCursorChange,
    setEditorInstance,
    getState,
    setState,
  };
};
