import {
  Chart,
  LineController,
  LineElement,
  BarController,
  BarElement,
  PieController,
  ArcElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
  type ChartConfiguration,
} from 'chart.js';
import type { GraphPreset } from '../graph/types';

Chart.register(
  LineController,
  LineElement,
  BarController,
  BarElement,
  PieController,
  ArcElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend
);

export type ChartDisplayType = 'line' | 'bar' | 'pie';

/**
 * Chart.js-based graph visualizer supporting Bar, Line, and Pie charts
 * with titles, axis labels, units, legends, and equivalent text descriptions.
 */
export class GraphVisualizer {
  private chart: Chart | null = null;

  public render(
    canvas: HTMLCanvasElement,
    preset: GraphPreset,
    chartType: ChartDisplayType = 'line',
    units = ''
  ): string {
    if (this.chart) {
      this.chart.destroy();
    }

    const samples = chartType === 'line' ? 24 : 8;
    const labels: string[] = [];
    const values: number[] = [];

    for (let i = 0; i < samples; i++) {
      const x = preset.xMin + (i / (samples - 1)) * (preset.xMax - preset.xMin);
      labels.push(x.toFixed(1));
      values.push(Number(preset.fn(x).toFixed(2)));
    }

    const yAxisLabel = units ? `Value (${units})` : 'Y Value';
    const colors = [
      '#38bdf8',
      '#facc15',
      '#34d399',
      '#f472b6',
      '#a78bfa',
      '#fb923c',
      '#60a5fa',
      '#4ade80',
    ];

    const config: ChartConfiguration = {
      type: chartType,
      data: {
        labels,
        datasets: [
          {
            label: preset.name,
            data: values,
            borderColor: '#38bdf8',
            backgroundColor: chartType === 'line' ? 'rgba(56, 189, 248, 0.2)' : colors,
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: preset.name,
            color: '#f8fafc',
          },
          legend: {
            display: true,
            labels: { color: '#cbd5e1' },
          },
        },
        scales:
          chartType === 'pie'
            ? undefined
            : {
                x: {
                  title: { display: true, text: 'X Axis', color: '#cbd5e1' },
                  ticks: { color: '#cbd5e1' },
                },
                y: {
                  title: { display: true, text: yAxisLabel, color: '#cbd5e1' },
                  ticks: { color: '#cbd5e1' },
                },
              },
      },
    };

    this.chart = new Chart(canvas, config);
    return this.generateTextDescription(preset, chartType, values, units);
  }

  public generateTextDescription(
    preset: GraphPreset,
    chartType: ChartDisplayType,
    values: number[],
    units = ''
  ): string {
    const min = Math.min(...values);
    const max = Math.max(...values);
    const unitText = units ? ` ${units}` : '';
    return `${chartType.toUpperCase()} chart titled "${preset.name}". ${preset.description} Minimum value is ${min}${unitText}, maximum value is ${max}${unitText}.`;
  }
}
