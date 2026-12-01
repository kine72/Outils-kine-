/** Mesures génériques de performance. Aucune interprétation clinique. */
export function isWithinTarget(value, min, max) {
  return Number.isFinite(value) && Number.isFinite(min) && Number.isFinite(max)
    && min <= max && value >= min && value <= max;
}

export function calculateAccuracy(value, min, max) {
  if (![value, min, max].every(Number.isFinite) || min > max) return null;
  const center = (min + max) / 2;
  const halfRange = (max - min) / 2;
  if (halfRange === 0) return value === center ? 100 : 0;
  return Math.max(0, Math.min(100, 100 - (Math.abs(value - center) / halfRange) * 100));
}

export function createTrialScorer({ min, max } = {}) {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min > max) {
    throw new TypeError("La zone cible doit être définie par deux nombres valides.");
  }
  let samples = 0;
  let inTarget = 0;
  let accuracyTotal = 0;

  return {
    add(value) {
      if (!Number.isFinite(value)) return;
      samples += 1;
      if (isWithinTarget(value, min, max)) inTarget += 1;
      accuracyTotal += calculateAccuracy(value, min, max);
    },
    snapshot() {
      return {
        samples,
        timeInTargetRatio: samples ? inTarget / samples : 0,
        accuracy: samples ? accuracyTotal / samples : null
      };
    },
    reset() {
      samples = 0;
      inTarget = 0;
      accuracyTotal = 0;
    }
  };
}
