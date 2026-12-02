import { strict as assert } from "node:assert";
import { test } from "node:test";
import { calculateAccuracy, createTrialScorer, isWithinTarget } from "../core/scoring.js";
import { mean, maxValue, createReference, toReferencePercent } from "../core/calibration.js";
import { HoldTargetGame } from "../games/myofeed/hold-target.js";

test("détecte correctement l'entrée dans la plage cible", () => {
  assert.equal(isWithinTarget(50, 40, 60), true);
  assert.equal(isWithinTarget(39, 40, 60), false);
  assert.equal(isWithinTarget(NaN, 40, 60), false);
});

test("calcule une précision bornée entre 0 et 100", () => {
  assert.equal(calculateAccuracy(50, 40, 60), 100);
  assert.equal(calculateAccuracy(60, 40, 60), 0);
  assert.equal(calculateAccuracy(50, 50, 50), 100);
});

test("agrège les échantillons d'un essai", () => {
  const scorer = createTrialScorer({ min: 40, max: 60 });
  scorer.add(50);
  scorer.add(70);
  assert.equal(scorer.snapshot().samples, 2);
  assert.equal(scorer.snapshot().timeInTargetRatio, 0.5);
});

test("calcule des références sans accepter de données invalides", () => {
  assert.equal(mean([2, 4, NaN]), 3);
  assert.equal(maxValue([2, 4, NaN]), 4);
  const reference = createReference(20);
  assert.equal(toReferencePercent(10, reference), 50);
  assert.throws(() => createReference(0));
});

test("le jeu accumule le temps passé dans la cible entre deux échantillons", () => {
  const game = new HoldTargetGame({ min: 40, max: 60 });
  game.start(1000);
  game.sample(50, 1100);
  game.sample(50, 1200);
  game.sample(20, 1300);
  assert.equal(game.snapshot(1300).inTargetMs, 200);
  assert.equal(game.snapshot(1300).coveredMs, 300);
  assert.equal(game.snapshot(1300).samples, 3);
});

test("le jeu crédite le dernier intervalle à l'arrêt", () => {
  const game = new HoldTargetGame({ min: 40, max: 60 });
  game.start(0);
  game.sample(50, 100);
  game.stop(200);
  assert.equal(game.snapshot(200).inTargetMs, 100);
  assert.equal(game.snapshot(200).coveredMs, 100);
});

test("les interruptions longues ne sont pas comptées comme du temps mesuré", () => {
  const game = new HoldTargetGame({ min: 40, max: 60, maxSampleGapMs: 250 });
  game.start(0);
  game.sample(50, 100);
  game.sample(50, 1100);
  assert.equal(game.snapshot(1100).inTargetMs, 350);
  assert.equal(game.snapshot(1100).coveredMs, 350);
  assert.equal(game.snapshot(1100).coverageRatio, 350 / 1100);
});

test("la cible ne peut pas être modifiée pendant un essai", () => {
  const game = new HoldTargetGame({ min: 40, max: 60 });
  game.start(0);
  assert.throws(() => game.configure({ min: 30, max: 70 }));
  game.stop(100);
});
