import { describe, it, beforeEach, afterEach, after } from "node:test";
import assert from "node:assert/strict";
import { WizardMatch } from "./match.js";
import { findKnightHuntPath } from "./hunt.js";
import { ChamberStage } from "./chamber.stage.js";
import { ChamberSilentReel, SUBPLOT_REVELATIONS } from "./silent.reel.js";
import { ChamberAttackSequence } from "./chamber.attack.js";
import {
  setOnPieceCaptured,
  setChamberInputLocked,
  resetBoardMatch,
} from "./main.js";

const rafTimers = new Set();

function ensureTestEnv() {
  if (typeof globalThis.localStorage === "undefined") {
    const store = new Map();
    globalThis.localStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
      clear: () => store.clear(),
    };
  }

  if (typeof globalThis.document === "undefined") {
    const createEl = (tag) => {
      const listeners = {};
      const el = {
        tagName: tag.toUpperCase(),
        style: {},
        value: "",
        textContent: "",
        children: [],
        classList: {
          toggle: () => {},
          add: () => {},
          remove: () => {},
        },
        setAttribute: () => {},
        removeAttribute: () => {},
        getBoundingClientRect: () => ({ width: 1024, height: 500 }),
        addEventListener: (type, fn) => {
          listeners[type] = listeners[type] || [];
          listeners[type].push(fn);
        },
        removeEventListener: (type, fn) => {
          if (!listeners[type]) return;
          listeners[type] = listeners[type].filter((cb) => cb !== fn);
        },
        append: (...nodes) => el.children.push(...nodes),
        appendChild: (node) => {
          el.children.push(node);
          return node;
        },
        remove: () => {},
        focus: () => {},
      };
      return el;
    };

    globalThis.document = {
      body: createEl("body"),
      createElement: createEl,
      getElementById: () => null,
    };
  }

  if (typeof globalThis.window === "undefined") {
    const winListeners = {};
    globalThis.window = {
      devicePixelRatio: 1,
      innerWidth: 1280,
      innerHeight: 720,
      addEventListener: (type, fn) => {
        winListeners[type] = winListeners[type] || [];
        winListeners[type].push(fn);
      },
      removeEventListener: (type, fn) => {
        if (!winListeners[type]) return;
        winListeners[type] = winListeners[type].filter((cb) => cb !== fn);
      },
    };
  }

  if (typeof globalThis.requestAnimationFrame === "undefined") {
    let nextId = 1;
    globalThis.requestAnimationFrame = (cb) => {
      const id = nextId++;
      const timer = setTimeout(() => {
        rafTimers.delete(timer);
        if (typeof cb === "function") cb(performance.now() + 3000);
      }, 0);
      if (typeof timer.unref === "function") timer.unref();
      rafTimers.add(timer);
      return id;
    };
    globalThis.cancelAnimationFrame = () => {};
  }
}

ensureTestEnv();

after(() => {
  for (const timer of rafTimers) {
    clearTimeout(timer);
  }
  rafTimers.clear();
});

describe("WizardMatch core rules", () => {
  it("starts on white's turn with 32 pieces placed", () => {
    const match = new WizardMatch();
    assert.equal(match.turn, "white");
    assert.equal(match.status, "active");
    assert.equal(match.board.grid.size, 32);
  });

  it("allows a white knight to leap over pawns on move 1", () => {
    const match = new WizardMatch();
    const res = match.makeMove([1, 0], [2, 2]);
    assert.equal(res.ok, true);
    assert.equal(match.turn, "black");
    assert.equal(match.board.getPieceAt([2, 2]).type, "knight");
  });

  it("blocks moving an opponent piece out of turn", () => {
    const match = new WizardMatch();
    const res = match.makeMove([0, 6], [0, 5]);
    assert.equal(res.ok, false);
    assert.equal(match.turn, "white");
  });

  it("records captures, includes mover metadata, and ends the match on king capture", () => {
    const match = new WizardMatch();
    const knight = match.board.removePiece([1, 0]);
    match.board.placePiece(knight, [3, 5]);

    const outcome = match.makeMove([3, 5], [4, 7]);
    assert.equal(outcome.ok, true);
    assert.equal(outcome.mover?.type, "knight");
    assert.equal(outcome.mover?.side, "white");
    assert.equal(outcome.gameOver, true);
    assert.equal(match.status, "finished");
    assert.equal(match.winner, "white");
  });
});

describe("Knight Hunt & Vanguard pathfinder", () => {
  it("finds a shortest knight path between two squares", () => {
    const path = findKnightHuntPath([1, 0], [2, 2]);
    assert.ok(Array.isArray(path));
    assert.deepEqual(path[0], [1, 0]);
    assert.deepEqual(path[path.length - 1], [2, 2]);
    assert.equal(path.length, 2);
  });

  it("returns an empty array for an off-board target", () => {
    const path = findKnightHuntPath([1, 0], [8, 2]);
    assert.deepEqual(path, []);
  });

  it("plans and executes a knight hunt and appends to battleLog", () => {
    const match = new WizardMatch();
    const plan = match.planKnightHunt([1, 0], [2, 2]);
    assert.equal(plan.ok, true);

    const beforeLogCount = match.battleLog.length;
    const outcome = match.executeKnightHunt([1, 0], [2, 2]);
    assert.equal(outcome.ok, true);
    assert.equal(outcome.mover?.type, "knight");
    assert.equal(match.board.getPieceAt([1, 0]), null);
    assert.equal(match.board.getPieceAt([2, 2])?.type, "knight");
    assert.ok(match.battleLog.length > beforeLogCount);
  });
});

