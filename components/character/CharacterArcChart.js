"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CharacterArcChart = void 0;
const react_chartjs_2_1 = require("react-chartjs-2");
class CharacterArcChart extends react_1.Component {
    constructor(props) {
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
                            label: (context) => {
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
    componentDidUpdate(prevProps) {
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
        return (<div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold mb-4">Character Arc</h3>
        <div className="h-64">
          <react_chartjs_2_1.Line data={this.state.data} options={this.state.options}/>
        </div>
        <div className="mt-4 space-y-4">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Development Points</h4>
            <div className="space-y-2">
              {this.props.arc.arcPoints.map(point => (<div key={point.id} className="flex items-center gap-2 text-sm">
                  <div className="w-3 h-3 rounded-full" style={{
                    backgroundColor: point.development > 0
                        ? 'rgb(34, 197, 94)'
                        : 'rgb(239, 68, 68)'
                }}/>
                  <span className="font-medium">{point.description}</span>
                  <span className="text-gray-500">
                    ({point.development > 0 ? '+' : ''}{point.development})
                  </span>
                </div>))}
            </div>
          </div>
        </div>
      </div>);
    }
}
exports.CharacterArcChart = CharacterArcChart;
