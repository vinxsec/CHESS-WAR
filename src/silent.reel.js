const DEFAULT_CARDS = [
  {
    speaker: "WHITE SOLDIER",
    line: "Tell my wife I love her!",
    holdSec: 7.0,
  },
  {
    speaker: "WHITE RANK",
    line: "One square more for revolution!\nOne square more!",
    holdSec: 7.4,
  },
  {
    speaker: "WHITE VANGUARD",
    line: "Another square, another destiny.",
    holdSec: 7.2,
  },
  {
    speaker: "WHITE MAGE",
    line: "This never-ending road to Calvary—\ndiagonal after diagonal across the board.",
    holdSec: 7.6,
  },
  {
    speaker: "BLACK VANGUARD",
    line: "At the barricades of freedom—\nholding the open file at all costs.",
    holdSec: 7.6,
  },
  {
    speaker: "FORMATION & HESITATION",
    line: "When our ranks begin to form\nDo I stay; and do I dare?",
    holdSec: 7.6,
  },
  {
    speaker: "PAWN",
    line: "Will you take your place with me?\nOne step forward, no retreat.",
    holdSec: 7.4,
  },
  {
    speaker: "BLACK QUEEN",
    line: "One square until I strike! And, another for my heart!\nEvery check brings me closer to my soulmate.",
    holdSec: 8.4,
  },
  {
    speaker: "ALL RANKS",
    line: "The time is now, We shall strike down at full force! Right here, right now",
    holdSec: 8.2,
  },
  {
    speaker: "WHITE KNIGHT",
    line: "I shall dedicate my life for you forever",
    holdSec: 7.8,
  },
  {
    speaker: "WHITE QUEEN & WHITE KNIGHT",
    line: "I was born to be with you—\nleaping across every barrier to your side.",
    holdSec: 7.8,
  },
  {
    speaker: "MULAN KNIGHT",
    line: "What a life I might have known if I were never had been purged into this war!\nEven under a knight's helm, my heart is no gambit.",
    holdSec: 8.8,
  },
  {
    speaker: "BLACK KNIGHT",
    line: "And I swear by my sword that I will be true!\nNo L-turn will ever bend my oath.",
    holdSec: 7.8,
  },
  {
    speaker: "PAWN",
    line: "One more square before the storm!\nOne rank away from glory or promotion.",
    holdSec: 7.6,
  },
  {
    speaker: "WHITE KING",
    line: "Do I follow where she goes? What will become of my kingdom? Will they accept, or more bloodshed if they refuse?",
    holdSec: 9.0,
  },
  {
    speaker: "BLACK QUEEN",
    line: "I did not live until I laid in your embrace—\nI'll clear the board just to reach your square.",
    holdSec: 8.4,
  },
  {
    speaker: "WHITE KING",
    line: "How can I live when we are parted?\nTrapped between duty and check.",
    holdSec: 8.0,
  },
  {
    speaker: "BLACK KING",
    line: "You’re squares away, yet with you is what made my world started",
    holdSec: 8.2,
  },
  {
    speaker: "BLACK PAWN",
    line: "At the barricades of freedom! I shall give myself!\nA willing sacrifice upon the dark square.",
    holdSec: 7.8,
  },
  {
    speaker: "MAGE",
    line: "Shall I join my brothers there—\ncutting shadows along the long diagonal?",
    holdSec: 7.6,
  },
  {
    speaker: "MAGE",
    line: "When our ranks begin to form",
    holdSec: 7.0,
  },
  {
    speaker: "RELUCTANT PAWN",
    line: "Will you take your place with me?",
    holdSec: 7.2,
  },
  {
    speaker: "WHITE & BLACK",
    line: "One square more for revolution!\nOne square more—\nit is victory for us or death! We shall take victory at all cost for our victory!",
    holdSec: 9.2,
  },
  {
    speaker: "ALL",
    line: "GIVE US VICTORY OR GIVE US DEATH, OUR VICTORY IS OUR FREEDOM. IN LOVE AND WAR ANYTHING IS ALLOWED, AND THIS WAR, AND BATTLE WILL BE OURS TO CONQUER!",
    holdSec: 9.5,
  },
  {
    speaker: "RIDDLE OF THE BOARD",
    line: "What made you move, were you a pawn of your destiny,\nor was the king/queen in you that started the war?\nTo win you must lose, and in losing you might be reborn into your destiny.",
    holdSec: 11.0,
  },
];

