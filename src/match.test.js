import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { WizardMatch } from "./match.js";
import { findKnightHuntPath } from "./hunt.js";
import { ChamberStage } from "./chamber.stage.js";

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
    globalThis.requestAnimationFrame = () => 1;
    globalThis.cancelAnimationFrame = () => {};
  }
}

ensureTestEnv();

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

  it("records captures and ends the match when a king is shattered", () => {
    const match = new WizardMatch();
    const knight = match.board.removePiece([1, 0]);
    match.board.placePiece(knight, [3, 5]);

    const outcome = match.makeMove([3, 5], [4, 7]);
    assert.equal(outcome.ok, true);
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