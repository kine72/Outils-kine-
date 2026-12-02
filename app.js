import { FeedbackManager } from "./core/feedback.js";
import { HoldTargetGame } from "./games/myofeed/hold-target.js";

const $ = (id) => document.getElementById(id);
const input = $("signal-input");
const orb = $("signal-orb");
const targetZone = $("target-zone");
const startButton = $("start-button");

let min = 40;
let max = 60;
let durationSeconds = 20;
let timerId = null;

const feedback = new FeedbackManager({
  onVisualChange: ({ inTarget }) => {
    targetZone.classList.toggle("in-target", inTarget);
    orb.classList.toggle("in-target", inTarget);
  }
});

const game = new HoldTargetGame({
  min,
  max,
  onUpdate: updateMetrics
});

function updateMetrics(result) {
  $("time-in-target").innerHTML = `${(result.inTargetMs / 1000).toFixed(1)} <small>s</small>`;
  $("accuracy").innerHTML = result.accuracy === null ? '— <small>%</small>' : `${result.accuracy.toFixed(0)} <small>%</small>`;
  $("elapsed").innerHTML = `${(result.elapsedMs / 1000).toFixed(1)} <small>s</small>`;
  $("trial-state").textContent = result.running ? "En cours" : (result.samples ? "Terminé" : "En attente");
  if (result.running && result.elapsedMs >= durationSeconds * 1000) finishTrial();
}

function updateSignal() {
  const value = Number(input.value);
  $("signal-output").textContent = `${value} %`;
  $("signal-value").textContent = value;
  const angle = -90 + (value / 100) * 180;
  const radius = 108;
  const x = Math.cos(angle * Math.PI / 180) * radius;
  const y = Math.sin(angle * Math.PI / 180) * radius;
  orb.style.transform = `translate(${x}px, ${-y}px)`;
  const inTarget = value >= min && value <= max;
  $("stage-caption").textContent = inTarget ? "Dans la zone cible" : "Ajustez le signal pour entrer dans la zone";

  if (game.snapshot().running) {
    const result = game.sample(value);
    feedback.update({ value, inTarget: result.inTarget, min, max });
  } else {
    targetZone.classList.toggle("in-target", inTarget);
    orb.classList.toggle("in-target", inTarget);
  }
}

function finishTrial() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
  game.stop();
  startButton.disabled = false;
  startButton.textContent = "Démarrer un nouvel essai";
  feedback.reset();
}

function startTrial() {
  min = Number($("target-min").value);
  max = Number($("target-max").value);
  durationSeconds = Number($("trial-duration").value);
  if (!Number.isFinite(min) || !Number.isFinite(max) || min < 0 || max > 100 || min >= max) {
    $("stage-caption").textContent = "Vérifiez les limites de la zone cible.";
    return;
  }
  if (!Number.isFinite(durationSeconds) || durationSeconds < 5 || durationSeconds > 180) {
    $("stage-caption").textContent = "La durée doit être comprise entre 5 et 180 secondes.";
    return;
  }
  if (game.snapshot().running) return;
  $("target-value").innerHTML = `${min}–${max} <small>%</small>`;
  game.configure({ min, max });
  game.start();
  feedback.reset();
  startButton.disabled = true;
  startButton.textContent = "Essai en cours…";
  input.disabled = false;
  updateSignal();

  // Le curseur est échantillonné régulièrement pour mesurer le temps passé dans la cible,
  // même lorsque sa valeur reste stable entre deux manipulations.
  timerId = setInterval(() => {
    updateSignal();
    const snapshot = game.snapshot();
    if (snapshot.running && snapshot.elapsedMs >= durationSeconds * 1000) finishTrial();
  }, 100);
}

$("visual-toggle").addEventListener("change", (event) => {
  feedback.configure({ visual: event.target.checked });
  updateSignal();
});
$("audio-toggle").addEventListener("change", (event) => feedback.configure({ audio: event.target.checked }));
$("haptic-toggle").addEventListener("change", (event) => feedback.configure({ haptic: event.target.checked }));
input.addEventListener("input", updateSignal);
startButton.addEventListener("click", startTrial);
$("reset-button").addEventListener("click", () => {
  if (timerId !== null) clearInterval(timerId);
  timerId = null;
  game.reset();
  feedback.reset();
  startButton.disabled = false;
  startButton.textContent = "Démarrer l'essai";
  input.disabled = false;
  updateSignal();
});

window.addEventListener("pagehide", () => feedback.dispose());
feedback.configure({ visual: true, audio: false, haptic: false });
updateSignal();
