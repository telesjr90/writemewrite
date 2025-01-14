import {
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material';
import { Theme } from '../../types';

interface ThemeListProps {
  themes: Theme[];
  selectedId?: string;
  onSelect: (theme: Theme | null) => void;
}

const ThemeList = ({ themes, selectedId, onSelect }: ThemeListProps) => {
  if (!themes.length) {
    return (
      <Typography variant="body2" color="text.secondary" align="center">
        No themes found
      </Typography>
    );
  }

  // Sort themes by occurrence strength
  const sortedThemes = [...themes].sort((a, b) => {
    const aStrength = a.occurrences.reduce((sum, occ) => sum + occ.strength, 0);
    const bStrength = b.occurrences.reduce((sum, occ) => sum + occ.strength, 0);
    return bStrength - aStrength;
  });

  return (
    <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
      {sortedThemes.map(theme => {
        const totalStrength = theme.occurrences.reduce(
          (sum, occ) => sum + occ.strength,
          0
        );
        const occurrenceCount = theme.occurrences.length;

        return (
          <ListItem key={theme.id} disablePadding>
            <ListItemButton
              selected={theme.id === selectedId}
              onClick={() => onSelect(theme)}
            >
              <ListItemText
                primary={theme.name}
                secondary={`${occurrenceCount} occurrences (Strength: ${totalStrength})`}
                primaryTypographyProps={{
                  variant: 'subtitle1',
                  fontWeight: theme.id === selectedId ? 'bold' : 'normal',
                }}
                secondaryTypographyProps={{
                  variant: 'body2',
                  color: 'text.secondary',
                  noWrap: true,
                }}
              />
            </ListItemButton>
          </ListItem>
        );
      })}
    </List>
  );
};

export default ThemeList;
