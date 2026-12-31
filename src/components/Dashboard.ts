import { OcrService } from '../services/ocrService';
import { GraphDetectionService, type GraphType } from '../services/graphDetectionService';
import { DataExtractionService } from '../services/dataExtractionService';
import { SpeechFeedback } from '../audio/speech';
import { Sonifier } from '../audio/sonifier';
import type { GraphPreset, Point } from '../graph/types';

export interface RecentAnalysis {
  id: string;
  name: string;
  timestamp: string;
  points: Point[];
}

const RECENT_KEY = 'sparsh-recent-analyses';

/**
 * Accessible Dashboard component managing Upload Graph (OCR),
 * Manual Data Entry, Recent Analyses, Audio Controls, and Help.
 */
export class Dashboard {
  private ocrService = new OcrService();
  private detectionService = new GraphDetectionService();
  private extractionService = new DataExtractionService();
  private speech: SpeechFeedback;
  private sonifier: Sonifier;
  private onLoadPreset: (preset: GraphPreset) => void;

  constructor(
    sonifier: Sonifier,
    speech: SpeechFeedback,
    onLoadPreset: (preset: GraphPreset) => void
  ) {
    this.sonifier = sonifier;
    this.speech = speech;
    this.onLoadPreset = onLoadPreset;

    this.initTabs();
    this.initUpload();
    this.initManualEntry();
    this.initAudioControls();
    this.renderRecentAnalyses();
  }

