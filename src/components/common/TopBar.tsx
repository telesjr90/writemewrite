import {
  Menu as MenuIcon,
  Save as SaveIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { AppBar, IconButton, Toolbar, Typography } from '@mui/material';
import React from 'react';

interface TopBarProps {
  projectTitle: string;
  onSave: () => void;
  onSettings: () => void;
  onMenuToggle: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  projectTitle,
  onSave,
  onSettings,
  onMenuToggle,
}) => {
  return (
    <AppBar position="static">
      <Toolbar>
        <IconButton
          edge="start"
          color="inherit"
          aria-label="menu"
          onClick={onMenuToggle}
          sx={{ mr: 2 }}
        >
          <MenuIcon />
        </IconButton>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          {projectTitle}
        </Typography>
        <IconButton
          color="inherit"
          aria-label="save"
          onClick={onSave}
          sx={{ mr: 1 }}
        >
          <SaveIcon />
        </IconButton>
        <IconButton color="inherit" aria-label="settings" onClick={onSettings}>
          <SettingsIcon />
        </IconButton>
      </Toolbar>
    </AppBar>
  );
};
