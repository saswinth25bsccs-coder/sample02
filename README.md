<<<<<<< HEAD
# Sparsh – Touch Graphs

**Sparsh – Touch Graphs** is an accessible web application designed to help blind and visually impaired students understand mathematical graphs and charts through real-time **sound (sonification)** and **speech (Text-to-Speech)**.

## Features
- **Interactive Touch & Keyboard Graph Explorer**: Touch and drag across the canvas—or use `ArrowLeft` / `ArrowRight`—to hear Y-values mapped to musical pitch (`220Hz`–`880Hz`) and spoken `(x, y)` coordinates.
- **Audio Player**: Sequential playback with **Play**, **Pause**, **Resume**, **Replay**, **Stop**, **Previous Point** (`p`), and **Next Point** (`n`) controls, synchronized with the graph canvas and guarded against overlapping audio.
- **Text-to-Speech Controls**: Powered by the browser `window.speechSynthesis` API with **Pause**, **Resume**, **Stop**, **Speech Rate** (`0.5x`–`2.0x`), and **Voice Selection**.
- **Graph Upload & OCR**: Drag-and-drop or browse `JPG`, `PNG`, and `PDF` files (`<= 10 MB`) with `tesseract.js` OCR extraction, editable review fields, and uncertain-result flagging.
- **Graph Detection**: Supports **Bar Graph**, **Line Graph**, **Pie Chart**, **Coordinate Graph**, and **Mathematical Diagram** with automatic detection and manual override.
- **Manual Data Entry**: Add, edit, and delete graph categories, numerical values, and units with accessible validation.
- **Trend Analysis & AI Explanation**: Identifies increasing/decreasing/constant/mixed trends, highest/lowest values, equal values, and comparisons, with optional server-side `/api/explain` integration and automatic local fallback.
- **Analysis History**: Saves recent analyses locally in `localStorage` on your device with **Reopen** and **Delete** controls.
- **Light & Dark High-Contrast Themes**: Accessible theme switcher persisted in `localStorage`.

## Project Structure
```text
├── index.html                  # Semantic HTML & accessible page sections
├── .env.example                # Environment variable template (never commit .env.local)
├── package.json                # Vite + TypeScript dependencies & scripts
├── tsconfig.json               # Strict TypeScript configuration
└── src/
    ├── main.ts                 # App entry point, routing, and event wiring
    ├── style.css               # High-contrast light/dark themes & responsive styles
    ├── vite-env.d.ts           # Vite env type definitions
    ├── config/env.ts           # Safe env variable access
    ├── audio/
    │   ├── sonifier.ts         # Web Audio API pitch, volume & speed controller
    │   └── speech.ts           # Web Speech API wrapper
    ├── graph/
    │   ├── types.ts            # GraphPreset & Point interfaces
    │   ├── presets.ts          # Built-in math presets (Linear, Parabola, Sine)
    │   └── canvas.ts           # Interactive 2D touch/keyboard graph canvas
    ├── components/
    │   ├── AudioPlayer.ts      # Sequential point-by-point audio player
    │   ├── ControlBar.ts       # Graph preset & audio/speech toggle bar
    │   ├── Dashboard.ts        # Upload, Manual Entry, History, Audio & Help tabs
    │   ├── GraphVisualizer.ts  # Chart.js Bar/Line/Pie renderer
    │   └── ThemeToggle.ts      # Accessible Light/Dark theme switcher
    └── services/
        ├── accessibilityService.ts  # axe-core runtime auditing
        ├── aiExplanationService.ts  # Server-side AI + local fallback
        ├── audioService.ts          # Tone.js audio cues
        ├── dataExtractionService.ts # Category, value, axis & unit extraction
        ├── graphDetectionService.ts # Auto & manual graph type classification
        ├── ocrService.ts            # Tesseract.js structured OCR
        ├── routerService.ts         # Navigo client-side router
        └── trendAnalysisService.ts  # Deterministic trend & min/max analysis
```

## Installation & Setup
1. Install dependencies:
   ```powershell
   npm install
   ```
2. (Optional) Copy `.env.example` to `.env.local` if configuring server/environment keys:
   ```powershell
   Copy-Item .env.example .env.local
   ```
3. Start the development server:
   ```powershell
   npm run dev
   ```

## Usage & Keyboard Shortcuts
- **Navigation**: Use `Tab` to move between links (`Home`, `Dashboard`, `Graph Analysis`, `Help`, `About`) and `Enter` to open. Press `Escape` to close the mobile menu.
- **Graph Canvas**: Focus `#graph-canvas` and press `ArrowLeft` / `ArrowRight` (or touch and drag) to explore points.
- **Audio Player**: Focus `#audio-player` and press `n` (Next Point), `p` (Previous Point), `r` (Replay), or `s` (Stop).

## Accessibility
- Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<fieldset>`).
- `aria-live="polite"` coordinate and status announcements, plus `role="alert"` validation errors.
- `44px+` minimum touch targets and `3px` high-contrast focus rings.

## Deployment
Build the production bundle:
```powershell
npm run build
```
The static output in `dist/` can be deployed to any static host (e.g., Vercel, Netlify, Cloudflare Pages, or GitHub Pages).
=======
# sample02
>>>>>>> e3370a87b6f5bda4a7d9dde7db89eedb0be9a534
