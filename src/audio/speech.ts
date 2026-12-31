/**
 * Web Speech API wrapper for announcing graph labels, values, and explanations
 * with pause, resume, stop, speech rate, and voice selection controls.
 */
export class SpeechFeedback {
  private enabled = true;
  private lastSpokenTime = 0;
  private rate = 1.1;
  private selectedVoiceName = '';

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.cancel();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setRate(rate: number): void {
    this.rate = Math.max(0.5, Math.min(2.0, rate));
  }

  public getRate(): number {
    return this.rate;
  }

  public setVoice(voiceName: string): void {
    this.selectedVoiceName = voiceName;
  }

  public getVoices(): SpeechSynthesisVoice[] {
    if (!('speechSynthesis' in window)) return [];
    return window.speechSynthesis.getVoices();
  }

  public speak(text: string, interrupt = true, throttleMs = 0): void {
    if (!this.enabled || !('speechSynthesis' in window)) return;

    const now = performance.now();
    if (throttleMs > 0 && now - this.lastSpokenTime < throttleMs) {
      return;
    }
    this.lastSpokenTime = now;

    if (interrupt) {
      window.speechSynthesis.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = this.rate;
    utterance.pitch = 1.0;

    if (this.selectedVoiceName) {
      const voice = this.getVoices().find((v) => v.name === this.selectedVoiceName);
      if (voice) utterance.voice = voice;
    }

    window.speechSynthesis.speak(utterance);
  }

  public pause(): void {
    if ('speechSynthesis' in window && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
    }
  }

  public resume(): void {
    if ('speechSynthesis' in window && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
  }

  public cancel(): void {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
}
