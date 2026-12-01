/** Audio léger via Web Audio API, sans fichier sonore externe. */
export class AudioFeedback {
  constructor() {
    this.context = null;
    this.enabled = false;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
  }

  async playTargetCue() {
    if (!this.enabled) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      this.context ??= new AudioContextClass();
      if (this.context.state === "suspended") await this.context.resume();

      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(660, this.context.currentTime);
      gain.gain.setValueAtTime(0.0001, this.context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.12, this.context.currentTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + 0.18);
      oscillator.connect(gain);
      gain.connect(this.context.destination);
      oscillator.start();
      oscillator.stop(this.context.currentTime + 0.19);
    } catch (error) {
      console.warn("Feedback audio indisponible :", error);
    }
  }

  dispose() {
    this.context?.close();
    this.context = null;
  }
}
