import type { GraphPreset } from '../graph/types';
import { TrendAnalysisService } from './trendAnalysisService';

/**
 * Optional AI explanation service.
 * Calls a server-side endpoint (/api/explain) so API keys remain secure on the server,
 * and falls back to local deterministic TrendAnalysisService when offline or unconfigured.
 */
export class AiExplanationService {
  private trendService = new TrendAnalysisService();

  public async explain(preset: GraphPreset): Promise<{ text: string; source: 'ai' | 'local' }> {
    const summary = this.trendService.analyzePreset(preset);

    try {
      const response = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: preset.name,
          trend: summary.trend,
          min: summary.min,
          max: summary.max,
          range: summary.range,
          hasEqualValues: summary.hasEqualValues,
        }),
      });

      if (response.ok) {
        const data = (await response.json()) as { explanation?: string };
        if (data.explanation) {
          return { text: data.explanation, source: 'ai' };
        }
      }
    } catch {
      // Fall back to local deterministic explanation when server AI is unavailable
    }

    return { text: summary.factualExplanation, source: 'local' };
  }
}
