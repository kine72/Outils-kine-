/** Retour haptique facultatif. La prise en charge dépend de l'appareil et du navigateur. */
export class HapticFeedback {
  constructor() {
    this.enabled = false;
    this.lastPulseAt = 0;
    this.cooldownMs = 700;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
  }

  pulse(pattern = 35) {
    if (!this.enabled || typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return false;
    const now = Date.now();
    if (now - this.lastPulseAt < this.cooldownMs) return false;
    this.lastPulseAt = now;
    return navigator.vibrate(pattern);
  }
}
