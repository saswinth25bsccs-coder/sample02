/**
 * Web Audio API sonifier for mapping graph Y-values to musical frequencies.
 */
export class Sonifier {
  private ctx: AudioContext | null = null;
  private osc: OscillatorNode | null = null;
  private gain: GainNode | null = null;
  private enabled = true;
  private minFreq = 220; // A3
  private maxFreq = 880; // A5
  private volume = 0.18;
  private playbackSpeed = 1.0;

  public setVolume(level: number): void {
    this.volume = Math.max(0, Math.min(1, level)) * 0.35;
    if (this.gain && this.ctx) {
      this.gain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
  }

  public getVolume(): number {
    return this.volume / 0.35;
  }

  public setPlaybackSpeed(speed: number): void {
    this.playbackSpeed = Math.max(0.5, Math.min(2.0, speed));
  }

  public getPlaybackSpeed(): number {
    return this.playbackSpeed;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.stopTone();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  /**
   * Plays or updates a continuous tone mapped from normalizedY in [0, 1].
   */
  public playTone(normalizedY: number): void {
    if (!this.enabled) return;

    const ctx = this.ensureContext();
    const clamped = Math.max(0, Math.min(1, normalizedY));
    const freq = this.minFreq * Math.pow(this.maxFreq / this.minFreq, clamped);

    if (!this.osc || !this.gain) {
      this.osc = ctx.createOscillator();
      this.gain = ctx.createGain();
      this.osc.type = 'sine';
      this.gain.gain.setValueAtTime(this.volume, ctx.currentTime);
      this.osc.connect(this.gain);
      this.gain.connect(ctx.destination);
      this.osc.start();
    }

    this.osc.frequency.setTargetAtTime(freq, ctx.currentTime, 0.02);
  }

  public stopTone(): void {
    if (this.gain && this.ctx) {
      this.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02);
    }
    if (this.osc) {
      const oscToStop = this.osc;
      setTimeout(() => {
        try {
          oscToStop.stop();
          oscToStop.disconnect();
        } catch {
          // Ignore if already stopped
        }
      }, 60);
      this.osc = null;
      this.gain = null;
    }
  }
}
