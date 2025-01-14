import React from 'react';
import { MaterialIcon } from '../MaterialIcon';

interface FormatButtonProps {
  type:
    | 'bold'
    | 'italic'
    | 'underline'
    | 'heading'
    | 'bullet-list'
    | 'numbered-list';
  isActive: boolean;
  onClick: () => void;
  title?: string;
}

const iconMap: Record<FormatButtonProps['type'], string> = {
  bold: 'format_bold',
  italic: 'format_italic',
  underline: 'format_underlined',
  heading: 'title',
  'bullet-list': 'format_list_bulleted',
  'numbered-list': 'format_list_numbered',
};

const shortcutMap: Record<FormatButtonProps['type'], string> = {
  bold: 'Ctrl+B',
  italic: 'Ctrl+I',
  underline: 'Ctrl+U',
  heading: 'Ctrl+H',
  'bullet-list': '',
  'numbered-list': '',
};

export const FormatButton: React.FC<FormatButtonProps> = ({
  type,
  isActive,
  onClick,
  title,
}) => {
  const icon = iconMap[type];
  const shortcut = shortcutMap[type];
  const buttonTitle =
    title ||
    `${type.charAt(0).toUpperCase() + type.slice(1)} ${
      shortcut ? `(${shortcut})` : ''
    }`;

  return (
    <button
      className={`format-button ${isActive ? 'active' : ''}`}
      onClick={onClick}
      title={buttonTitle}
      aria-label={buttonTitle}
      aria-pressed={isActive}
    >
      <MaterialIcon>{icon}</MaterialIcon>
    </button>
  );
};
