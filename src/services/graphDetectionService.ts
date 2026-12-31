export type GraphType =
  | 'bar'
  | 'line'
  | 'pie'
  | 'coordinate'
  | 'math-diagram';

export interface DetectionResult {
  type: GraphType;
  label: string;
  confidence: 'high' | 'medium' | 'low';
  reason: string;
}

const GRAPH_TYPE_LABELS: Record<GraphType, string> = {
  bar: 'Bar Graph',
  line: 'Line Graph',
  pie: 'Pie Chart',
  coordinate: 'Coordinate Graph',
  'math-diagram': 'Mathematical Diagram',
};

/**
 * Service for automatic graph-type detection from OCR text and file metadata,
 * with support for manual selection.
 */
export class GraphDetectionService {
  public getLabel(type: GraphType): string {
    return GRAPH_TYPE_LABELS[type];
  }

  public detect(ocrText: string, fileName = ''): DetectionResult {
    const combined = `${ocrText} ${fileName}`.toLowerCase();

    if (/\b(pie|percent|%|share|slice|sector)\b/.test(combined)) {
      return {
        type: 'pie',
        label: GRAPH_TYPE_LABELS.pie,
        confidence: 'high',
        reason: 'Detected percentage or pie/sector keywords.',
      };
    }

    if (/\b(bar|histogram|frequency|category|categories)\b/.test(combined)) {
      return {
        type: 'bar',
        label: GRAPH_TYPE_LABELS.bar,
        confidence: 'high',
        reason: 'Detected bar or category frequency keywords.',
      };
    }

    if (/\b(triangle|circle|angle|radius|diameter|polygon|theorem|geometry)\b/.test(combined)) {
      return {
        type: 'math-diagram',
        label: GRAPH_TYPE_LABELS['math-diagram'],
        confidence: 'high',
        reason: 'Detected geometric or mathematical diagram terms.',
      };
    }

    if (/\b(x-axis|y-axis|origin|quadrant|slope|parabola|sin|cos|f\(x\)|y\s*=)\b/.test(combined)) {
      return {
        type: 'coordinate',
        label: GRAPH_TYPE_LABELS.coordinate,
        confidence: 'high',
        reason: 'Detected coordinate axes or equation notation.',
      };
    }

    if (/\b(trend|line|over time|year|month|growth|rate)\b/.test(combined)) {
      return {
        type: 'line',
        label: GRAPH_TYPE_LABELS.line,
        confidence: 'medium',
        reason: 'Detected time-series or trend keywords.',
      };
    }

    return {
      type: 'coordinate',
      label: GRAPH_TYPE_LABELS.coordinate,
      confidence: 'low',
      reason: 'Defaulted to Coordinate Graph; you can manually change the type.',
    };
  }
}
