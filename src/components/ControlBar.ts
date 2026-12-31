import type { GraphPreset } from '../graph/types';

export interface ControlBarCallbacks {
  onPresetChange: (preset: GraphPreset) => void;
  onToggleAudio: () => boolean;
  onToggleSpeech: () => boolean;
  onDescribe: () => void;
}

/**
 * Reusable accessible control bar for graph selection and audio/speech controls.
 */
export class ControlBar {
  constructor(
    presetSelect: HTMLSelectElement,
    audioBtn: HTMLButtonElement,
    speechBtn: HTMLButtonElement,
    describeBtn: HTMLButtonElement,
    presets: GraphPreset[],
    callbacks: ControlBarCallbacks
  ) {
    for (const preset of presets) {
      const option = document.createElement('option');
      option.value = preset.id;
      option.textContent = preset.name;
      presetSelect.appendChild(option);
    }

    presetSelect.addEventListener('change', () => {
      const found = presets.find((p) => p.id === presetSelect.value);
      if (found) callbacks.onPresetChange(found);
    });

    audioBtn.addEventListener('click', () => {
      const enabled = callbacks.onToggleAudio();
      audioBtn.textContent = `Sound: ${enabled ? 'On' : 'Off'}`;
      audioBtn.setAttribute('aria-pressed', String(enabled));
    });

    speechBtn.addEventListener('click', () => {
      const enabled = callbacks.onToggleSpeech();
      speechBtn.textContent = `Speech: ${enabled ? 'On' : 'Off'}`;
      speechBtn.setAttribute('aria-pressed', String(enabled));
    });

    describeBtn.addEventListener('click', () => callbacks.onDescribe());
  }
}
