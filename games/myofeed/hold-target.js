import { createTrialScorer, isWithinTarget } from "../../core/scoring.js";

/**
 * Jeu générique de maintien dans une plage.
 * Les intervalles trop longs sont exclus : on ne suppose pas que le signal
 * est resté stable pendant une interruption de l'acquisition.
 */
export class HoldTargetGame {
  constructor({ min = 40, max = 60, maxSampleGapMs = 250, onUpdate = () => {} } = {}) {
    this.onUpdate = onUpdate;
    this.maxSampleGapMs = maxSampleGapMs;
    this.configure({ min, max });
    this.reset();
  }

  configure({ min, max }) {
    if (!Number.isFinite(min) || !Number.isFinite(max) || min < 0 || max > 100 || min > max) {
      throw new RangeError("Définir une plage cible valide entre 0 et 100.");
    }
    if (this.running) throw new Error("Impossible de modifier la cible pendant un essai.");
    this.min = min;
    this.max = max;
    this.scorer = createTrialScorer({ min, max });
  }

  start(now = performance.now()) {
    if (this.running) return;
    this.reset();
    this.running = true;
    this.startedAt = now;
    this.publish(now);
  }

  accumulateUntil(now) {
    if (this.lastSampleAt === null || !Number.isFinite(now)) return;
    const rawGap = now - this.lastSampleAt;
    if (rawGap <= 0) return;
    const creditedGap = Math.min(rawGap, this.maxSampleGapMs);
    this.coveredMs += creditedGap;
    if (this.lastInTarget) this.inTargetMs += creditedGap;
  }

  stop(now = performance.now()) {
    if (!this.running) return this.snapshot(now);
    this.accumulateUntil(now);
    this.elapsedMs = Math.max(0, now - this.startedAt);
    this.running = false;
    this.lastSampleAt = null;
    this.publish(now);
    return this.snapshot(now);
  }

  reset() {
    this.running = false;
    this.startedAt = null;
    this.elapsedMs = 0;
    this.inTargetMs = 0;
    this.coveredMs = 0;
    this.lastSampleAt = null;
    this.lastInTarget = false;
    this.scorer?.reset();
    if (this.scorer) this.publish();
  }

  sample(value, now = performance.now()) {
    const validValue = Number.isFinite(value);
    const inTarget = validValue && isWithinTarget(value, this.min, this.max);
    if (this.running && validValue) {
      this.accumulateUntil(now);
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
      coveredMs: this.coveredMs,
      coverageRatio: elapsed > 0 ? Math.min(1, this.coveredMs / elapsed) : 0,
      ...this.scorer.snapshot()
    };
  }

  publish(now = performance.now()) {
    this.onUpdate(this.snapshot(now));
  }
}
