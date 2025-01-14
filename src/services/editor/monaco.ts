import * as monaco from 'monaco-editor';
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import cssWorker from 'monaco-editor/esm/vs/language/css/css.worker?worker';
import htmlWorker from 'monaco-editor/esm/vs/language/html/html.worker?worker';
import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker';
import tsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker';

// @ts-ignore
self.MonacoEnvironment = {
  getWorker(_: any, label: string) {
    switch (label) {
      case 'json':
        return new jsonWorker();
      case 'css':
      case 'scss':
      case 'less':
        return new cssWorker();
      case 'html':
      case 'handlebars':
      case 'razor':
        return new htmlWorker();
      case 'typescript':
      case 'javascript':
        return new tsWorker();
      default:
        return new editorWorker();
    }
  },
};

// Initialize Monaco editor with custom settings
export function initializeMonaco() {
  // Define custom theme
  monaco.editor.defineTheme('project-bolt-light', {
    base: 'vs',
    inherit: true,
    rules: [
      { token: 'heading', foreground: '1a56db', fontStyle: 'bold' },
      { token: 'strong', fontStyle: 'bold' },
      { token: 'emphasis', fontStyle: 'italic' },
      { token: 'link', foreground: '2563eb' },
      { token: 'list', foreground: '4b5563' },
    ],
    colors: {
      'editor.background': '#ffffff',
      'editor.foreground': '#1f2937',
      'editor.lineHighlightBackground': '#f3f4f6',
      'editorCursor.foreground': '#3b82f6',
      'editor.selectionBackground': '#bfdbfe',
      'editor.inactiveSelectionBackground': '#e5e7eb',
    },
  });

  monaco.editor.defineTheme('project-bolt-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'heading', foreground: '60a5fa', fontStyle: 'bold' },
      { token: 'strong', fontStyle: 'bold' },
      { token: 'emphasis', fontStyle: 'italic' },
      { token: 'link', foreground: '3b82f6' },
      { token: 'list', foreground: '9ca3af' },
    ],
    colors: {
      'editor.background': '#1f2937',
      'editor.foreground': '#f3f4f6',
      'editor.lineHighlightBackground': '#374151',
      'editorCursor.foreground': '#60a5fa',
      'editor.selectionBackground': '#3b82f6',
      'editor.inactiveSelectionBackground': '#4b5563',
    },
  });

  // Configure markdown language
  monaco.languages.register({ id: 'markdown' });
  monaco.languages.setMonarchTokensProvider('markdown', {
    tokenizer: {
      root: [
        [/^#.*/, 'heading'],
        [/\*\*([^*]|\*[^*])*\*\*/, 'strong'],
        [/\*([^*])*\*/, 'emphasis'],
        [/_([^_])*_/, 'emphasis'],
        [/`[^`]*`/, 'code'],
        [/\[([^\]]*)\]\(([^)]*)\)/, 'link'],
        [/^\s*[-*+]\s.*$/, 'list'],
        [/^\s*\d+\.\s.*$/, 'list'],
      ],
    },
  });

  // Configure markdown completion
  monaco.languages.registerCompletionItemProvider('markdown', {
    provideCompletionItems: (model, position) => {
      const suggestions = [
        {
          label: 'bold',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: '**${1:text}**',
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Bold text',
          range: {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: position.column,
            endColumn: position.column,
          },
        },
        {
          label: 'italic',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: '*${1:text}*',
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Italic text',
          range: {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: position.column,
            endColumn: position.column,
          },
        },
        {
          label: 'heading',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: '# ${1:heading}',
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Heading',
          range: {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: position.column,
            endColumn: position.column,
          },
        },
        {
          label: 'link',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: '[${1:text}](${2:url})',
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Link',
          range: {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: position.column,
            endColumn: position.column,
          },
        },
        {
          label: 'code',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: '`${1:code}`',
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Inline code',
          range: {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: position.column,
            endColumn: position.column,
          },
        },
        {
          label: 'codeblock',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: '```${1:language}\n${2:code}\n```',
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Code block',
          range: {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: position.column,
            endColumn: position.column,
          },
        },
      ];

      return { suggestions };
    },
  });
}
