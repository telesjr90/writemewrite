import { Star, StarBorder } from '@mui/icons-material';
import {
  Box,
  Card,
  CardContent,
  IconButton,
  LinearProgress,
  List,
  ListItem,
  Typography,
} from '@mui/material';
import clsx from 'clsx';
import { Project } from '../../types';
import styles from './ProjectList.module.scss';

interface ProjectListProps {
  projects: Project[];
  selectedId?: string;
  onSelect: (project: Project) => void;
  onToggleFavorite: (projectId: string) => void;
}

export const ProjectList = ({
  projects,
  selectedId,
  onSelect,
  onToggleFavorite,
}: ProjectListProps) => {
  if (!projects.length) {
    return (
      <Box className={styles['project-list__empty-state']}>
        <Typography variant="body2" color="text.secondary">
          No projects found
        </Typography>
      </Box>
    );
  }

  return (
    <List className={styles['project-list__container']}>
      {projects.map(project => (
        <ListItem
          key={project.id}
          className={clsx(styles['project-list__item'], {
            [styles['project-list__item--selected']]: project.id === selectedId,
          })}
          onClick={() => onSelect(project)}
        >
          <Card
            className={clsx(styles['project-list__card'], {
              [styles['project-list__card--selected']]:
                project.id === selectedId,
            })}
            elevation={0}
          >
            <CardContent className={styles['project-list__content']}>
              <div className={styles['project-list__header']}>
                <Typography
                  variant="h6"
                  className={styles['project-list__title']}
                >
                  {project.title}
                </Typography>
                <IconButton
                  className={styles['project-list__favorite-button']}
                  onClick={e => {
                    e.stopPropagation();
                    onToggleFavorite(project.id);
                  }}
                  size="small"
                >
                  {project.isFavorite ? <Star /> : <StarBorder />}
                </IconButton>
              </div>

              <div className={styles['project-list__meta']}>
                <Typography variant="body2" color="text.secondary">
                  Last modified:{' '}
                  {new Date(project.lastModified).toLocaleDateString()}
                </Typography>
              </div>

              <div className={styles['project-list__progress']}>
                <LinearProgress
                  variant="determinate"
                  value={project.progress}
                />
              </div>

              <div className={styles['project-list__stats']}>
                <span>{project.wordCount} words</span>
                <span>{project.chapterCount} chapters</span>
                <span>{project.characterCount} characters</span>
              </div>
            </CardContent>
          </Card>
        </ListItem>
      ))}
    </List>
  );
};
