import type { GraphPreset } from './types';

export const GRAPH_PRESETS: GraphPreset[] = [
  {
    id: 'linear',
    name: 'Linear: y = x',
    description: 'A straight line rising steadily from bottom-left to top-right.',
    xMin: -5,
    xMax: 5,
    yMin: -5,
    yMax: 5,
    fn: (x: number) => x,
  },
  {
    id: 'parabola',
    name: 'Parabola: y = x²',
    description: 'A U-shaped curve that decreases to a minimum at zero, then increases.',
    xMin: -4,
    xMax: 4,
    yMin: 0,
    yMax: 16,
    fn: (x: number) => x * x,
  },
  {
    id: 'sine',
    name: 'Sine Wave: y = sin(x)',
    description: 'A smooth oscillating wave repeating between minus one and one.',
    xMin: -6.28,
    xMax: 6.28,
    yMin: -1.5,
    yMax: 1.5,
    fn: (x: number) => Math.sin(x),
  },
];
