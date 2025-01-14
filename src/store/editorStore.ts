import type { editor } from 'monaco-editor';
import { create } from 'zustand';

interface EditorState {
  viewState: {
    content: string;
    viewState: editor.ICodeEditorViewState;
  } | null;
  saveViewState: (state: {
    content: string;
    viewState: editor.ICodeEditorViewState;
  }) => void;
  restoreViewState: () => {
    content: string;
    viewState: editor.ICodeEditorViewState;
  } | null;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  viewState: null,
  saveViewState: state => set({ viewState: state }),
  restoreViewState: () => get().viewState,
}));
