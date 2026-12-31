import type { GraphPreset, Point } from '../graph/types';

export interface TrendSummary {
  trend: 'increasing' | 'decreasing' | 'constant' | 'mixed';
  min: Point;
  max: Point;
  hasEqualValues: boolean;
  range: number;
  factualExplanation: string;
}

/**
 * Analyzes validated graph data to identify increasing/decreasing trends,
 * highest/lowest values, equal values, and comparisons without inventing conclusions.
 */
export class TrendAnalysisService {
  public analyzePreset(preset: GraphPreset, samples = 11): TrendSummary {
    const points: Point[] = [];
    for (let i = 0; i < samples; i++) {
      const x = preset.xMin + (i / (samples - 1)) * (preset.xMax - preset.xMin);
      points.push({ x: Number(x.toFixed(2)), y: Number(preset.fn(x).toFixed(2)) });
    }
    return this.analyzePoints(points, preset.name);
  }

  public analyzePoints(points: Point[], label = 'Graph'): TrendSummary {
    let min = points[0];
    let max = points[0];
    let incCount = 0;
    let decCount = 0;
    let eqCount = 0;

    for (let i = 0; i < points.length; i++) {
      if (points[i].y < min.y) min = points[i];
      if (points[i].y > max.y) max = points[i];

      if (i > 0) {
        const diff = points[i].y - points[i - 1].y;
        if (diff > 1e-6) incCount++;
        else if (diff < -1e-6) decCount++;
        else eqCount++;
      }
    }

    let trend: TrendSummary['trend'] = 'mixed';
    if (incCount > 0 && decCount === 0) trend = 'increasing';
    else if (decCount > 0 && incCount === 0) trend = 'decreasing';
    else if (incCount === 0 && decCount === 0) trend = 'constant';

    const range = Number((max.y - min.y).toFixed(2));
    const hasEqualValues = eqCount > 0;

    const parts: string[] = [
      `${label} shows a ${trend} trend overall.`,
      `Highest value is ${max.y} at x = ${max.x}.`,
      `Lowest value is ${min.y} at x = ${min.x}.`,
      `The difference between highest and lowest is ${range}.`,
    ];
    if (hasEqualValues) {
      parts.push('Some consecutive data points have equal values.');
    }

    return {
      trend,
      min,
      max,
      hasEqualValues,
      range,
      factualExplanation: parts.join(' '),
    };
  }
}