describe("ChamberStage Three.js intro & save slots", () => {
  let stage;

  beforeEach(() => {
    globalThis.localStorage.clear();
    stage = new ChamberStage(globalThis.document.body);
  });

  afterEach(() => {
    stage.destroy();
  });

  it("starts on blackout/title and only advances to curtain on Enter outside inputs", () => {
    stage.open(() => {});
    assert.equal(stage.phase, "blackout");

    stage.revealGothicTitle();
    assert.equal(stage.phase, "title");

    stage.handleKeyDown({
      key: "Enter",
      target: { tagName: "INPUT" },
      preventDefault() {},
    });
    assert.equal(stage.phase, "title");

    let prevented = false;
    stage.handleKeyDown({
      key: "Enter",
      target: { tagName: "DIV" },
      preventDefault() {
        prevented = true;
      },
    });
    assert.equal(prevented, true);
    assert.equal(stage.phase, "stage");
  });

  it("saves commander name to the chosen slot and announces the battle", () => {
    stage.open(() => {});
    stage.selectedSlot = 3;
    stage.saveSlotData(3, "Vanguard");
    stage.announceBattle({ commanderName: "Vanguard", slot: 3 });

    const raw = globalThis.localStorage.getItem("wizarding_chess_save_slots_v1");
    const parsed = JSON.parse(raw);
    assert.equal(parsed["3"].commanderName, "Vanguard");
    assert.equal(stage.phase, "announced");
    assert.ok(stage.banner.textContent.includes("Vanguard"));
  });
});

describe("ChamberSilentReel cards, riddle & fallen subplots", () => {
  let reel;

  beforeEach(() => {
    reel = new ChamberSilentReel(globalThis.document.body);
  });

  afterEach(() => {
    reel.destroy();
  });

  it("ends the board riddle question with a question mark", () => {
    const riddleCard = reel.cards.find((c) => c.speaker === "RIDDLE OF THE BOARD");
    assert.ok(riddleCard);
    assert.match(riddleCard.line, /started the war\?/);
  });

  it("advances cards with advanceCard and invokes onDone on finish", () => {
    let finished = false;
    reel.play(() => {
      finished = true;
    });
    assert.equal(reel.active, true);
    assert.equal(reel.cardIndex, 0);

    reel.advanceCard();
    assert.equal(reel.cardIndex, 1);

    reel.finish(true);
    assert.equal(reel.active, false);
    assert.equal(finished, true);
  });

  it("selects the Black Queen & White King subplot for cross-royal captures", () => {
    reel.playFallenSubplot(
      {
        attackerRole: "queen",
        attackerSide: "black",
        targetRole: "king",
        targetSide: "white",
      },
      () => {}
    );
    assert.equal(reel.active, true);
    assert.equal(reel.queue[0], SUBPLOT_REVELATIONS.black_queen_white_king);
    reel.finish(false);
  });

  it("falls back to faction subplot cards for standard captures", () => {
    reel.playFallenSubplot(
      {
        attackerRole: "pawn",
        attackerSide: "white",
        targetRole: "pawn",
        targetSide: "black",
      },
      () => {}
    );
    assert.equal(reel.active, true);
    assert.ok(reel.queue.length >= 1);
    reel.finish(false);
  });
});

describe("ChamberAttackSequence overlay & fallback", () => {
  let attack;

  beforeEach(() => {
    attack = new ChamberAttackSequence(globalThis.document.body);
  });

  afterEach(() => {
    attack.destroy();
  });

  it("opens full-screen overlay, completes animation loop, and invokes onComplete", async () => {
    let completed = false;
    await attack.playAttack(
      {
        attackerRole: "knight",
        attackerSide: "white",
        targetRole: "rook",
        targetSide: "black",
      },
      () => {
        completed = true;
      }
    );

    for (let i = 0; i < 6 && !completed; i++) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }

    assert.equal(completed, true);
    assert.equal(attack.active, false);
    assert.equal(attack.overlay.style.display, "none");
  });
});

describe("Main match hooks & reset state", () => {
  afterEach(() => {
    setChamberInputLocked(false);
    setOnPieceCaptured(null);
  });

  it("registers capture callbacks, locks input, and resets board match state", () => {
    let callbackCount = 0;
    setOnPieceCaptured(() => {
      callbackCount += 1;
    });
    setChamberInputLocked(true);

    resetBoardMatch({ commanderName: "Yuki", slot: 1 });
    assert.equal(callbackCount, 0);
  });
});