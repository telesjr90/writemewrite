import React, { useState } from 'react';
import {
  FiChevronDown,
  FiChevronRight,
  FiFile,
  FiFolder,
} from 'react-icons/fi';
import styles from './ProjectExplorer.module.scss';

interface FileNode {
  name: string;
  type: 'file' | 'folder';
  children?: FileNode[];
}

interface ProjectExplorerProps {
  onFileSelect?: (path: string) => void;
}

export const ProjectExplorer: React.FC<ProjectExplorerProps> = ({
  onFileSelect,
}) => {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set()
  );

  const toggleFolder = (path: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpandedFolders(newExpanded);
  };

  const renderFileTree = (node: FileNode, path: string = '') => {
    const currentPath = `${path}/${node.name}`;
    const isExpanded = expandedFolders.has(currentPath);

    if (node.type === 'file') {
      return (
        <div
          key={currentPath}
          className={styles['file-item']}
          onClick={() => onFileSelect?.(currentPath)}
        >
          <FiFile className={styles.icon} />
          <span>{node.name}</span>
        </div>
      );
    }

    return (
      <div key={currentPath}>
        <div
          className={styles['folder-item']}
          onClick={() => toggleFolder(currentPath)}
        >
          {isExpanded ? (
            <FiChevronDown className={styles.icon} />
          ) : (
            <FiChevronRight className={styles.icon} />
          )}
          <FiFolder className={styles.icon} />
          <span>{node.name}</span>
        </div>

        {isExpanded && node.children && (
          <div className={styles['folder-contents']}>
            {node.children.map(child => renderFileTree(child, currentPath))}
          </div>
        )}
      </div>
    );
  };

  // Example project structure - this would typically come from a prop or context
  const projectStructure: FileNode = {
    name: 'My Project',
    type: 'folder',
    children: [
      {
        name: 'Chapter 1',
        type: 'folder',
        children: [
          { name: 'introduction.md', type: 'file' },
          { name: 'characters.md', type: 'file' },
        ],
      },
      {
        name: 'Chapter 2',
        type: 'folder',
        children: [
          { name: 'plot.md', type: 'file' },
          { name: 'dialogue.md', type: 'file' },
        ],
      },
      { name: 'notes.md', type: 'file' },
    ],
  };

  return (
    <div className={styles['project-explorer']}>
      <h2 className={styles.title}>Project Files</h2>
      <div className={styles['file-tree']}>
        {renderFileTree(projectStructure)}
      </div>
    </div>
  );
};
