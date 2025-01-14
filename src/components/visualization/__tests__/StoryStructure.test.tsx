import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { StoryStructure } from '../StoryStructure';
import * as d3 from 'd3';

// Mock D3
jest.mock('d3', () => ({
  select: jest.fn(() => ({
    append: jest.fn().mockReturnThis(),
    attr: jest.fn().mockReturnThis(),
    style: jest.fn().mockReturnThis(),
    call: jest.fn().mockReturnThis(),
    on: jest.fn().mockReturnThis(),
    remove: jest.fn().mockReturnThis(),
    selectAll: jest.fn().mockReturnThis(),
    data: jest.fn().mockReturnThis(),
    enter: jest.fn().mockReturnThis(),
    merge: jest.fn().mockReturnThis(),
    exit: jest.fn().mockReturnThis(),
    transition: jest.fn().mockReturnThis(),
    duration: jest.fn().mockReturnThis()
  })),
  hierarchy: jest.fn(() => ({
    descendants: jest.fn().mockReturnValue([]),
    links: jest.fn().mockReturnValue([])
  })),
  tree: jest.fn(() => (data: any) => data),
  zoom: jest.fn(() => ({
    scaleExtent: jest.fn().mockReturnThis(),
    on: jest.fn().mockReturnThis()
  }))
}));

describe('StoryStructure', () => {
  const mockData = {
    acts: [
      {
        id: '1',
        title: 'Act 1',
        scenes: [
          {
            id: '1-1',
            title: 'Scene 1',
            beats: [
              {
                id: '1-1-1',
                title: 'Beat 1',
                content: 'Beat content'
              }
            ]
          }
        ]
      }
    ]
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    render(<StoryStructure data={mockData} />);
    expect(screen.getByTestId('story-structure')).toBeInTheDocument();
  });

  it('initializes D3 with correct data', () => {
    render(<StoryStructure data={mockData} />);
    
    expect(d3.select).toHaveBeenCalled();
    expect(d3.hierarchy).toHaveBeenCalledWith(mockData);
    expect(d3.tree).toHaveBeenCalled();
  });

  it('updates visualization when data changes', () => {
    const { rerender } = render(<StoryStructure data={mockData} />);
    
    const newData = {
      acts: [
        ...mockData.acts,
        {
          id: '2',
          title: 'Act 2',
          scenes: []
        }
      ]
    };
    
    rerender(<StoryStructure data={newData} />);
    
    expect(d3.select).toHaveBeenCalledTimes(2);
    expect(d3.hierarchy).toHaveBeenCalledTimes(2);
  });

  it('handles node click events', () => {
    const handleNodeClick = jest.fn();
    render(<StoryStructure data={mockData} onNodeClick={handleNodeClick} />);
    
    const select = d3.select as jest.Mock;
    const onCallback = select.mock.results[0].value.on.mock.calls.find(
      call => call[0] === 'click'
    )[1];
    
    onCallback(null, mockData.acts[0]);
    expect(handleNodeClick).toHaveBeenCalledWith(mockData.acts[0]);
  });

  it('cleans up D3 elements on unmount', () => {
    const { unmount } = render(<StoryStructure data={mockData} />);
    
    unmount();
    
    const select = d3.select as jest.Mock;
    expect(select.mock.results[0].value.remove).toHaveBeenCalled();
  });

  it('applies custom dimensions', () => {
    const width = 800;
    const height = 600;
    
    render(<StoryStructure data={mockData} width={width} height={height} />);
    
    const select = d3.select as jest.Mock;
    expect(select.mock.results[0].value.attr).toHaveBeenCalledWith('width', width);
    expect(select.mock.results[0].value.attr).toHaveBeenCalledWith('height', height);
  });

  it('handles zoom events', () => {
    const handleZoom = jest.fn();
    render(<StoryStructure data={mockData} onZoom={handleZoom} />);
    
    const zoom = d3.zoom as jest.Mock;
    const onCallback = zoom.mock.results[0].value.on.mock.calls.find(
      call => call[0] === 'zoom'
    )[1];
    
    onCallback({ transform: { k: 2, x: 100, y: 100 } });
    expect(handleZoom).toHaveBeenCalledWith({ scale: 2, x: 100, y: 100 });
  });

  it('applies custom node styles', () => {
    const nodeStyles = {
      fill: 'blue',
      stroke: 'red'
    };
    
    render(<StoryStructure data={mockData} nodeStyles={nodeStyles} />);
    
    const select = d3.select as jest.Mock;
    expect(select.mock.results[0].value.style).toHaveBeenCalledWith('fill', 'blue');
    expect(select.mock.results[0].value.style).toHaveBeenCalledWith('stroke', 'red');
  });

  it('applies custom link styles', () => {
    const linkStyles = {
      stroke: 'green',
      strokeWidth: 2
    };
    
    render(<StoryStructure data={mockData} linkStyles={linkStyles} />);
    
    const select = d3.select as jest.Mock;
    expect(select.mock.results[0].value.style).toHaveBeenCalledWith('stroke', 'green');
    expect(select.mock.results[0].value.style).toHaveBeenCalledWith('stroke-width', 2);
  });

  it('applies custom className', () => {
    render(<StoryStructure data={mockData} className="custom-class" />);
    expect(screen.getByTestId('story-structure')).toHaveClass('custom-class');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<StoryStructure data={mockData} ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });
}); 