  private initTabs(): void {
    const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const panels = Array.from(document.querySelectorAll<HTMLElement>('[role="tabpanel"]'));

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const targetId = tab.getAttribute('aria-controls');
        tabs.forEach((t) => t.setAttribute('aria-selected', 'false'));
        panels.forEach((p) => (p.hidden = true));

        tab.setAttribute('aria-selected', 'true');
        const targetPanel = targetId ? document.getElementById(targetId) : null;
        if (targetPanel) {
          targetPanel.hidden = false;
        }
        this.speech.speak(`${tab.textContent?.trim() ?? 'Tab'} selected`);
      });
    });
  }

  private initUpload(): void {
    const dropzone = document.getElementById('ocr-dropzone') as HTMLElement | null;
    const dropzoneLabel = document.getElementById('dropzone-label') as HTMLElement | null;
    const fileInput = document.getElementById('ocr-file-input') as HTMLInputElement | null;
    const previewContainer = document.getElementById('upload-preview-container') as HTMLElement | null;
    const imagePreview = document.getElementById('upload-image-preview') as HTMLImageElement | null;
    const pdfPreview = document.getElementById('upload-pdf-preview') as HTMLElement | null;
    const uploadBtn = document.getElementById('btn-run-ocr') as HTMLButtonElement | null;
    const removeBtn = document.getElementById('btn-remove-file') as HTMLButtonElement | null;
    const progressEl = document.getElementById('ocr-progress') as HTMLProgressElement | null;
    const statusEl = document.getElementById('ocr-status') as HTMLElement | null;
    const errorEl = document.getElementById('ocr-error') as HTMLElement | null;
    const typeSelect = document.getElementById('graph-type-select') as HTMLSelectElement | null;
    const reviewContainer = document.getElementById('ocr-review-container') as HTMLElement | null;
    const uncertainAlert = document.getElementById('ocr-uncertain-alert') as HTMLElement | null;
    const titleInput = document.getElementById('ocr-title-input') as HTMLInputElement | null;
    const axesInput = document.getElementById('ocr-axes-input') as HTMLInputElement | null;
    const legendsInput = document.getElementById('ocr-legends-input') as HTMLInputElement | null;
    const numbersInput = document.getElementById('ocr-numbers-input') as HTMLInputElement | null;
    const applyOcrBtn = document.getElementById('btn-apply-ocr') as HTMLButtonElement | null;

    if (
      !dropzone || !dropzoneLabel || !fileInput || !previewContainer ||
      !imagePreview || !pdfPreview || !uploadBtn || !removeBtn ||
      !progressEl || !statusEl || !errorEl
    ) return;

    let selectedFile: File | null = null;
    let objectUrl: string | null = null;
    const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
    const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

    const clearFile = () => {
      selectedFile = null;
      fileInput.value = '';
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
        objectUrl = null;
      }
      previewContainer.hidden = true;
      imagePreview.hidden = true;
      pdfPreview.hidden = true;
      progressEl.hidden = true;
      progressEl.value = 0;
      statusEl.textContent = '';
      errorEl.hidden = true;
      dropzoneLabel.textContent = 'Drop JPG, PNG, or PDF here, or click to select a file';
    };

    const handleFile = (file: File) => {
      errorEl.hidden = true;
      if (!ALLOWED_TYPES.includes(file.type)) {
        const msg = 'Invalid file type. Please upload a JPG, PNG, or PDF file.';
        errorEl.textContent = msg;
        errorEl.hidden = false;
        this.speech.speak(msg);
        return;
      }
      if (file.size > MAX_BYTES) {
        const msg = 'File is too large. Maximum allowed size is 10 MB.';
        errorEl.textContent = msg;
        errorEl.hidden = false;
        this.speech.speak(msg);
        return;
      }

      if (objectUrl) URL.revokeObjectURL(objectUrl);
      selectedFile = file;
      previewContainer.hidden = false;
      dropzoneLabel.textContent = `Selected: ${file.name}`;

      if (file.type === 'application/pdf') {
        imagePreview.hidden = true;
        pdfPreview.hidden = false;
        pdfPreview.textContent = `PDF Document: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
      } else {
        pdfPreview.hidden = true;
        objectUrl = URL.createObjectURL(file);
        imagePreview.src = objectUrl;
        imagePreview.hidden = false;
      }
      this.speech.speak(`Selected ${file.name}`);
    };

    dropzone.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    });

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('is-dragover');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-dragover'));
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('is-dragover');
      const file = e.dataTransfer?.files?.[0];
      if (file) handleFile(file);
    });

    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (file) handleFile(file);
    });

    removeBtn.addEventListener('click', () => {
      clearFile();
      this.speech.speak('File removed');
      dropzone.focus();
    });

    uploadBtn.addEventListener('click', async () => {
      errorEl.hidden = true;
      if (!selectedFile) {
        const msg = 'Please select a JPG, PNG, or PDF file first.';
        errorEl.textContent = msg;
        errorEl.hidden = false;
        this.speech.speak(msg);
        return;
      }

      if (selectedFile.type === 'application/pdf') {
        const mode = typeSelect?.value ?? 'auto';
        const detected =
          mode === 'auto'
            ? this.detectionService.detect('', selectedFile.name)
            : {
                type: mode as GraphType,
                label: this.detectionService.getLabel(mode as GraphType),
                confidence: 'high' as const,
                reason: 'Manually selected.',
              };
        statusEl.textContent = `PDF "${selectedFile.name}" ready. Graph type: ${detected.label} (${detected.reason})`;
        this.speech.speak(statusEl.textContent);
        return;
      }

      uploadBtn.disabled = true;
      uploadBtn.setAttribute('aria-busy', 'true');
      progressEl.hidden = false;
      progressEl.value = 35;
      statusEl.textContent = 'Analyzing image with OCR and detecting graph type...';
      this.speech.speak('Analyzing image, please wait');

      try {
        const ocr = await this.ocrService.recognizeGraph(selectedFile);
        const extracted = this.extractionService.extract(ocr);
        progressEl.value = 100;
        const mode = typeSelect?.value ?? 'auto';
        const detected =
          mode === 'auto'
            ? this.detectionService.detect(ocr.rawText, selectedFile.name)
            : {
                type: mode as GraphType,
                label: this.detectionService.getLabel(mode as GraphType),
                confidence: 'high' as const,
                reason: 'Manually selected.',
              };

        statusEl.textContent = `Graph Type: ${detected.label} (${ocr.confidence}% OCR confidence). Units: ${extracted.units || 'none'}.`;

        if (reviewContainer && titleInput && axesInput && legendsInput && numbersInput && uncertainAlert) {
          reviewContainer.hidden = false;
          titleInput.value = extracted.title;
          axesInput.value = extracted.axes.join(', ');
          legendsInput.value = extracted.categories.join(', ');
          numbersInput.value = extracted.values.join(', ');

          const warnings = [...ocr.uncertainWords, ...extracted.validationErrors];
          if (warnings.length > 0) {
            uncertainAlert.hidden = false;
            uncertainAlert.textContent = `Review needed: ${warnings.join(' | ')}`;
          } else {
            uncertainAlert.hidden = true;
          }
        }

        this.speech.speak(
          `${statusEl.textContent} Title: ${extracted.title}. ${extracted.values.length} values extracted.`
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to process image.';
        errorEl.textContent = `Error: ${msg}`;
        errorEl.hidden = false;
        statusEl.textContent = '';
        progressEl.hidden = true;
        this.speech.speak(errorEl.textContent);
      } finally {
        uploadBtn.disabled = false;
        uploadBtn.removeAttribute('aria-busy');
      }
    });

    if (applyOcrBtn && titleInput && numbersInput) {
      applyOcrBtn.addEventListener('click', () => {
        errorEl.hidden = true;
        const preset = this.extractionService.toGraphPreset(
          titleInput.value.trim(),
          numbersInput.value.trim()
        );
        if (!preset) {
          const msg = 'Please enter at least 2 valid numeric values before sending to analysis.';
          errorEl.textContent = msg;
          errorEl.hidden = false;
          this.speech.speak(msg);
          return;
        }
        this.onLoadPreset(preset);
        const msg = `Confirmed "${preset.name}" and sent to Graph Analysis.`;
        statusEl.textContent = msg;
        this.speech.speak(msg);
      });
    }
  }

  private initManualEntry(): void {
    const form = document.getElementById('manual-data-form') as HTMLFormElement | null;
    const nameInput = document.getElementById('manual-graph-name') as HTMLInputElement | null;
    const unitsInput = document.getElementById('manual-units-input') as HTMLInputElement | null;
    const rowsContainer = document.getElementById('manual-rows-container') as HTMLElement | null;
    const addRowBtn = document.getElementById('btn-add-row') as HTMLButtonElement | null;
    const errorEl = document.getElementById('manual-error') as HTMLElement | null;

    if (!form || !nameInput || !unitsInput || !rowsContainer || !addRowBtn || !errorEl) return;

    const addRow = (labelVal = '', numVal = '', focusNew = false) => {
      const rowIndex = rowsContainer.children.length + 1;
      const row = document.createElement('div');
      row.className = 'manual-row';

      const labelInput = document.createElement('input');
      labelInput.type = 'text';
      labelInput.placeholder = 'Category / Label';
      labelInput.value = labelVal;
      labelInput.setAttribute('aria-label', `Category or label for row ${rowIndex}`);

      const valueInput = document.createElement('input');
      valueInput.type = 'text';
      valueInput.inputMode = 'decimal';
      valueInput.placeholder = 'Numerical value';
      valueInput.value = numVal;
      valueInput.setAttribute('aria-label', `Numerical value for row ${rowIndex}`);

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.textContent = 'Delete';
      deleteBtn.setAttribute('aria-label', `Delete row ${rowIndex}`);
      deleteBtn.addEventListener('click', () => {
        if (rowsContainer.children.length <= 2) {
          const msg = 'At least 2 data rows are required.';
          errorEl.textContent = msg;
          errorEl.hidden = false;
          this.speech.speak(msg);
          return;
        }
        row.remove();
        this.speech.speak(`Deleted row ${rowIndex}`);
        addRowBtn.focus();
      });

      row.append(labelInput, valueInput, deleteBtn);
      rowsContainer.appendChild(row);
      if (focusNew) labelInput.focus();
    };

    // Seed with 2 accessible starter rows
    addRow('Point 1', '0');
    addRow('Point 2', '2');

    addRowBtn.addEventListener('click', () => {
      errorEl.hidden = true;
      addRow('', '', true);
      this.speech.speak('Added new data row');
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      errorEl.textContent = '';
      errorEl.hidden = true;

      const rows = Array.from(rowsContainer.querySelectorAll<HTMLElement>('.manual-row'));
      if (rows.length < 2) {
        const msg = 'Please add at least 2 data rows.';
        errorEl.textContent = msg;
        errorEl.hidden = false;
        this.speech.speak(msg);
        return;
      }

      const points: Point[] = [];
      const labels: string[] = [];

      for (let i = 0; i < rows.length; i++) {
        const inputs = rows[i].querySelectorAll('input');
        const label = inputs[0]?.value.trim() ?? '';
        const rawNum = inputs[1]?.value.trim() ?? '';
        const num = Number(rawNum);

        if (!label) {
          const msg = `Row ${i + 1} is missing a category or label.`;
          errorEl.textContent = msg;
          errorEl.hidden = false;
          this.speech.speak(msg);
          inputs[0]?.focus();
          return;
        }
        if (rawNum === '' || Number.isNaN(num)) {
          const msg = `Row ${i + 1} ("${label}") needs a valid numerical value.`;
          errorEl.textContent = msg;
          errorEl.hidden = false;
          this.speech.speak(msg);
          inputs[1]?.focus();
          return;
        }

        labels.push(label);
        points.push({ x: i, y: num });
      }

      const baseName = nameInput.value.trim() || 'Custom Graph';
      const units = unitsInput.value.trim();
      const fullName = units ? `${baseName} (${units})` : baseName;
      const preset = this.createPresetFromPoints(fullName, points);
      preset.description = `Categories: ${labels.join(', ')}.`;

      this.saveRecentAnalysis({
        id: `custom-${Date.now()}`,
        name: fullName,
        timestamp: new Date().toLocaleTimeString(),
        points,
      });

      this.onLoadPreset(preset);
      this.renderRecentAnalyses();
      this.speech.speak(`Plotted ${fullName} with ${points.length} categories.`);
    });
  }

  private createPresetFromPoints(name: string, points: Point[]): GraphPreset {
    const xMin = points[0].x;
    const xMax = points[points.length - 1].x;
    const ys = points.map((p) => p.y);
    const yMin = Math.min(...ys);
    const yMax = Math.max(...ys) === yMin ? yMin + 1 : Math.max(...ys);

    return {
      id: `custom-${Date.now()}`,
      name,
      description: `Custom graph with ${points.length} data points from x=${xMin} to x=${xMax}.`,
      xMin,
      xMax: xMax === xMin ? xMin + 1 : xMax,
      yMin,
      yMax,
      fn: (x: number) => {
        if (x <= points[0].x) return points[0].y;
        if (x >= points[points.length - 1].x) return points[points.length - 1].y;
        for (let i = 0; i < points.length - 1; i++) {
          const p1 = points[i];
          const p2 = points[i + 1];
          if (x >= p1.x && x <= p2.x) {
            const t = (x - p1.x) / (p2.x - p1.x || 1);
            return p1.y + t * (p2.y - p1.y);
          }
        }
        return points[0].y;
      },
    };
  }

  private saveRecentAnalysis(entry: RecentAnalysis): void {
    const existing = this.getRecentAnalyses();
    const updated = [entry, ...existing].slice(0, 5);
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
  }

  private getRecentAnalyses(): RecentAnalysis[] {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      return raw ? (JSON.parse(raw) as RecentAnalysis[]) : [];
    } catch {
      return [];
    }
  }

  private renderRecentAnalyses(): void {
    const listEl = document.getElementById('recent-analyses-list');
    if (!listEl) return;

    const items = this.getRecentAnalyses();
    listEl.innerHTML = '';

    if (items.length === 0) {
      const li = document.createElement('li');
      li.textContent = 'No recent analyses yet. Enter data manually to save one.';
      listEl.appendChild(li);
      return;
    }

    for (const item of items) {
      const li = document.createElement('li');
      li.className = 'recent-item';

      const titleSpan = document.createElement('span');
      titleSpan.textContent = `${item.name} (${item.points.length} pts, ${item.timestamp}) `;

      const reopenBtn = document.createElement('button');
      reopenBtn.type = 'button';
      reopenBtn.textContent = 'Reopen';
      reopenBtn.setAttribute('aria-label', `Reopen ${item.name}`);
      reopenBtn.addEventListener('click', () => {
        const preset = this.createPresetFromPoints(item.name, item.points);
        this.onLoadPreset(preset);
        this.speech.speak(`Reopened ${item.name}`);
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.textContent = 'Delete';
      deleteBtn.setAttribute('aria-label', `Delete ${item.name}`);
      deleteBtn.addEventListener('click', () => {
        const remaining = this.getRecentAnalyses().filter((r) => r.id !== item.id);
        localStorage.setItem(RECENT_KEY, JSON.stringify(remaining));
        this.renderRecentAnalyses();
        this.speech.speak(`Deleted ${item.name}`);
      });

      li.append(titleSpan, reopenBtn, deleteBtn);
      listEl.appendChild(li);
    }
  }

  private initAudioControls(): void {
    const audioToggle = document.getElementById('dash-audio-toggle') as HTMLButtonElement | null;
    const speechToggle = document.getElementById('dash-speech-toggle') as HTMLButtonElement | null;
    const volumeSlider = document.getElementById('audio-volume-slider') as HTMLInputElement | null;
    const volumeValue = document.getElementById('audio-volume-value') as HTMLElement | null;
    const speedSlider = document.getElementById('audio-speed-slider') as HTMLInputElement | null;
    const speedValue = document.getElementById('audio-speed-value') as HTMLElement | null;
    const speechPauseBtn = document.getElementById('btn-speech-pause') as HTMLButtonElement | null;
    const speechResumeBtn = document.getElementById('btn-speech-resume') as HTMLButtonElement | null;
    const speechStopBtn = document.getElementById('btn-speech-stop') as HTMLButtonElement | null;
    const speechRateSlider = document.getElementById('speech-rate-slider') as HTMLInputElement | null;
    const speechRateValue = document.getElementById('speech-rate-value') as HTMLElement | null;
    const speechVoiceSelect = document.getElementById('speech-voice-select') as HTMLSelectElement | null;

    speechPauseBtn?.addEventListener('click', () => this.speech.pause());
    speechResumeBtn?.addEventListener('click', () => this.speech.resume());
    speechStopBtn?.addEventListener('click', () => this.speech.cancel());

    if (speechRateSlider && speechRateValue) {
      speechRateSlider.addEventListener('input', () => {
        const rate = Number(speechRateSlider.value);
        this.speech.setRate(rate);
        speechRateValue.textContent = `${rate.toFixed(1)}x`;
      });
    }

    if (speechVoiceSelect) {
      const populateVoices = () => {
        const voices = this.speech.getVoices();
        speechVoiceSelect.innerHTML = '<option value="">Default Voice</option>';
        for (const v of voices) {
          const opt = document.createElement('option');
          opt.value = v.name;
          opt.textContent = `${v.name} (${v.lang})`;
          speechVoiceSelect.appendChild(opt);
        }
      };
      populateVoices();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = populateVoices;
      }
      speechVoiceSelect.addEventListener('change', () => {
        this.speech.setVoice(speechVoiceSelect.value);
      });
    }

    if (volumeSlider && volumeValue) {
      volumeSlider.addEventListener('input', () => {
        const pct = Number(volumeSlider.value);
        this.sonifier.setVolume(pct / 100);
        volumeValue.textContent = `${pct}%`;
      });
    }

    if (speedSlider && speedValue) {
      speedSlider.addEventListener('input', () => {
        const spd = Number(speedSlider.value);
        this.sonifier.setPlaybackSpeed(spd);
        speedValue.textContent = `${spd.toFixed(2).replace(/\.00$/, '.0')}x`;
      });
    }

    if (audioToggle) {
      audioToggle.addEventListener('click', () => {
        const next = !this.sonifier.isEnabled();
        this.sonifier.setEnabled(next);
        audioToggle.textContent = `Sonifier: ${next ? 'On' : 'Off'}`;
        audioToggle.setAttribute('aria-pressed', String(next));
        this.speech.speak(`Sonifier ${next ? 'enabled' : 'disabled'}`);
      });
    }

    if (speechToggle) {
      speechToggle.addEventListener('click', () => {
        const next = !this.speech.isEnabled();
        this.speech.setEnabled(next);
        speechToggle.textContent = `Speech Feedback: ${next ? 'On' : 'Off'}`;
        speechToggle.setAttribute('aria-pressed', String(next));
        if (next) this.speech.speak('Speech feedback enabled');
      });
    }
  }
}
