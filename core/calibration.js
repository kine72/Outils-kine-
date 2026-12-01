/** Outils mathématiques de calibration. Les essais et leur protocole restent définis par le professionnel. */
export function mean(values) {
  const valid = values.filter(Number.isFinite);
  return valid.length ? valid.reduce((sum, value) => sum + value, 0) / valid.length : null;
}

export function maxValue(values) {
  const valid = values.filter(Number.isFinite);
  return valid.length ? Math.max(...valid) : null;
}

export function createReference(value, unit = "%") {
  if (!Number.isFinite(value) || value <= 0) {
    throw new TypeError("La valeur de référence doit être un nombre positif.");
  }
  return Object.freeze({ value, unit, createdAt: new Date().toISOString() });
}

export function toReferencePercent(value, reference) {
  if (!Number.isFinite(value) || !reference || !Number.isFinite(reference.value) || reference.value <= 0) return null;
  return (value / reference.value) * 100;
}