export const SUBPLOT_REVELATIONS = {
  white_queen_white_knight: {
    speaker: "SUBPLOT REVEALED — WHITE QUEEN & WHITE KNIGHT",
    line: "The White Queen is bound to the White Knight:\n\"I shall dedicate my life for you forever\"\n\"I was born to be with you.\"",
    holdSec: 8.5,
  },
  mulan_knight_king: {
    speaker: "SUBPLOT REVEALED — MULAN KNIGHT & KING",
    line: "Disguised like Mulan in the ranks, romantically involved with the King:\n\"What a life I might have known if I were never had been purged into this war!\"",
    holdSec: 8.8,
  },
  black_king_knight: {
    speaker: "SUBPLOT REVEALED — BLACK KING & BLACK KNIGHT",
    line: "\"You’re squares away, yet with you is what made my world started\"\n\"And I swear by my sword that I will be true!\"",
    holdSec: 8.6,
  },
  black_queen_white_king: {
    speaker: "SUBPLOT REVEALED — BLACK QUEEN & WHITE KING",
    line: "The Black Queen is romantically involved with the White King and plays to win so she can claim him for herself:\n\"One square until I strike! And, another for my heart! Every check brings me closer to my soulmate.\"\n\"I did not live until I laid in your embrace\"\nWHITE KING: \"How can I live when we are parted?\"",
    holdSec: 9.5,
  },
  fallen_white: {
    speaker: "FALLEN SUBPLOT — WHITE RANK",
    line: "One square more for revolution! One square more—\n\"It is victory for us or death! We shall take victory at all cost for our victory!\"",
    holdSec: 8.4,
  },
  fallen_black: {
    speaker: "FALLEN SUBPLOT — BLACK RANK",
    line: "\"At the barricades of freedom! I shall give myself!\"\n\"And I swear by my sword that I will be true!\"",
    holdSec: 8.2,
  },
  fallen_cross_faction: {
    speaker: "FALLEN SUBPLOT — CROSS-FACTION BOND",
    line: "BLACK QUEEN: \"I did not live until I laid in your embrace\"\nWHITE KING: \"How can I live when we are parted?\"",
    holdSec: 8.8,
  },
};

export class ChamberSilentReel {
  constructor(mountEl = document.body, cards = DEFAULT_CARDS) {
    this.mountEl = mountEl;
    this.cards = Array.isArray(cards) && cards.length > 0 ? cards : DEFAULT_CARDS;
    this.rafId = null;
    this.active = false;
    this.onDone = null;
    this.queue = [];
    this.cardIndex = 0;
    this.cardStart = 0;

    this.buildDom();
  }

  buildDom() {
    this.root = document.createElement("div");
    this.root.className = "chamber-silent-reel";
    this.root.style.cssText = `
      position: fixed;
      inset: 0;
      z-index: 10005;
      display: none;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1.35rem;
      padding: 1.5rem;
      box-sizing: border-box;
      background:
        radial-gradient(circle at 50% 45%, rgba(68, 22, 18, 0.35) 0%, rgba(5, 4, 4, 0.96) 74%),
        #050404;
      color: #f6ecd7;
    `;

    this.frame = document.createElement("div");
    this.frame.style.cssText = `
      width: min(820px, 92vw);
      min-height: 210px;
      padding: 2rem 2.25rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      background: linear-gradient(180deg, rgba(22, 17, 13, 0.96) 0%, rgba(10, 8, 6, 0.99) 100%);
      border: 1px solid rgba(229, 163, 61, 0.82);
      box-shadow:
        inset 0 0 0 4px rgba(8, 6, 5, 0.95),
        inset 0 0 0 5px rgba(184, 67, 57, 0.45),
        0 20px 55px rgba(0, 0, 0, 0.92);
    `;

    this.speakerEl = document.createElement("div");
    this.speakerEl.style.cssText = `
      font-family: "Special Elite", "Courier New", monospace;
      font-size: 0.8rem;
      letter-spacing: 0.3em;
      text-transform: uppercase;
      color: #e5a33d;
      margin-bottom: 0.75rem;
    `;

    this.lineEl = document.createElement("div");
    this.lineEl.style.cssText = `
      font-family: "Cinzel Decorative", Georgia, "Times New Roman", serif;
      font-size: clamp(1.05rem, 2.2vw, 1.5rem);
      line-height: 1.55;
      color: #f8efd9;
      white-space: pre-line;
    `;

    this.controlsRow = document.createElement("div");
    this.controlsRow.style.cssText = `
      display: flex;
      gap: 0.85rem;
      align-items: center;
      justify-content: center;
    `;

    this.nextBtn = document.createElement("button");
    this.nextBtn.type = "button";
    this.nextBtn.className = "hunt-btn";
    this.nextBtn.textContent = "Next Card";
    this.nextBtn.addEventListener("click", () => this.advanceCard());

    this.skipBtn = document.createElement("button");
    this.skipBtn.type = "button";
    this.skipBtn.className = "hunt-btn active";
    this.skipBtn.textContent = "Skip Reel";
    this.skipBtn.addEventListener("click", () => this.finish());

    this.frame.append(this.speakerEl, this.lineEl);
    this.controlsRow.append(this.nextBtn, this.skipBtn);
    this.root.append(this.frame, this.controlsRow);
    this.mountEl.appendChild(this.root);
  }

