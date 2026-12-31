import { Sonifier } from '../audio/sonifier';
import { SpeechFeedback } from '../audio/speech';
import type { GraphPreset, Point } from '../graph/types';

/**
 * Accessible sequential Audio Player for graph data points.
 * Supports Play, Pause, Resume, Replay, Stop, Next Point, and keyboard shortcuts
 * while preventing overlapping sounds.
 */
export class AudioPlayer {
  private sonifier: Sonifier;
  private speech: SpeechFeedback;
  private points: Point[] = [];
  private yMin = 0;
  private yMax = 1;
  private currentIndex = 0;
  private isPlaying = false;
  private isPaused = false;
  private timerId: number | null = null;
  private statusEl: HTMLElement;
  private onPointSelect?: (pt: Point) => void;

  constructor(
    container: HTMLElement,
    statusEl: HTMLElement,
    sonifier: Sonifier,
    speech: SpeechFeedback,
    initialPreset: GraphPreset,
    onPointSelect?: (pt: Point) => void
  ) {
    this.statusEl = statusEl;
    this.sonifier = sonifier;
    this.speech = speech;
    this.onPointSelect = onPointSelect;
    this.setPreset(initialPreset);

    const playBtn = document.getElementById('btn-player-play') as HTMLButtonElement | null;
    const pauseBtn = document.getElementById('btn-player-pause') as HTMLButtonElement | null;
    const resumeBtn = document.getElementById('btn-player-resume') as HTMLButtonElement | null;
    const replayBtn = document.getElementById('btn-player-replay') as HTMLButtonElement | null;
    const stopBtn = document.getElementById('btn-player-stop') as HTMLButtonElement | null;
    const prevBtn = document.getElementById('btn-player-prev') as HTMLButtonElement | null;
    const nextBtn = document.getElementById('btn-player-next') as HTMLButtonElement | null;

    playBtn?.addEventListener('click', () => this.play());
    pauseBtn?.addEventListener('click', () => this.pause());
    resumeBtn?.addEventListener('click', () => this.resume());
    replayBtn?.addEventListener('click', () => this.replay());
    stopBtn?.addEventListener('click', () => this.stop());
    prevBtn?.addEventListener('click', () => this.prevPoint());
    nextBtn?.addEventListener('click', () => this.nextPoint());

    container.addEventListener('keydown', (e) => {
      if (e.target instanceof HTMLButtonElement) return;
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        this.nextPoint();
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        this.prevPoint();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        this.replay();
      } else if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        this.stop();
      }
    });
  }

  public setPreset(preset: GraphPreset): void {
    this.stop();
    this.yMin = preset.yMin;
    this.yMax = preset.yMax === preset.yMin ? preset.yMin + 1 : preset.yMax;
    const count = 11;
    this.points = [];
    for (let i = 0; i < count; i++) {
      const x = preset.xMin + (i / (count - 1)) * (preset.xMax - preset.xMin);
      this.points.push({ x, y: preset.fn(x) });
    }
    this.currentIndex = 0;
    this.updateDisplay();
  }

  private clearTimer(): void {
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  private playCurrentPoint(): void {
    // Prevent overlapping sound
    this.sonifier.stopTone();
    this.speech.cancel();

    const pt = this.points[this.currentIndex];
    if (!pt) return;

    const normY = (pt.y - this.yMin) / (this.yMax - this.yMin);
    this.sonifier.playTone(normY);
    this.onPointSelect?.(pt);
    this.updateDisplay();
    this.speech.speak(`Point ${this.currentIndex + 1}: x ${pt.x.toFixed(1)}, value ${pt.y.toFixed(1)}`, true);
  }

  private scheduleNext(): void {
    this.clearTimer();
    if (!this.isPlaying || this.isPaused) return;

    const delayMs = Math.round(900 / this.sonifier.getPlaybackSpeed());
    this.timerId = window.setTimeout(() => {
      if (this.currentIndex < this.points.length - 1) {
        this.currentIndex++;
        this.playCurrentPoint();
        this.scheduleNext();
      } else {
        this.isPlaying = false;
        this.sonifier.stopTone();
        this.statusEl.textContent = `Finished all ${this.points.length} points.`;
      }
    }, delayMs);
  }

  public play(): void {
    this.clearTimer();
    this.isPlaying = true;
    this.isPaused = false;
    this.playCurrentPoint();
    this.scheduleNext();
  }

  public pause(): void {
    if (!this.isPlaying) return;
    this.isPaused = true;
    this.clearTimer();
    this.sonifier.stopTone();
    this.speech.speak('Paused');
  }

  public resume(): void {
    if (!this.isPaused) return;
    this.isPaused = false;
    this.isPlaying = true;
    this.playCurrentPoint();
    this.scheduleNext();
  }

  public replay(): void {
    this.currentIndex = 0;
    this.play();
  }

  public stop(): void {
    this.isPlaying = false;
    this.isPaused = false;
    this.clearTimer();
    this.sonifier.stopTone();
    this.speech.cancel();
    this.currentIndex = 0;
    this.updateDisplay();
  }

  public prevPoint(): void {
    this.clearTimer();
    this.isPlaying = false;
    this.isPaused = false;
    if (this.currentIndex > 0) {
      this.currentIndex--;
    } else {
      this.currentIndex = this.points.length - 1;
    }
    this.playCurrentPoint();
    window.setTimeout(() => {
      if (!this.isPlaying) this.sonifier.stopTone();
    }, 350);
  }

  public nextPoint(): void {
    this.clearTimer();
    this.isPlaying = false;
    this.isPaused = false;
    if (this.currentIndex < this.points.length - 1) {
      this.currentIndex++;
    } else {
      this.currentIndex = 0;
    }
    this.playCurrentPoint();
    window.setTimeout(() => {
      if (!this.isPlaying) this.sonifier.stopTone();
    }, 350);
  }

  private updateDisplay(): void {
    const pt = this.points[this.currentIndex];
    if (!pt) return;
    this.statusEl.textContent = `Point ${this.currentIndex + 1} of ${this.points.length}: x = ${pt.x.toFixed(1)}, y = ${pt.y.toFixed(1)}`;
  }
}
