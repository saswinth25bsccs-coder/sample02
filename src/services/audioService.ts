import * as Tone from 'tone';

/**
 * Audio synthesis service using Tone.js for musical feedback and cues.
 */
export class AudioService {
  private synth: Tone.Synth | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureSynth(): Tone.Synth {
    if (!this.synth) {
      this.synth = new Tone.Synth().toDestination();
    }
    return this.synth;
  }

  public async playCue(frequencyHz: number, duration = '16n'): Promise<void> {
    if (!this.enabled) return;
    await Tone.start();
    const synth = this.ensureSynth();
    synth.triggerAttackRelease(frequencyHz, duration);
  }
}