  runCards(cardList, onDone) {
    this.finish(false);
    this.queue = Array.isArray(cardList) && cardList.length > 0 ? cardList : this.cards;
    this.onDone = typeof onDone === "function" ? onDone : null;
    this.active = true;
    this.cardIndex = 0;
    this.root.style.display = "flex";
    this.showCard(0);

    cancelAnimationFrame(this.rafId);
    const tick = (now) => {
      if (!this.active) return;
      const current = this.queue[this.cardIndex];
      const holdMs = (current?.holdSec ?? 8.0) * 1000;
      const elapsed = now - this.cardStart;

      if (elapsed >= holdMs) {
        this.advanceCard();
        return;
      }

      const fadeIn = Math.min(1, elapsed / 450);
      const fadeOut =
        holdMs - elapsed < 400 ? Math.max(0, (holdMs - elapsed) / 400) : 1;
      this.frame.style.opacity = String(fadeIn * fadeOut);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  showCard(index) {
    const card = this.queue[index];
    if (!card) {
      this.finish();
      return;
    }
    this.cardIndex = index;
    this.cardStart = performance.now();
    this.speakerEl.textContent = card.speaker || "INTERTITLE";
    this.lineEl.textContent = card.line || "";
    this.frame.style.opacity = "1";
  }

  advanceCard() {
    if (!this.active) return;
    if (this.cardIndex + 1 < this.queue.length) {
      this.showCard(this.cardIndex + 1);
    } else {
      this.finish();
    }
  }

  play(onDone) {
    this.runCards(this.cards, onDone);
  }

  playFallenSubplot(event = {}, onDone) {
    const {
      attackerRole = "",
      attackerSide = "",
      targetRole = "",
      targetSide = "",
    } = event;

    const selected = [];

    if (
      (attackerSide === "black" && targetSide === "white" && targetRole === "king") ||
      (attackerSide === "white" && targetSide === "black" && attackerRole === "queen")
    ) {
      selected.push(SUBPLOT_REVELATIONS.black_queen_white_king);
    }

    if (
      (targetSide === "white" && targetRole === "queen") ||
      (targetSide === "white" && targetRole === "knight")
    ) {
      selected.push(SUBPLOT_REVELATIONS.white_queen_white_knight);
    }

    if (
      (targetSide === "black" && targetRole === "knight") ||
      (targetSide === "black" && targetRole === "king")
    ) {
      selected.push(SUBPLOT_REVELATIONS.black_king_knight);
      selected.push(SUBPLOT_REVELATIONS.mulan_knight_king);
    }

    if (selected.length === 0) {
      if (attackerSide && targetSide && attackerSide !== targetSide) {
        selected.push(SUBPLOT_REVELATIONS.fallen_cross_faction);
      } else if (targetSide === "white") {
        selected.push(SUBPLOT_REVELATIONS.fallen_white);
      } else {
        selected.push(SUBPLOT_REVELATIONS.fallen_black);
      }
    }

    this.runCards(selected, onDone);
  }

  finish(invokeCallback = true) {
    this.active = false;
    cancelAnimationFrame(this.rafId);
    this.root.style.display = "none";
    const cb = this.onDone;
    this.onDone = null;
    if (invokeCallback && typeof cb === "function") {
      cb();
    }
  }

  destroy() {
    this.finish(false);
    this.root.remove();
  }
}