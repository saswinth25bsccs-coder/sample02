/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_OCR_API_KEY?: string;
  readonly VITE_SPEECH_API_KEY?: string;
  readonly VITE_ANALYTICS_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
