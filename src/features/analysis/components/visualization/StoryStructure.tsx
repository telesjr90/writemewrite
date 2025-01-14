import { Box, Chip, Typography } from '@mui/material';
import React from 'react';
import { Visualization, VisualizationData } from './Visualization';

interface StoryEvent {
  id: string;
  title: string;
  description: string;
  type: 'plot_point' | 'character_arc' | 'theme_development';
  importance: number;
  position: number; // 0-100 representing position in story timeline
}

interface StoryStructureData extends VisualizationData {
  data: {
    events: StoryEvent[];
    title: string;
    totalLength: number;
  };
}

interface StoryStructureProps {
  data: StoryStructureData;
  isLoading?: boolean;
  error?: string;
}

const getEventColor = (type: StoryEvent['type']): string => {
  switch (type) {
    case 'plot_point':
      return '#1976d2';
    case 'character_arc':
      return '#2e7d32';
    case 'theme_development':
      return '#ed6c02';
    default:
      return '#757575';
  }
};

export const StoryStructure: React.FC<StoryStructureProps> = ({
  data,
  isLoading = false,
  error,
}) => {
  return (
    <Visualization
      data={data}
      type="story-structure"
      title="Story Structure Timeline"
      description="Visualization of key story events, character arcs, and theme developments"
      isLoading={isLoading}
      error={error}
    >
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          minHeight: 300,
          p: 2,
        }}
      >
        {/* Timeline base */}
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: 0,
            right: 0,
            height: 4,
            bgcolor: 'grey.300',
            borderRadius: 2,
          }}
        />

        {/* Events */}
        {data.data.events.map((event) => (
          <Box
            key={event.id}
            sx={{
              position: 'absolute',
              left: `${event.position}%`,
              top: event.position % 2 === 0 ? '20%' : '60%',
              transform: 'translate(-50%, -50%)',
              maxWidth: 200,
              zIndex: event.importance,
            }}
          >
            <Chip
              label={event.title}
              sx={{
                bgcolor: getEventColor(event.type),
                color: 'white',
                mb: 1,
                fontSize: `${Math.min(14 + event.importance, 16)}px`,
                '&:hover': {
                  bgcolor: getEventColor(event.type),
                  opacity: 0.9,
                },
              }}
            />
            <Typography
              variant="caption"
              sx={{
                display: 'block',
                textAlign: 'center',
                color: 'text.secondary',
              }}
            >
              {event.description}
            </Typography>
          </Box>
        ))}

        {/* Legend */}
        <Box
          sx={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            display: 'flex',
            gap: 1,
          }}
        >
          {['plot_point', 'character_arc', 'theme_development'].map((type) => (
            <Chip
              key={type}
              size="small"
              label={type.split('_').join(' ')}
              sx={{
                bgcolor: getEventColor(type as StoryEvent['type']),
                color: 'white',
              }}
            />
          ))}
        </Box>
      </Box>
    </Visualization>
  );
};

export default StoryStructure;
