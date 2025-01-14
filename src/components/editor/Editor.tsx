import React, { useCallback, useEffect, useState } from 'react';
import styles from './Editor.module.scss';
import { FileUpload } from './FileUpload';
import { Toolbar } from './toolbar/Toolbar';

interface EditorProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  onFileUpload?: (files: File[]) => Promise<void>;
  allowedFileTypes?: string[];
}

export const Editor: React.FC<EditorProps> = ({
  value,
  onChange,
  className = '',
  onFileUpload,
  allowedFileTypes = ['.txt', '.md', '.doc', '.docx'],
}) => {
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date>(new Date());
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [error, setError] = useState<string>('');

  // Auto-save functionality
  useEffect(() => {
    if (isEditing) {
      const timer = setTimeout(() => {
        setLastSaved(new Date());
        setIsEditing(false);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [isEditing, value]);

  // Handle content changes
  const handleChange = useCallback(
    (e: React.FormEvent<HTMLDivElement>) => {
      const content = e.currentTarget.textContent || '';
      onChange(content);
      setIsEditing(true);
      setError('');
    },
    [onChange]
  );

  // Handle keyboard shortcuts
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault();
          document.execCommand('bold', false);
          break;
        case 'i':
          e.preventDefault();
          document.execCommand('italic', false);
          break;
        case 'u':
          e.preventDefault();
          document.execCommand('underline', false);
          break;
        case 'o':
          e.preventDefault();
          setShowFileUpload(true);
          break;
        default:
          break;
      }
    }
  }, []);

  // Toggle focus mode
  const toggleFocusMode = useCallback(() => {
    setIsFocusMode(prev => !prev);
  }, []);

  // Handle file upload
  const handleFileUpload = useCallback(
    async (files: File[]) => {
      try {
        if (onFileUpload) {
          await onFileUpload(files);
        }
        setShowFileUpload(false);
        setError('');
      } catch (err) {
        setError('Failed to upload file');
      }
    },
    [onFileUpload]
  );

  // Handle file upload error
  const handleUploadError = useCallback((errorMessage: string) => {
    setError(errorMessage);
  }, []);

  return (
    <div
      className={`${styles.editorContainer} ${className} ${
        isFocusMode ? styles.focusMode : ''
      }`}
    >
      <Toolbar
        onFocusModeToggle={toggleFocusMode}
        isFocusMode={isFocusMode}
        onFileUploadClick={() => setShowFileUpload(true)}
      />

      {showFileUpload && (
        <div className={styles.fileUploadOverlay}>
          <div className={styles.fileUploadContainer}>
            <button
              className={styles.closeButton}
              onClick={() => setShowFileUpload(false)}
              title="Close"
            >
              ×
            </button>
            <FileUpload
              onUpload={handleFileUpload}
              onError={handleUploadError}
              allowedTypes={allowedFileTypes}
              maxSize={10 * 1024 * 1024} // 10MB
            />
          </div>
        </div>
      )}

      <div className={styles.editorContent}>
        <div
          className={styles.editorArea}
          contentEditable
          suppressContentEditableWarning
          onInput={handleChange}
          onKeyDown={handleKeyDown}
          dangerouslySetInnerHTML={{ __html: value }}
        />
      </div>

      <div className={styles.statusBar}>
        {error && (
          <div className={styles.errorMessage}>
            {error}
          </div>
        )}

        <div className={styles.saveIndicator}>
          {isEditing ? (
            <span>Saving...</span>
          ) : (
            <span>Last saved: {lastSaved.toLocaleTimeString()}</span>
          )}
        </div>
      </div>
    </div>
  );
};
