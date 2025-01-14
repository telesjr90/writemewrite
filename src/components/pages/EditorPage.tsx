import React from 'react';
import { Editor } from '../Editor/Editor';
import styles from './EditorPage.module.scss';

interface EditorPageProps {
  value: string;
  onChange: (value: string) => void;
}

const EditorPage: React.FC<EditorPageProps> = ({ value, onChange }) => {
  return (
    <div className={styles.editorPage}>
      <div className={styles.header}>
        <h1>Editor</h1>
      </div>
      <div className={styles.editorContainer}>
        <Editor value={value} onChange={onChange} />
      </div>
    </div>
  );
};

export default EditorPage;
