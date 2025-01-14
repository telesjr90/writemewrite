import React, { useState } from 'react';
import { MaterialIcon } from '../../common/MaterialIcon';
import styles from './Toolbar.module.scss';

interface ToolbarProps {
  onFocusModeToggle: () => void;
  isFocusMode: boolean;
  onFileUploadClick: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  onFocusModeToggle,
  isFocusMode,
  onFileUploadClick,
}) => {
  const [fontSize, setFontSize] = useState('16');
  const [activeButtons, setActiveButtons] = useState<string[]>([]);

  const toggleButton = (buttonId: string) => {
    setActiveButtons(prev =>
      prev.includes(buttonId)
        ? prev.filter(id => id !== buttonId)
        : [...prev, buttonId]
    );
  };

  return (
    <div className={styles.toolbar}>
      {/* File Operations */}
      <div className={styles.toolbarGroup}>
        <button
          className={styles.toolbarButton}
          onClick={onFileUploadClick}
          title="Open File (Ctrl+O)"
        >
          <MaterialIcon>upload_file</MaterialIcon>
        </button>
      </div>

      <div className={styles.toolbarSeparator} />

      {/* Text Style Controls */}
      <div className={styles.toolbarGroup}>
        <button
          className={`${styles.toolbarButton} ${
            activeButtons.includes('bold') ? styles.active : ''
          }`}
          onClick={() => toggleButton('bold')}
          title="Bold (Ctrl+B)"
        >
          <MaterialIcon>format_bold</MaterialIcon>
        </button>
        <button
          className={`${styles.toolbarButton} ${
            activeButtons.includes('italic') ? styles.active : ''
          }`}
          onClick={() => toggleButton('italic')}
          title="Italic (Ctrl+I)"
        >
          <MaterialIcon>format_italic</MaterialIcon>
        </button>
        <button
          className={`${styles.toolbarButton} ${
            activeButtons.includes('underline') ? styles.active : ''
          }`}
          onClick={() => toggleButton('underline')}
          title="Underline (Ctrl+U)"
        >
          <MaterialIcon>format_underlined</MaterialIcon>
        </button>
      </div>

      <div className={styles.toolbarSeparator} />

      {/* Paragraph Style Controls */}
      <div className={styles.toolbarGroup}>
        <div className={`${styles.toolbarDropdown} ${styles.headingDropdown}`}>
          <select>
            <option value="p">Paragraph</option>
            <option value="h1">Heading 1</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
          </select>
          <MaterialIcon>expand_more</MaterialIcon>
        </div>
      </div>

      <div className={styles.toolbarSeparator} />

      {/* Font Controls */}
      <div className={styles.toolbarGroup}>
        <div className={`${styles.toolbarDropdown} ${styles.fontSizeDropdown}`}>
          <select value={fontSize} onChange={e => setFontSize(e.target.value)}>
            <option value="12">12</option>
            <option value="14">14</option>
            <option value="16">16</option>
            <option value="18">18</option>
            <option value="20">20</option>
            <option value="24">24</option>
          </select>
          <MaterialIcon>expand_more</MaterialIcon>
        </div>
      </div>

      <div className={styles.toolbarSeparator} />

      {/* Alignment Controls */}
      <div className={styles.toolbarGroup}>
        <button
          className={`${styles.toolbarButton} ${
            activeButtons.includes('align-left') ? styles.active : ''
          }`}
          onClick={() => toggleButton('align-left')}
          title="Align Left"
        >
          <MaterialIcon>format_align_left</MaterialIcon>
        </button>
        <button
          className={`${styles.toolbarButton} ${
            activeButtons.includes('align-center') ? styles.active : ''
          }`}
          onClick={() => toggleButton('align-center')}
          title="Align Center"
        >
          <MaterialIcon>format_align_center</MaterialIcon>
        </button>
        <button
          className={`${styles.toolbarButton} ${
            activeButtons.includes('align-right') ? styles.active : ''
          }`}
          onClick={() => toggleButton('align-right')}
          title="Align Right"
        >
          <MaterialIcon>format_align_right</MaterialIcon>
        </button>
      </div>

      <div className={styles.toolbarSeparator} />

      {/* List Controls */}
      <div className={styles.toolbarGroup}>
        <button
          className={`${styles.toolbarButton} ${
            activeButtons.includes('bullet-list') ? styles.active : ''
          }`}
          onClick={() => toggleButton('bullet-list')}
          title="Bullet List"
        >
          <MaterialIcon>format_list_bulleted</MaterialIcon>
        </button>
        <button
          className={`${styles.toolbarButton} ${
            activeButtons.includes('numbered-list') ? styles.active : ''
          }`}
          onClick={() => toggleButton('numbered-list')}
          title="Numbered List"
        >
          <MaterialIcon>format_list_numbered</MaterialIcon>
        </button>
      </div>

      {/* Focus Mode Toggle */}
      <div className={styles.focusModeToggle}>
        <button
          className={`${styles.toolbarButton} ${
            isFocusMode ? styles.active : ''
          }`}
          onClick={onFocusModeToggle}
          title="Toggle Focus Mode"
        >
          <MaterialIcon>remove_red_eye</MaterialIcon>
          <span>Focus Mode</span>
        </button>
      </div>
    </div>
  );
};
