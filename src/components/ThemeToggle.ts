import { SpeechFeedback } from '../audio/speech';

export type ThemeMode = 'dark' | 'light';

const STORAGE_KEY = 'sparsh-theme';

/**
 * Reusable accessible light/dark theme toggle component.
 */
export class ThemeToggle {
  private button: HTMLButtonElement;
  private speech: SpeechFeedback;
  private currentTheme: ThemeMode;

  constructor(button: HTMLButtonElement, speech: SpeechFeedback) {
    this.button = button;
    this.speech = speech;
    const saved = localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
    this.currentTheme = saved === 'light' ? 'light' : 'dark';

    this.applyTheme(this.currentTheme);
    this.button.addEventListener('click', () => this.toggle());
  }

  public toggle(): void {
    this.currentTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
    this.applyTheme(this.currentTheme);
    localStorage.setItem(STORAGE_KEY, this.currentTheme);
    this.speech.speak(`Switched to ${this.currentTheme} theme`);
  }

  private applyTheme(theme: ThemeMode): void {
    document.documentElement.setAttribute('data-theme', theme);
    this.button.textContent = theme === 'dark' ? 'Theme: Dark' : 'Theme: Light';
    this.button.setAttribute('aria-pressed', String(theme === 'light'));
  }
}
