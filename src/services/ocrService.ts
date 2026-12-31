import { createWorker } from 'tesseract.js';
import { env } from '../config/env';

export interface OcrStructuredResult {
  rawText: string;
  confidence: number;
  title: string;
  axes: string[];
  legends: string[];
  numbers: string[];
  uncertainWords: string[];
}

/**
 * OCR Service powered by Tesseract.js for extracting graph titles,
 * labels, axes, legends, numerical values, and flagging uncertain results.
 */
export class OcrService {
  public async recognizeImage(imageSource: string | File | Blob): Promise<string> {
    const structured = await this.recognizeGraph(imageSource);
    return structured.rawText;
  }

  public async recognizeGraph(imageSource: string | File | Blob): Promise<OcrStructuredResult> {
    void env.ocrApiKey;

    const worker = await createWorker('eng');
    try {
      const { data } = await worker.recognize(imageSource);
      const rawText = data.text.trim();
      const confidence = Math.round(data.confidence ?? 0);

      const lines = rawText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      const title = lines[0] ?? '';
      const axes = lines.filter((l) => /(x-axis|y-axis|axis|time|year|month|score|value)/i.test(l));
      const legends = lines.filter((l) => /(legend|series|group|category|total)/i.test(l));
      const numbers = rawText.match(/-?\d+(\.\d+)?%?/g) ?? [];

      const uncertainWords: string[] = [];
      if (confidence < 70) {
        uncertainWords.push(`Overall OCR confidence is low (${confidence}%). Please review carefully.`);
      }
      // Flag tokens with mixed letters/digits or unusual symbols that often indicate OCR ambiguity
      const tokens = rawText.split(/\s+/).filter(Boolean);
      for (const token of tokens) {
        if (/[a-zA-Z]\d|\d[a-zA-Z]|[|¦~]/.test(token) && !/^\d+%$/.test(token)) {
          uncertainWords.push(token);
        }
      }

      return {
        rawText,
        confidence,
        title,
        axes,
        legends,
        numbers,
        uncertainWords: Array.from(new Set(uncertainWords)),
      };
    } finally {
      await worker.terminate();
    }
  }
}
