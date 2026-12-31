import type { GraphPreset, Point } from './types';
import { Sonifier } from '../audio/sonifier';
import { SpeechFeedback } from '../audio/speech';

export class TouchGraphCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private preset: GraphPreset;
  private sonifier: Sonifier;
  private speech: SpeechFeedback;
  private readoutEl: HTMLElement;
  private activePoint: Point | null = null;
  private isPointerDown = false;
  private keyboardX = 0;

  constructor(
    canvas: HTMLCanvasElement,
    readoutEl: HTMLElement,
    preset: GraphPreset,
    sonifier: Sonifier,
    speech: SpeechFeedback
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.readoutEl = readoutEl;
    this.preset = preset;
    this.sonifier = sonifier;
    this.speech = speech;
    this.keyboardX = (preset.xMin + preset.xMax) / 2;

    this.bindEvents();
    this.resize();
  }

  public setPreset(preset: GraphPreset): void {
    this.preset = preset;
    this.keyboardX = (preset.xMin + preset.xMax) / 2;
    this.activePoint = null;
    this.sonifier.stopTone();
    this.render();
  }

  public selectPoint(pt: Point): void {
    this.activePoint = pt;
    this.keyboardX = pt.x;
    this.readoutEl.textContent = `x ${pt.x.toFixed(1)}, y ${pt.y.toFixed(1)}`;
    this.render();
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = Math.max(300, Math.floor(rect.width * dpr));
    this.canvas.height = Math.max(240, Math.floor(rect.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.render();
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.resize());

    this.canvas.addEventListener('pointerdown', (e) => {
      this.isPointerDown = true;
      this.canvas.setPointerCapture(e.pointerId);
      this.exploreAtClientX(e.clientX, true);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.isPointerDown) return;
      this.exploreAtClientX(e.clientX, false);
    });

    const stopExploring = () => {
      this.isPointerDown = false;
      this.sonifier.stopTone();
    };

    this.canvas.addEventListener('pointerup', stopExploring);
    this.canvas.addEventListener('pointercancel', stopExploring);

    this.canvas.addEventListener('keydown', (e) => {
      const step = (this.preset.xMax - this.preset.xMin) / 20;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.keyboardX = Math.min(this.preset.xMax, this.keyboardX + step);
        this.exploreAtMathX(this.keyboardX, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.keyboardX = Math.max(this.preset.xMin, this.keyboardX - step);
        this.exploreAtMathX(this.keyboardX, true);
      }
    });
  }

  private exploreAtClientX(clientX: number, speakImmediately: boolean): void {
    const rect = this.canvas.getBoundingClientRect();
    const relX = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const t = relX / rect.width;
    const mathX = this.preset.xMin + t * (this.preset.xMax - this.preset.xMin);
    this.exploreAtMathX(mathX, speakImmediately);
  }

  private exploreAtMathX(mathX: number, speakImmediately: boolean): void {
    const mathY = this.preset.fn(mathX);
    this.activePoint = { x: mathX, y: mathY };

    const normY = (mathY - this.preset.yMin) / (this.preset.yMax - this.preset.yMin);
    this.sonifier.playTone(normY);

    const xStr = mathX.toFixed(1);
    const yStr = mathY.toFixed(1);
    const text = `x ${xStr}, y ${yStr}`;
    this.readoutEl.textContent = text;
    this.speech.speak(text, true, speakImmediately ? 0 : 450);

    this.render();
  }

  private toCanvasCoords(pt: Point, width: number, height: number): { cx: number; cy: number } {
    const pad = 32;
    const plotW = width - pad * 2;
    const plotH = height - pad * 2;
    const cx = pad + ((pt.x - this.preset.xMin) / (this.preset.xMax - this.preset.xMin)) * plotW;
    const cy = pad + (1 - (pt.y - this.preset.yMin) / (this.preset.yMax - this.preset.yMin)) * plotH;
    return { cx, cy };
  }

  public render(): void {
    const rect = this.canvas.getBoundingClientRect();
    const width = rect.width || 300;
    const height = rect.height || 240;

    this.ctx.clearRect(0, 0, width, height);
    this.ctx.fillStyle = '#0b1020';
    this.ctx.fillRect(0, 0, width, height);

    // Draw axes if within range
    this.ctx.strokeStyle = '#475569';
    this.ctx.lineWidth = 1.5;

    if (this.preset.yMin <= 0 && this.preset.yMax >= 0) {
      const y0 = this.toCanvasCoords({ x: this.preset.xMin, y: 0 }, width, height).cy;
      this.ctx.beginPath();
      this.ctx.moveTo(0, y0);
      this.ctx.lineTo(width, y0);
      this.ctx.stroke();
    }

    if (this.preset.xMin <= 0 && this.preset.xMax >= 0) {
      const x0 = this.toCanvasCoords({ x: 0, y: this.preset.yMin }, width, height).cx;
      this.ctx.beginPath();
      this.ctx.moveTo(x0, 0);
      this.ctx.lineTo(x0, height);
      this.ctx.stroke();
    }

    // Draw function curve
    this.ctx.strokeStyle = '#38bdf8';
    this.ctx.lineWidth = 3.5;
    this.ctx.beginPath();
    const samples = 120;
    for (let i = 0; i <= samples; i++) {
      const x = this.preset.xMin + (i / samples) * (this.preset.xMax - this.preset.xMin);
      const y = this.preset.fn(x);
      const { cx, cy } = this.toCanvasCoords({ x, y }, width, height);
      if (i === 0) {
        this.ctx.moveTo(cx, cy);
      } else {
        this.ctx.lineTo(cx, cy);
      }
    }
    this.ctx.stroke();

    // Draw active exploration point
    if (this.activePoint) {
      const { cx, cy } = this.toCanvasCoords(this.activePoint, width, height);
      this.ctx.fillStyle = '#facc15';
      this.ctx.beginPath();
      this.ctx.arc(cx, cy, 9, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.strokeStyle = '#ffffff';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
    }
  }
}
