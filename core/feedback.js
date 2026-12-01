import { AudioFeedback } from "./audio.js";
import { HapticFeedback } from "./haptics.js";

/** Orchestrateur des canaux de feedback. Les canaux restent indépendants. */
export class FeedbackManager {
  constructor({ onVisualChange = () => {} } = {}) {
    this.onVisualChange = onVisualChange;
    this.audio = new AudioFeedback();
    this.haptics = new HapticFeedback();
    this.settings = { visual: true, audio: false, haptic: false };
    this.wasInTarget = false;
  }

  configure(settings = {}) {
    this.settings = { ...this.settings, ...settings };
    this.audio.setEnabled(this.settings.audio);
    this.haptics.setEnabled(this.settings.haptic);
  }

  update({ value, inTarget, min, max }) {
    if (this.settings.visual) {
      this.onVisualChange({ value, inTarget, min, max });
    }
    if (inTarget && !this.wasInTarget) {
      this.audio.playTargetCue();
      this.haptics.pulse();
    }
    this.wasInTarget = Boolean(inTarget);
  }

  reset() {
    this.wasInTarget = false;
  }

  dispose() {
    this.audio.dispose();
  }
}
