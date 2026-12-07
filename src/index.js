import "./style.css";
import { ChamberStage } from "./chamber.stage.js";
import { ChamberSilentReel } from "./silent.reel.js";
import { ChamberAttackSequence } from "./chamber.attack.js";
import {
  initChamber,
  resetBoardMatch,
  setOnPieceCaptured,
} from "./main.js";

const SAVE_SLOTS_KEY = "wizarding_chess_save_slots_v1";

const mountEl = typeof document !== "undefined" ? document.body : null;
const chamberStage = new ChamberStage(mountEl);
const silentReel = chamberStage.silentReel || new ChamberSilentReel(mountEl);
const attackSequence = new ChamberAttackSequence(mountEl);

if (attackSequence && !attackSequence.silentReel) {
  attackSequence.silentReel = silentReel;
}

function styleGothicButton(btn, isActive = false) {
  if (!btn) return;
  btn.style.background = isActive
    ? "linear-gradient(180deg, #5e151c 0%, #26070a 100%)"
    : "linear-gradient(180deg, #1a1411 0%, #0b0807 100%)";
  btn.style.color = isActive ? "#fff1d0" : "#e5a33d";
  btn.style.border = isActive
    ? "1px solid #f0be65"
    : "1px solid rgba(229, 163, 61, 0.55)";
  btn.style.padding = "0.5rem 0.95rem";
  btn.style.letterSpacing = "0.14em";
  btn.style.textTransform = "uppercase";
  btn.style.fontSize = "0.78rem";
  btn.style.cursor = "pointer";
  btn.style.boxShadow = isActive
    ? "0 0 14px rgba(229, 163, 61, 0.28)"
    : "0 4px 12px rgba(0, 0, 0, 0.65)";
}

function styleAllButtons() {
  if (typeof document === "undefined") return;
  document
    .querySelectorAll(
      ".chamber-stage-overlay button, .chamber-silent-reel button, .chamber-attack button, .chamber-attack-overlay button, button.hunt-btn, .reset-btn"
    )
    .forEach((btn) => {
      styleGothicButton(btn, btn.classList.contains("active"));
    });
}

function readSavedSlots() {
  try {
    const raw = localStorage.getItem(SAVE_SLOTS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function triggerCaptureSequence(moveEvent, onComplete) {
  const done = () => {
    if (typeof onComplete === "function") {
      onComplete();
    }
    styleAllButtons();
  };

  if (attackSequence && typeof attackSequence.playAttack === "function") {
    attackSequence.playAttack(moveEvent, () => {
      if (silentReel && typeof silentReel.playFallenSubplot === "function") {
        silentReel.playFallenSubplot(moveEvent, done);
        styleAllButtons();
      } else {
        done();
      }
    });
    styleAllButtons();
  } else if (silentReel && typeof silentReel.playFallenSubplot === "function") {
    silentReel.playFallenSubplot(moveEvent, done);
    styleAllButtons();
  } else {
    done();
  }
}

function bindResetButton() {
  const resetBtn = document.getElementById("reset-btn");
  if (!resetBtn || resetBtn.dataset.bound === "true") return;
  resetBtn.dataset.bound = "true";
  resetBtn.addEventListener("click", () => {
    resetBoardMatch();
    styleAllButtons();
  });
}

function startChamberFlow() {
  const slots = readSavedSlots();
  const initialSlot = 1;
  const initialName = slots[initialSlot]?.commanderName || "";

  initChamber();
  bindResetButton();
  setOnPieceCaptured((moveEvent, done) => {
    triggerCaptureSequence(moveEvent, done);
  });

  chamberStage.overlay?.addEventListener("click", () => {
    requestAnimationFrame(styleAllButtons);
  });

  chamberStage.open(
    (payload) => {
      resetBoardMatch(payload || {});
      bindResetButton();
      styleAllButtons();
    },
    {
      slots,
      initialSlot,
      initialName,
    }
  );

  styleAllButtons();
}

function cleanupChamberOverlays() {
  chamberStage.destroy();
  if (silentReel !== chamberStage.silentReel) {
    silentReel.destroy();
  }
  attackSequence.destroy();
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  window.addEventListener("DOMContentLoaded", () => {
    startChamberFlow();
  });
  window.addEventListener("pagehide", cleanupChamberOverlays);
}

export { chamberStage, silentReel, attackSequence, cleanupChamberOverlays };