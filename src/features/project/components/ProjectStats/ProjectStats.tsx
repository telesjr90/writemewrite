import {
  BarChart,
  Book,
  Description,
  MenuBook,
  Theaters,
} from '@mui/icons-material';
import {
  Box,
  Card,
  CardContent,
  Grid,
  LinearProgress,
  Typography,
  useTheme,
} from '@mui/material';

interface ProjectStatsProps {
  total: number;
  byType: Record<string, number>;
  byGenre: Record<string, number>;
  totalWordCount: number;
  averageProgress: number;
}

const typeIcons = {
  novel: <Book />,
  'short-story': <Description />,
  script: <Theaters />,
};

export const ProjectStats = ({
  total,
  byType,
  byGenre,
  totalWordCount,
  averageProgress,
}: ProjectStatsProps) => {
  const theme = useTheme();

  const getTypeIcon = (type: string) => {
    return typeIcons[type as keyof typeof typeIcons] || <MenuBook />;
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', gap: 1 }}>
        <BarChart />
        Statistics
      </Typography>

      <Grid container spacing={2}>
        {/* Overview Stats */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={6} md={3}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Total Projects
                  </Typography>
                  <Typography variant="h4">{total}</Typography>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Total Words
                  </Typography>
                  <Typography variant="h4">
                    {formatNumber(totalWordCount)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Average Progress
                  </Typography>
                  <Box sx={{ mt: 1 }}>
                    <LinearProgress
                      variant="determinate"
                      value={averageProgress}
                      sx={{
                        height: 10,
                        borderRadius: 1,
                        bgcolor: theme.palette.grey[200],
                        '& .MuiLinearProgress-bar': {
                          borderRadius: 1,
                        },
                      }}
                    />
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ mt: 0.5, display: 'block' }}
                    >
                      {averageProgress.toFixed(1)}% Complete
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Project Types */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" gutterBottom>
                Project Types
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {Object.entries(byType).map(([type, count]) => (
                  <Box key={type}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        mb: 0.5,
                      }}
                    >
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        {getTypeIcon(type)}
                        <Typography>{type}</Typography>
                      </Box>
                      <Typography variant="subtitle2" color="text.secondary">
                        {count}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={(count / total) * 100}
                      sx={{
                        height: 6,
                        borderRadius: 1,
                        bgcolor: theme.palette.grey[200],
                        '& .MuiLinearProgress-bar': {
                          borderRadius: 1,
                        },
                      }}
                    />
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Genres */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" gutterBottom>
                Genres
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {Object.entries(byGenre)
                  .sort(([, a], [, b]) => b - a)
                  .map(([genre, count]) => (
                    <Box key={genre}>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          mb: 0.5,
                        }}
                      >
                        <Typography>{genre}</Typography>
                        <Typography variant="subtitle2" color="text.secondary">
                          {count}
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={(count / total) * 100}
                        sx={{
                          height: 6,
                          borderRadius: 1,
                          bgcolor: theme.palette.grey[200],
                          '& .MuiLinearProgress-bar': {
                            borderRadius: 1,
                          },
                        }}
                      />
                    </Box>
                  ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
