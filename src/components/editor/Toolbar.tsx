import React from 'react';
import { MaterialIcon } from '../common/MaterialIcon';

export const Toolbar: React.FC = () => {
  return (
    <div className="editor-toolbar">
      <div className="toolbar-group">
        <button className="toolbar-button" title="Bold">
          <MaterialIcon>format_bold</MaterialIcon>
        </button>
        <button className="toolbar-button" title="Italic">
          <MaterialIcon>format_italic</MaterialIcon>
        </button>
        <button className="toolbar-button" title="Underline">
          <MaterialIcon>format_underlined</MaterialIcon>
        </button>
      </div>

      <div className="toolbar-divider" />

      <div className="toolbar-group">
        <button className="toolbar-button" title="Align Left">
          <MaterialIcon>format_align_left</MaterialIcon>
        </button>
        <button className="toolbar-button" title="Align Center">
          <MaterialIcon>format_align_center</MaterialIcon>
        </button>
        <button className="toolbar-button" title="Align Right">
          <MaterialIcon>format_align_right</MaterialIcon>
        </button>
      </div>

      <div className="toolbar-divider" />

      <div className="toolbar-group">
        <button className="toolbar-button" title="Bullet List">
          <MaterialIcon>format_list_bulleted</MaterialIcon>
        </button>
        <button className="toolbar-button" title="Numbered List">
          <MaterialIcon>format_list_numbered</MaterialIcon>
        </button>
      </div>
    </div>
  );
};
