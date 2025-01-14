import { fireEvent, render, screen } from '@testing-library/react';
import { mockNetworkData } from '../../__mocks__/mockData';
import { mockD3Selection } from '../core/test-utils';
import { CharacterNetwork } from './CharacterNetwork';

describe('CharacterNetwork', () => {
  beforeEach(() => {
    mockD3Selection();
  });

  it('renders without crashing', () => {
    render(<CharacterNetwork data={mockNetworkData} />);
    expect(screen.getByTestId('character-network')).toBeInTheDocument();
  });

  it('displays empty state when no data is provided', () => {
    render(<CharacterNetwork data={{ nodes: [], links: [] }} />);
    expect(screen.getByText(/No character data available/i)).toBeInTheDocument();
  });

  it('initializes D3 force simulation with correct data', () => {
    const { forceSimulation } = require('d3');
    render(<CharacterNetwork data={mockNetworkData} />);
    expect(forceSimulation).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          id: mockNetworkData.nodes[0].id,
          name: mockNetworkData.nodes[0].name,
        })
      ])
    );
  });

  it('creates SVG elements for nodes and links', () => {
    const { container } = render(<CharacterNetwork data={mockNetworkData} />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('role', 'img');
    expect(svg).toHaveAttribute('aria-label', 'Character relationship network');
  });

  it('applies zoom behavior to SVG', () => {
    const { zoom } = require('d3');
    render(<CharacterNetwork data={mockNetworkData} />);
    expect(zoom).toHaveBeenCalled();
  });

  it('cleans up D3 resources on unmount', () => {
    const { forceSimulation } = require('d3');
    const { unmount } = render(<CharacterNetwork data={mockNetworkData} />);

    const mockSimulation = forceSimulation();
    unmount();

    expect(mockSimulation.stop).toHaveBeenCalled();
  });

  it('updates when data changes', () => {
    const { rerender } = render(<CharacterNetwork data={mockNetworkData} />);
    const newData = {
      nodes: [mockNetworkData.nodes[0]],
      links: []
    };

    rerender(<CharacterNetwork data={newData} />);
    expect(screen.getByTestId('character-network')).toBeInTheDocument();
  });

  it('handles drag interactions', () => {
    const { drag } = require('d3');
    render(<CharacterNetwork data={mockNetworkData} />);
    expect(drag).toHaveBeenCalled();
    expect(drag().on).toHaveBeenCalledWith('start', expect.any(Function));
    expect(drag().on).toHaveBeenCalledWith('drag', expect.any(Function));
    expect(drag().on).toHaveBeenCalledWith('end', expect.any(Function));
  });

  it('calls onNodeClick when a node is clicked', () => {
    const onNodeClick = jest.fn();
    render(<CharacterNetwork data={mockNetworkData} onNodeClick={onNodeClick} />);

    const node = screen.getByTestId('network-node');
    fireEvent.click(node);

    expect(onNodeClick).toHaveBeenCalledWith(mockNetworkData.nodes[0]);
  });

  it('calls onLinkClick when a link is clicked', () => {
    const onLinkClick = jest.fn();
    render(<CharacterNetwork data={mockNetworkData} onLinkClick={onLinkClick} />);

    const link = screen.getByTestId('network-link');
    fireEvent.click(link);

    expect(onLinkClick).toHaveBeenCalledWith(mockNetworkData.links[0]);
  });

  it('supports keyboard navigation', () => {
    const onNodeClick = jest.fn();
    render(<CharacterNetwork data={mockNetworkData} onNodeClick={onNodeClick} />);

    const node = screen.getByTestId('network-node');
    node.focus();
    fireEvent.keyPress(node, { key: 'Enter', code: 'Enter' });

    expect(onNodeClick).toHaveBeenCalledWith(mockNetworkData.nodes[0]);
  });

  it('has proper ARIA attributes for accessibility', () => {
    const { container } = render(<CharacterNetwork data={mockNetworkData} />);

    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('role', 'img');
    expect(svg).toHaveAttribute('aria-label');
    expect(svg).toHaveAttribute('tabIndex', '0');

    const nodes = screen.getAllByTestId('network-node');
    nodes.forEach(node => {
      expect(node).toHaveAttribute('role', 'button');
      expect(node).toHaveAttribute('aria-label');
    });

    const links = screen.getAllByTestId('network-link');
    links.forEach(link => {
      expect(link).toHaveAttribute('role', 'graphics-symbol');
      expect(link).toHaveAttribute('aria-label');
    });
  });

  it('shows tooltips on hover', async () => {
    render(<CharacterNetwork data={mockNetworkData} />);

    const node = screen.getByTestId('network-node');
    fireEvent.mouseEnter(node);

    const tooltip = document.querySelector('[role="tooltip"]');
    expect(tooltip).toBeInTheDocument();
    expect(tooltip).toHaveStyle({ visibility: 'visible' });

    fireEvent.mouseLeave(node);
    expect(tooltip).toHaveStyle({ visibility: 'hidden' });
  });
});
