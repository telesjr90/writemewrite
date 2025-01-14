import { Character, Relationship } from './analysis';

// Network Visualization Types
export interface NetworkNode {
  id: string;
  name: string;
  type: string;
  importance: number;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
}

export interface NetworkLink {
  source: string;
  target: string;
  type: string;
  strength: number;
  value: number;
}

export interface NetworkData {
  nodes: NetworkNode[];
  links: NetworkLink[];
}

// Timeline Visualization Types
export interface TimelineEvent {
  id: string;
  timestamp: number;
  type: string;
  description: string;
  importance: number;
  characterIds: string[];
  emotionalState?: number;
  metadata?: Record<string, any>;
}

export interface TimelineData {
  events: TimelineEvent[];
  timeRange: {
    start: number;
    end: number;
  };
}

export interface TimelineDataset {
  label: string;
  data: number[];
  borderColor: string;
  backgroundColor: string;
  tension: number;
  events?: TimelineEvent[];
}

export interface TimelineChartData {
  labels: string[];
  datasets: TimelineDataset[];
}

// Metrics Visualization Types
export interface CharacterMetric {
  id: string;
  name: string;
  value: number;
  category: string;
  description?: string;
  trend?: number;
  metadata?: Record<string, any>;
}

export interface MetricGroup {
  title: string;
  metrics: CharacterMetric[];
}

export interface MetricsData {
  groups: MetricGroup[];
  trends: Record<string, number>;
}

// Shared Types
export interface VisualizationDimensions {
  width: number;
  height: number;
  margin: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
}

export interface VisualizationTheme {
  colors: {
    primary: string;
    secondary: string;
    success: string;
    warning: string;
    error: string;
    info: string;
    text: {
      primary: string;
      secondary: string;
    };
    background: {
      primary: string;
      secondary: string;
    };
  };
  fonts: {
    primary: string;
    secondary: string;
  };
}

// Component Props Types
export interface CharacterNetworkProps {
  characters: Character[];
  relationships: Relationship[];
  selectedCharacterId?: string;
  onCharacterSelect?: (characterId: string) => void;
  onRelationshipSelect?: (relationship: Relationship) => void;
  dimensions?: Partial<VisualizationDimensions>;
  theme?: Partial<VisualizationTheme>;
}

export interface CharacterTimelineProps {
  characters: Character[];
  events: TimelineEvent[];
  selectedCharacterId?: string;
  onEventClick?: (event: TimelineEvent) => void;
  timeRange?: {
    start: number;
    end: number;
  };
  dimensions?: Partial<VisualizationDimensions>;
  theme?: Partial<VisualizationTheme>;
}

export interface CharacterMetricsProps {
  character: Character;
  metrics: CharacterMetric[];
  onMetricClick?: (metric: CharacterMetric) => void;
  dimensions?: Partial<VisualizationDimensions>;
  theme?: Partial<VisualizationTheme>;
}

// Animation Types
export interface TransitionConfig {
  duration: number;
  ease: (t: number) => number;
}

export interface AnimationConfig {
  enter: TransitionConfig;
  update: TransitionConfig;
  exit: TransitionConfig;
}

// Interaction Types
export interface InteractionEvent {
  type: 'click' | 'hover' | 'drag';
  target: {
    type: 'node' | 'link' | 'event' | 'metric';
    id: string;
  };
  data: any;
  position: {
    x: number;
    y: number;
  };
}

export interface InteractionHandlers {
  onClick?: (event: InteractionEvent) => void;
  onHover?: (event: InteractionEvent) => void;
  onDrag?: (event: InteractionEvent) => void;
}

// Update Types
export interface VisualizationUpdate {
  type: 'data' | 'selection' | 'theme' | 'dimensions';
  payload: any;
  timestamp: number;
}

export interface UpdateHandlers {
  onDataUpdate?: (update: VisualizationUpdate) => void;
  onSelectionUpdate?: (update: VisualizationUpdate) => void;
  onThemeUpdate?: (update: VisualizationUpdate) => void;
  onDimensionsUpdate?: (update: VisualizationUpdate) => void;
} 