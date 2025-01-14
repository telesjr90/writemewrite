import { Component } from 'react';
import { Line } from 'react-chartjs-2';
import type { LineChartData } from '../../types/chart-types';
import type { ChartOptions } from 'chart.js';
import { CharacterArc } from '../../types/character';
import { usePlot } from '../../contexts/PlotContext';

interface CharacterArcChartProps {
  arc: CharacterArc;
}

interface CharacterArcChartState {
  data: LineChartData;
  options: ChartOptions<'line'>;
}

interface ChartContext {
  dataIndex: number;
}

export class CharacterArcChart extends Component<CharacterArcChartProps, CharacterArcChartState> {
  constructor(props: CharacterArcChartProps) {
    super(props);
    this.state = {
      data: {
        labels: props.arc.arcPoints.map(point => `${point.position}%`),
        datasets: [
          {
            label: 'Character Development',
            data: props.arc.arcPoints.map(point => point.development),
            borderColor: 'rgb(75, 192, 192)',
            tension: 0.4,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            min: -5,
            max: 5,
            title: {
              display: true,
              text: 'Character Development'
            }
          },
          x: {
            title: {
              display: true,
              text: 'Story Progress'
            }
          }
        },
        plugins: {
          tooltip: {
            callbacks: {
              label: (context: ChartContext) => {
                const point = this.props.arc.arcPoints[context.dataIndex];
                return `Development: ${point.development} - ${point.description}`;
              }
            }
          }
        },
        interaction: {
          intersect: true,
          mode: 'nearest'
        }
      }
    };
  }

  componentDidUpdate(prevProps: CharacterArcChartProps) {
    if (prevProps.arc !== this.props.arc) {
      this.setState({
        data: {
          ...this.state.data,
          labels: this.props.arc.arcPoints.map(point => `${point.position}%`),
          datasets: [{
            ...this.state.data.datasets[0],
            data: this.props.arc.arcPoints.map(point => point.development)
          }]
        }
      });
    }
  }

  render() {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold mb-4">Character Arc</h3>
        <div className="h-64">
          <Line data={this.state.data} options={this.state.options} />
        </div>
        <div className="mt-4 space-y-4">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Development Points</h4>
            <div className="space-y-2">
              {this.props.arc.arcPoints.map(point => (
                <div 
                  key={point.id}
                  className="flex items-center gap-2 text-sm"
                >
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ 
                      backgroundColor: point.development > 0 
                        ? 'rgb(34, 197, 94)' 
                        : 'rgb(239, 68, 68)'
                    }}
                  />
                  <span className="font-medium">{point.description}</span>
                  <span className="text-gray-500">
                    ({point.development > 0 ? '+' : ''}{point.development})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }
} 