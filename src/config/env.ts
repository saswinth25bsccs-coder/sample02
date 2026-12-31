/**
 * Centralized, type-safe access to environment variables.
 * Only VITE_-prefixed variables are exposed to the client bundle.
 * Never hardcode API keys in source files.
 */
export const env = {
  ocrApiKey: import.meta.env.VITE_OCR_API_KEY ?? '',
  speechApiKey: import.meta.env.VITE_SPEECH_API_KEY ?? '',
  analyticsKey: import.meta.env.VITE_ANALYTICS_KEY ?? '',
} as const;
