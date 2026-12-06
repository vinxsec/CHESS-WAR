import "./style.css";
import { ChamberStage } from "./chamber.stage.js";
import { initChamber, resetBoardMatch } from "./main.js";

const SAVE_SLOTS_KEY = "wizarding_chess_save_slots_v1";
const SLOT_COUNT = 3;

function readSaveSlots() {
  try {
    const raw = localStorage.getItem(SAVE_SLOTS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function writeSaveSlot(slot, commanderName) {
  const safeSlot =
    Number.isInteger(slot) && slot >= 1 && slot <= SLOT_COUNT ? slot : 1;
  const cleanName = (commanderName || "").trim() || "Commander";
  const slots = readSaveSlots();

  slots[safeSlot] = {
    slot: safeSlot,
    commanderName: cleanName,
    savedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(SAVE_SLOTS_KEY, JSON.stringify(slots));
  } catch {
    // Ignore storage quota or privacy mode errors
  }

  return slots[safeSlot];
}

function setGameLocked(locked, overlayEl) {
  if (typeof document === "undefined") return;

  const prevOverflow = document.body.dataset.prevOverflow;
  if (locked) {
    if (prevOverflow === undefined) {
      document.body.dataset.prevOverflow = document.body.style.overflow || "";
    }
    document.body.style.overflow = "hidden";
  } else if (prevOverflow !== undefined) {
    document.body.style.overflow = prevOverflow;
    delete document.body.dataset.prevOverflow;
  }

  Array.from(document.body.children).forEach((child) => {
    if (child === overlayEl || child.tagName === "SCRIPT") return;
    if ("inert" in child) {
      child.inert = locked;
    }
    if (locked) {
      child.setAttribute("aria-hidden", "true");
    } else {
      child.removeAttribute("aria-hidden");
    }
  });
}

function openIntro(stage, defaultSlot = 1) {
  const slots = readSaveSlots();
  const initialSlot = slots[defaultSlot] ? defaultSlot : 1;
  const initialName = slots[initialSlot]?.commanderName || "";

  setGameLocked(true, stage.overlay);

  stage.open(
    ({ commanderName, slot }) => {
      const savedEntry = writeSaveSlot(slot, commanderName);
      resetBoardMatch({
        commanderName: savedEntry.commanderName,
        slot: savedEntry.slot,
      });
      setGameLocked(false, stage.overlay);
    },
    { initialSlot, initialName, slots }
  );
}

function boot() {
  initChamber();

  if (typeof document === "undefined") return;

  const stage = new ChamberStage(document.body);
  const resetBtn = document.getElementById("reset-btn");

  openIntro(stage, 1);

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      openIntro(stage, 1);
    });
  }
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
}