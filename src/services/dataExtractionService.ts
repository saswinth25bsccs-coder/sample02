import type { OcrStructuredResult } from './ocrService';
import type { GraphPreset, Point } from '../graph/types';

export interface ExtractedGraphData {
  title: string;
  categories: string[];
  values: number[];
  axes: string[];
  units: string;
  isValid: boolean;
  validationErrors: string[];
}

/**
 * Extracts categories, numeric values, axes, and units from OCR results,
 * validates them, and converts confirmed data into a GraphPreset for analysis.
 */
export class DataExtractionService {
  public extract(ocr: OcrStructuredResult): ExtractedGraphData {
    const values = ocr.numbers
      .map((n) => Number(n.replace('%', '')))
      .filter((n) => !Number.isNaN(n));

    const unitMatch = ocr.rawText.match(/(%|kg|g|mg|cm|mm|km|m|°C|°F|sec|s|min|hr|USD|\$)/i);
    const units = unitMatch ? unitMatch[0] : '';

    const categories = ocr.rawText
      .split(/[\r\n,;]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && Number.isNaN(Number(s)) && s !== ocr.title)
      .slice(0, Math.max(values.length, 5));

    const validationErrors: string[] = [];
    if (values.length < 2) {
      validationErrors.push('At least 2 numeric values are required for graph analysis.');
    }

    return {
      title: ocr.title || 'Extracted Graph',
      categories,
      values,
      axes: ocr.axes,
      units,
      isValid: validationErrors.length === 0,
      validationErrors,
    };
  }

  public toGraphPreset(title: string, numbersCsv: string, units = ''): GraphPreset | null {
    const values = numbersCsv
      .split(/[\s,;]+/)
      .map((v) => Number(v.trim().replace('%', '')))
      .filter((v) => !Number.isNaN(v));

    if (values.length < 2) return null;

    const points: Point[] = values.map((y, idx) => ({ x: idx, y }));
    const yMin = Math.min(...values);
    const yMax = Math.max(...values) === yMin ? yMin + 1 : Math.max(...values);
    const unitSuffix = units ? ` (${units})` : '';

    return {
      id: `extracted-${Date.now()}`,
      name: `${title || 'Extracted Graph'}${unitSuffix}`,
      description: `Extracted ${values.length} values${unitSuffix}: ${values.join(', ')}.`,
      xMin: 0,
      xMax: points.length - 1,
      yMin,
      yMax,
      fn: (x: number) => {
        const clamped = Math.max(0, Math.min(points.length - 1, x));
        const i = Math.floor(clamped);
        const next = Math.min(points.length - 1, i + 1);
        const t = clamped - i;
        return points[i].y + t * (points[next].y - points[i].y);
      },
    };
  }
}
