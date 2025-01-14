import React from 'react';
import * as d3 from 'd3';
import { StoryTimeline } from '../../types/timeline';

const TimelineGraph: React.FC<{ timeline: StoryTimeline }> = ({ timeline }) => {
  // D3 code to create a graph based on timeline events
  return <svg id="timeline-graph"></svg>;
};

export default TimelineGraph; 