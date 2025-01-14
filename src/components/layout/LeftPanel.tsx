import {
  AccessTime,
  Description,
  Group,
  Psychology,
  Timeline,
  TrendingUp,
} from '@mui/icons-material';
import {
  Box,
  Divider,
  LinearProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Typography,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import React from 'react';

interface GoalMetrics {
  dailyWordCount: {
    current: number;
    target: number;
  };
  chapterProgress: {
    current: number;
    total: number;
  };
  writingTime: {
    minutes: number;
    target: number;
  };
  weeklyGoals: {
    completed: number;
    total: number;
  };
}

interface QuickAccessItem {
  id: string;
  title: string;
  type: 'chapter' | 'character' | 'note' | 'analysis';
  lastAccessed: Date;
}

interface LeftPanelProps {
  goals: GoalMetrics;
  quickAccess: QuickAccessItem[];
  onQuickAccessItemClick?: (item: QuickAccessItem) => void;
  className?: string;
}

const ProgressSection = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  marginBottom: theme.spacing(2),
}));

const ProgressItem = styled(Box)(({ theme }) => ({
  marginBottom: theme.spacing(2),
  '&:last-child': {
    marginBottom: 0,
  },
}));

const QuickAccessSection = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
}));

export const LeftPanel: React.FC<LeftPanelProps> = ({
  goals,
  quickAccess,
  onQuickAccessItemClick,
  className,
}) => {
  const getProgressColor = (
    current: number,
    target: number
  ): 'success' | 'primary' | 'warning' => {
    const percentage = (current / target) * 100;
    if (percentage >= 90) return 'success';
    if (percentage >= 60) return 'primary';
    return 'warning';
  };

  const getIconForType = (type: QuickAccessItem['type']) => {
    switch (type) {
      case 'chapter':
        return <Description data-testid="DescriptionIcon" />;
      case 'character':
        return <Group data-testid="GroupIcon" />;
      case 'note':
        return <Psychology data-testid="PsychologyIcon" />;
      case 'analysis':
        return <Timeline data-testid="TimelineIcon" />;
      default:
        return <Description data-testid="DescriptionIcon" />;
    }
  };

  return (
    <Box className={className} sx={{ p: 2 }} data-testid="left-panel">
      <ProgressSection elevation={0}>
        <Typography variant="h6" gutterBottom>
          Progress
        </Typography>
        <ProgressItem>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Daily Word Count
            </Typography>
            <Typography variant="body2">
              {goals.dailyWordCount.current} / {goals.dailyWordCount.target}
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={
              (goals.dailyWordCount.current / goals.dailyWordCount.target) * 100
            }
            color={getProgressColor(
              goals.dailyWordCount.current,
              goals.dailyWordCount.target
            )}
          />
        </ProgressItem>

        <ProgressItem>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Chapter Progress
            </Typography>
            <Typography variant="body2">
              {goals.chapterProgress.current} / {goals.chapterProgress.total}
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={
              (goals.chapterProgress.current / goals.chapterProgress.total) *
              100
            }
            color={getProgressColor(
              goals.chapterProgress.current,
              goals.chapterProgress.total
            )}
          />
        </ProgressItem>

        <ProgressItem>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <AccessTime sx={{ mr: 1 }} fontSize="small" />
            <Typography variant="body2" color="text.secondary">
              Writing Time: {Math.floor(goals.writingTime.minutes / 60)}h{' '}
              {goals.writingTime.minutes % 60}m
            </Typography>
          </Box>
        </ProgressItem>

        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <TrendingUp sx={{ mr: 1 }} fontSize="small" />
          <Typography variant="body2" color="text.secondary">
            Weekly Goals: {goals.weeklyGoals.completed}/
            {goals.weeklyGoals.total}
          </Typography>
        </Box>
      </ProgressSection>

      <QuickAccessSection elevation={0}>
        <Typography variant="h6" gutterBottom>
          Quick Access
        </Typography>
        <List disablePadding>
          {quickAccess.map((item, index) => (
            <React.Fragment key={item.id}>
              {index > 0 && <Divider />}
              <ListItem
                button
                onClick={() => onQuickAccessItemClick?.(item)}
                sx={{ px: 0 }}
              >
                <ListItemIcon>{getIconForType(item.type)}</ListItemIcon>
                <ListItemText
                  primary={item.title}
                  secondary={item.lastAccessed.toLocaleDateString()}
                />
              </ListItem>
            </React.Fragment>
          ))}
        </List>
      </QuickAccessSection>
    </Box>
  );
};

export default LeftPanel;
