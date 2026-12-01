import { createTrialScorer, isWithinTarget } from "../../core/scoring.js";

/** Jeu générique de maintien dans une plage, indépendant du matériel d'acquisition. */
export class HoldTargetGame {
  constructor({ min = 40, max = 60, onUpdate = () => {} } = {}) {
    this.configure({ min, max });
    this.onUpdate = onUpdate;
    this.scorer = createTrialScorer({ min, max });
    this.running = false;
    this.startedAt = null;
    this.elapsedMs = 0;
    this.inTargetMs = 0;
    this.lastSampleAt = null;
    this.lastInTarget = false;
  }

  configure({ min, max }) {
    if (!Number.isFinite(min) || !Number.isFinite(max) || min < 0 || max > 100 || min > max) {
      throw new RangeError("Définir une plage cible valide entre 0 et 100.");
    }
    this.min = min;
    this.max = max;
  }

  start(now = performance.now()) {
    this.reset();
    this.running = true;
    this.startedAt = now;
    this.lastSampleAt = now;
    this.publish();
  }

  stop(now = performance.now()) {
    if (!this.running) return this.snapshot(now);
    this.elapsedMs = Math.max(0, now - this.startedAt);
    this.running = false;
    this.publish();
    return this.snapshot(now);
  }

  reset() {
    this.running = false;
    this.startedAt = null;
    this.elapsedMs = 0;
    this.inTargetMs = 0;
    this.lastSampleAt = null;
    this.lastInTarget = false;
    this.scorer.reset();
    this.publish();
  }

  sample(value, now = performance.now()) {
    const inTarget = isWithinTarget(value, this.min, this.max);
    if (this.running && Number.isFinite(value)) {
      if (this.lastSampleAt !== null && this.lastInTarget) {
        this.inTargetMs += Math.max(0, Math.min(now - this.lastSampleAt, 250));
      }
      this.scorer.add(value);
      this.elapsedMs = Math.max(0, now - this.startedAt);
      this.lastSampleAt = now;
      this.lastInTarget = inTarget;
    }
    const result = { value, inTarget, ...this.snapshot(now) };
    this.onUpdate(result);
    return result;
  }

  snapshot(now = performance.now()) {
    const elapsed = this.running && this.startedAt !== null
      ? Math.max(0, now - this.startedAt)
      : this.elapsedMs;
    return {
      running: this.running,
      elapsedMs: elapsed,
      inTargetMs: this.inTargetMs,
      ...this.scorer.snapshot()
    };
  }

  publish() {
    this.onUpdate(this.snapshot());
  }
}
