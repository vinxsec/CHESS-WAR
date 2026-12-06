const SAVE_SLOTS_KEY = "wizarding_chess_save_slots_v1";
const SLOT_COUNT = 3;

const SIDES = {
  white: {
    armorLit: "#e8decb",
    armorMid: "#a89c88",
    armorDark: "#4e473c",
    clothLit: "#c94935",
    clothDark: "#5e1910",
    trim: "#e5a33d",
    eyeGlow: "#ffe08a",
    fireGlow: "#f59e35",
    outline: "#16120e",
  },
  black: {
    armorLit: "#574f55",
    armorMid: "#262125",
    armorDark: "#110e10",
    clothLit: "#8f1f26",
    clothDark: "#38080c",
    trim: "#d43b3b",
    eyeGlow: "#ff5454",
    fireGlow: "#e03838",
    outline: "#070506",
  },
};

const ROSTER = [
  { role: "vanguard", side: "black" },
  { role: "knight", side: "black" },
  { role: "mage", side: "black" },
  { role: "queen", side: "black" },
  { role: "king", side: "black" },
  { role: "soldier", side: "black" },
  { role: "soldier", side: "white" },
  { role: "king", side: "white" },
  { role: "queen", side: "white" },
  { role: "mage", side: "white" },
  { role: "knight", side: "white" },
  { role: "vanguard", side: "white" },
];

function drawLimbSegment(ctx, fill, outline, x, y, angle, length, width) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = fill;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-width / 2, 0, width, length, width * 0.45);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawWarhorseAndKnight(
  ctx,
  pal,
  x,
  y,
  scale,
  dir,
  marchPhase,
  audienceBow,
  resolveIntensity,
  now
) {
  const pulse = 0.65 + 0.35 * Math.sin(now * 0.007);
  const fire = resolveIntensity * pulse;

  // Precision lockstep cadence
  const hindSwing = Math.sin(marchPhase) * 0.22;
  const foreSwing = Math.sin(marchPhase + Math.PI) * 0.22;
  const stepLift = Math.abs(Math.sin(marchPhase)) * 2.5;

  // Bowing toward the screen/audience: compress vertically & step slightly toward front of stage
  const bowSquashY = 1 - audienceBow * 0.24;
  const bowForwardY = audienceBow * 8;

  ctx.save();
  ctx.translate(x, y - stepLift + bowForwardY);
  ctx.scale(scale * dir, scale * bowSquashY);

  ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
  ctx.beginPath();
  ctx.ellipse(2, 5 + stepLift, 52, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (fire > 0.02) {
    ctx.save();
    const glow = ctx.createRadialGradient(16, -54, 8, 16, -54, 78);
    glow.addColorStop(0, pal.fireGlow);
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.globalAlpha = 0.25 * fire;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(16, -54, 78, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.rotate(-fire * 0.05);

  const capeGrad = ctx.createLinearGradient(-44, -95, -6, -35);
  capeGrad.addColorStop(0, pal.clothLit);
  capeGrad.addColorStop(1, pal.clothDark);
  ctx.fillStyle = capeGrad;
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, -86);
  ctx.quadraticCurveTo(-38, -76 - fire * 6, -48, -38);
  ctx.lineTo(-18, -40);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  drawLimbSegment(ctx, pal.armorDark, pal.outline, -24, -30, hindSwing, 30, 8);
  drawLimbSegment(ctx, pal.armorDark, pal.outline, 18, -30, foreSwing, 30, 8);

  const horseGrad = ctx.createLinearGradient(-34, -76, 46, -24);
  horseGrad.addColorStop(0, pal.armorLit);
  horseGrad.addColorStop(0.5, pal.armorMid);
  horseGrad.addColorStop(1, pal.armorDark);

  ctx.fillStyle = horseGrad;
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-30, -30);
  ctx.quadraticCurveTo(-32, -52, -12, -54);
  ctx.lineTo(14, -52);
  ctx.quadraticCurveTo(26, -78, 44, -82 - fire * 5);
  ctx.lineTo(54, -70 - fire * 3);
  ctx.lineTo(46, -60);
  ctx.lineTo(31, -61);
  ctx.lineTo(26, -30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.strokeStyle = fire > 0.05 ? pal.fireGlow : pal.trim;
  ctx.lineWidth = 2.5 + fire * 1.6;
  if (fire > 0.05) {
    ctx.shadowColor = pal.fireGlow;
    ctx.shadowBlur = 12 * fire;
  }
  ctx.beginPath();
  ctx.moveTo(16, -54);
  ctx.quadraticCurveTo(28, -75, 43, -82 - fire * 5);
  ctx.stroke();
  ctx.restore();

  drawLimbSegment(ctx, pal.armorMid, pal.outline, -20, -30, -hindSwing, 30, 8.5);
  drawLimbSegment(ctx, pal.armorLit, pal.outline, 14, -30, -foreSwing, 30, 8.5);

  const knightGrad = ctx.createLinearGradient(-12, -98, 16, -50);
  knightGrad.addColorStop(0, pal.armorLit);
  knightGrad.addColorStop(1, pal.armorMid);

  ctx.fillStyle = knightGrad;
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-10, -52);
  ctx.lineTo(-14, -82);
  ctx.lineTo(14, -82);
  ctx.lineTo(10, -52);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(1, -92, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.fillStyle = pal.eyeGlow;
  ctx.shadowColor = pal.eyeGlow;
  ctx.shadowBlur = 7 + 11 * fire;
  ctx.globalAlpha = 0.5 + 0.5 * fire;
  ctx.beginPath();
  ctx.ellipse(5.5, -92, 4.5, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = pal.trim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(10, -66);
  ctx.lineTo(44, -98 - fire * 4);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function drawHumanWarrior(
  ctx,
  role,
  pal,
  x,
  y,
  scale,
  dir,
  marchPhase,
  audienceBow,
  resolveIntensity,
  now
) {
  // Precision lockstep leg cadence
  const legA = Math.sin(marchPhase) * 0.28;
  const legB = Math.sin(marchPhase + Math.PI) * 0.28;
  const stepLift = Math.abs(Math.sin(marchPhase)) * 2.5;
  const pulse = 0.7 + 0.3 * Math.sin(now * 0.006);

  // Audience bow: turn/broaden toward front & incline vertically toward the viewer
  const bowSquashY = 1 - audienceBow * 0.26;
  const bowForwardY = audienceBow * 8;
  const bowBroadenX = 1 + audienceBow * 0.14;

  const heightByRole = {
    soldier: 78,
    vanguard: 92,
    mage: 94,
    queen: 98,
    king: 104,
  };
  const totalH = heightByRole[role] || 86;

  ctx.save();
  ctx.translate(x, y - stepLift + bowForwardY);
  ctx.scale(scale * dir * bowBroadenX, scale * bowSquashY);

  ctx.fillStyle = "rgba(0, 0, 0, 0.68)";
  ctx.beginPath();
  ctx.ellipse(0, 4 + stepLift, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const cloakGrad = ctx.createLinearGradient(-22, -totalH * 0.78, 12, -12);
  cloakGrad.addColorStop(0, pal.clothLit);
  cloakGrad.addColorStop(1, pal.clothDark);
  ctx.fillStyle = cloakGrad;
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, -totalH * 0.74);
  ctx.quadraticCurveTo(-28, -totalH * 0.45, -24, -12);
  ctx.lineTo(10, -12);
  ctx.quadraticCurveTo(12, -totalH * 0.45, 6, -totalH * 0.74);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  drawLimbSegment(ctx, pal.armorDark, pal.outline, -6, -36, legB, 34, 8);
  drawLimbSegment(ctx, pal.armorMid, pal.outline, 6, -36, legA, 34, 8.5);

  const torsoGrad = ctx.createLinearGradient(-18, -totalH * 0.42, 18, 0);
  torsoGrad.addColorStop(0, pal.armorLit);
  torsoGrad.addColorStop(0.55, pal.armorMid);
  torsoGrad.addColorStop(1, pal.armorDark);

  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-11, -38);
  ctx.lineTo(-17, -72);
  ctx.lineTo(17, -72);
  ctx.lineTo(11, -38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.ellipse(-16, -69, 7.5, 5.5, -0.2, 0, Math.PI * 2);
  ctx.ellipse(16, -69, 7.5, 5.5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = pal.trim;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  if (role === "mage") {
    ctx.moveTo(15, -52);
    ctx.lineTo(18, -92);
    ctx.stroke();
    ctx.fillStyle = pal.eyeGlow;
    ctx.beginPath();
    ctx.arc(18, -95, 4 * pulse, 0, Math.PI * 2);
    ctx.fill();
  } else if (role === "vanguard" || role === "soldier") {
    ctx.moveTo(15, -56);
    ctx.lineTo(26, -88);
    ctx.stroke();
  }

  // Head dips forward toward the screen during the bow
  const headDropY = audienceBow * 7;
  ctx.save();
  ctx.translate(0, -81 + headDropY);

  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = pal.eyeGlow;
  ctx.globalAlpha = 0.35 + 0.45 * resolveIntensity;
  ctx.fillRect(3, -1.5, 4.5, 2);
  ctx.globalAlpha = 1;

  if (role === "queen") {
    ctx.fillStyle = pal.trim;
    ctx.beginPath();
    ctx.moveTo(-8, -8);
    ctx.lineTo(-10, -18);
    ctx.lineTo(-3, -12);
    ctx.lineTo(0, -21);
    ctx.lineTo(3, -12);
    ctx.lineTo(10, -18);
    ctx.lineTo(8, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (role === "king") {
    ctx.fillStyle = pal.trim;
    ctx.fillRect(-9, -15, 18, 5);
    ctx.strokeRect(-9, -15, 18, 5);
    ctx.fillRect(-1.8, -22, 3.6, 7);
    ctx.fillRect(-5, -19.5, 10, 2.5);
  }

  ctx.restore();
  ctx.restore();
}

function drawPerspectiveFloorBoard(ctx, cx, floorY, width, depth, reveal) {
  if (reveal <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = Math.min(1, reveal);

  const cols = 8;
  const rows = 8;
  const topW = width * 0.54;
  const botW = width * 0.84;
  const topY = floorY - depth * (0.35 + reveal * 0.65);
  const botY = floorY + 14;

  for (let r = 0; r < rows; r++) {
    const t0 = r / rows;
    const t1 = (r + 1) / rows;
    const y0 = topY + (botY - topY) * t0;
    const y1 = topY + (botY - topY) * t1;
    const w0 = topW + (botW - topW) * t0;
    const w1 = topW + (botW - topW) * t1;

    for (let c = 0; c < cols; c++) {
      const s0 = c / cols;
      const s1 = (c + 1) / cols;

      const x00 = cx - w0 / 2 + w0 * s0;
      const x10 = cx - w0 / 2 + w0 * s1;
      const x11 = cx - w1 / 2 + w1 * s1;
      const x01 = cx - w1 / 2 + w1 * s0;

      const isLight = (r + c) % 2 === 1;
      ctx.fillStyle = isLight
        ? "rgba(182, 168, 144, 0.22)"
        : "rgba(28, 24, 22, 0.45)";
      ctx.beginPath();
      ctx.moveTo(x00, y0);
      ctx.lineTo(x10, y0);
      ctx.lineTo(x11, y1);
      ctx.lineTo(x01, y1);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(229, 163, 61, 0.16)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawVelvetCurtains(ctx, width, height, openProgress) {
  const eased =
    openProgress < 0.5
      ? 2 * openProgress * openProgress
      : 1 - Math.pow(-2 * openProgress + 2, 2) / 2;

  const halfW = width * 0.52;
  const pull = halfW * eased;
  const folds = 9;

  for (const side of [-1, 1]) {
    const baseX = side === -1 ? -pull : width + pull;
    ctx.save();

    const grad = ctx.createLinearGradient(
      side === -1 ? baseX : baseX - halfW,
      0,
      side === -1 ? baseX + halfW : baseX,
      0
    );
    grad.addColorStop(0, "#240609");
    grad.addColorStop(0.5, "#691019");
    grad.addColorStop(1, "#38080d");

    ctx.fillStyle = grad;
    ctx.beginPath();
    if (side === -1) {
      ctx.moveTo(0, 0);
      ctx.lineTo(baseX + halfW, 0);
      for (let i = 0; i <= folds; i++) {
        const y = (height / folds) * i;
        ctx.lineTo(baseX + halfW + (i % 2 === 0 ? -12 : 6), y);
      }
      ctx.lineTo(0, height);
    } else {
      ctx.moveTo(width, 0);
      ctx.lineTo(baseX - halfW, 0);
      for (let i = 0; i <= folds; i++) {
        const y = (height / folds) * i;
        ctx.lineTo(baseX - halfW + (i % 2 === 0 ? 12 : -6), y);
      }
      ctx.lineTo(width, height);
    }
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(229, 163, 61, 0.58)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }
}

export class ChamberStage {
  constructor(mountEl = document.body) {
    this.mountEl = mountEl;
    this.rafId = null;
    this.closeTimerId = null;
    this.selectedSlot = 1;
    this.onComplete = null;
    this.buildDom();
    this.bindKeyEvents();
  }

  bindKeyEvents() {
    this.handleKeyDown = (event) => {
      if (event.key !== "Enter") return;
      if (this.overlay.style.display === "none") return;

      const tag = event.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (this.phase === "title") {
        event.preventDefault();
        this.raiseCurtainAndMobilize();
      }
    };

    if (typeof window !== "undefined") {
      window.addEventListener("keydown", this.handleKeyDown);
    }
  }

  readSlots(overrideSlots) {
    if (overrideSlots && typeof overrideSlots === "object") {
      return overrideSlots;
    }
    try {
      const raw = localStorage.getItem(SAVE_SLOTS_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return typeof parsed === "object" && parsed !== null ? parsed : {};
    } catch {
      return {};
    }
  }

  saveSlotData(slotNum, commanderName) {
    const slots = this.readSlots();
    slots[slotNum] = {
      slot: slotNum,
      commanderName,
      savedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(SAVE_SLOTS_KEY, JSON.stringify(slots));
    } catch {
      // Ignore storage quota errors
    }
  }

  refreshSlotButtons(overrideSlots) {
    const slots = this.readSlots(overrideSlots);
    this.slotButtons.forEach((btn, idx) => {
      const slotNum = idx + 1;
      const info = slots[slotNum];
      btn.classList.toggle("active", this.selectedSlot === slotNum);
      btn.textContent = info?.commanderName
        ? `Slot ${slotNum}: ${info.commanderName}`
        : `Slot ${slotNum}: Empty`;
    });
  }

  buildDom() {
    this.overlay = document.createElement("div");
    this.overlay.className = "chamber-stage-overlay";
    this.overlay.setAttribute("aria-hidden", "true");
    this.overlay.style.cssText = `
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      z-index: 9999;
      display: none;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: #060505;
      color: #efe6d5;
      font-family: inherit;
      padding: 1rem;
      box-sizing: border-box;
    `;

    this.titleScreen = document.createElement("div");
    this.titleScreen.style.cssText = `
      display: none;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 1.15rem;
      z-index: 4;
      user-select: none;
    `;

    this.gothicTitle = document.createElement("h1");
    this.gothicTitle.textContent = "CHESS WAR";
    this.gothicTitle.style.cssText = `
      margin: 0;
      font-family: "UnifrakturMaguntia", "Old English Text MT", "Blackletter", Georgia, serif;
      font-size: clamp(3.4rem, 11vw, 7.2rem);
      letter-spacing: 0.14em;
      line-height: 1;
      color: #f4e6c8;
      text-shadow:
        0 0 18px rgba(229, 163, 61, 0.55),
        0 0 42px rgba(185, 36, 36, 0.45),
        0 6px 0 #180c09;
    `;

    this.pressEnterHint = document.createElement("div");
    this.pressEnterHint.textContent = "Press Enter";
    this.pressEnterHint.style.cssText = `
      font-size: 0.9rem;
      letter-spacing: 0.28em;
      text-transform: uppercase;
      color: #e5a33d;
      margin-top: 0.35rem;
    `;

    this.titleScreen.append(this.gothicTitle, this.pressEnterHint);

    this.banner = document.createElement("div");
    this.banner.style.cssText = `
      display: none;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      font-size: 0.85rem;
      color: #e5a33d;
      margin-bottom: 0.55rem;
      z-index: 2;
    `;

    this.canvas = document.createElement("canvas");
    this.canvas.style.cssText = `
      display: none;
      width: min(1120px, 96vw);
      height: min(490px, 58vh);
      z-index: 2;
    `;
    this.ctx = this.canvas.getContext("2d");

    this.controls = document.createElement("div");
    this.controls.style.cssText = `
      margin-top: 1.1rem;
      display: flex;
      gap: 0.75rem;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      z-index: 2;
    `;

    this.skipBtn = document.createElement("button");
    this.skipBtn.type = "button";
    this.skipBtn.className = "hunt-btn";
    this.skipBtn.textContent = "Skip";
    this.skipBtn.style.display = "none";
    this.skipBtn.addEventListener("click", () => this.showSavePrompt());

    this.savePanel = document.createElement("div");
    this.savePanel.style.cssText = `
      display: none;
      flex-direction: column;
      gap: 0.75rem;
      align-items: center;
      background: #120f0d;
      border: 1px solid rgba(229, 163, 61, 0.55);
      padding: 0.95rem 1.25rem;
    `;

    const slotRow = document.createElement("div");
    slotRow.style.cssText = `
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
      justify-content: center;
    `;

    this.slotButtons = [];
    for (let i = 1; i <= SLOT_COUNT; i++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hunt-btn";
      btn.addEventListener("click", () => {
        this.selectedSlot = i;
        const info = this.readSlots()[i];
        if (info?.commanderName) {
          this.nameInput.value = info.commanderName;
        }
        this.refreshSlotButtons();
      });
      this.slotButtons.push(btn);
      slotRow.appendChild(btn);
    }

    this.nameForm = document.createElement("form");
    this.nameForm.style.cssText = `
      display: flex;
      gap: 0.65rem;
      align-items: center;
      flex-wrap: wrap;
      justify-content: center;
    `;

    this.nameInput = document.createElement("input");
    this.nameInput.type = "text";
    this.nameInput.maxLength = 32;
    this.nameInput.placeholder = "Enter commander name...";
    this.nameInput.required = true;
    this.nameInput.style.cssText = `
      background: #0b0908;
      color: #f5ede0;
      border: 1px solid rgba(229, 163, 61, 0.75);
      padding: 0.5rem 0.75rem;
      font-family: inherit;
      font-size: 0.9rem;
    `;

    this.continueBtn = document.createElement("button");
    this.continueBtn.type = "submit";
    this.continueBtn.className = "hunt-btn active";
    this.continueBtn.textContent = "Save & Start";

    this.nameForm.append(this.nameInput, this.continueBtn);
    this.nameForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const commanderName = this.nameInput.value.trim() || "Commander";
      this.saveSlotData(this.selectedSlot, commanderName);
      this.announceBattle({ commanderName, slot: this.selectedSlot });
    });

    this.savePanel.append(slotRow, this.nameForm);
    this.controls.append(this.skipBtn, this.savePanel);
    this.overlay.append(this.titleScreen, this.banner, this.canvas, this.controls);
    this.mountEl.appendChild(this.overlay);
  }

  resizeCanvas() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { width: rect.width, height: rect.height };
  }

  open(onComplete, options = {}) {
    clearTimeout(this.closeTimerId);
    this.onComplete = onComplete;
    this.phase = "blackout";
    this.seqStart = performance.now();

    if (options.initialSlot) {
      this.selectedSlot = options.initialSlot;
    }
    if (typeof options.initialName === "string") {
      this.nameInput.value = options.initialName;
    }
    this.refreshSlotButtons(options.slots);

    this.overlay.style.background = "#040303";
    this.overlay.style.display = "flex";
    this.overlay.setAttribute("aria-hidden", "false");
    this.titleScreen.style.display = "none";
    this.banner.style.display = "none";
    this.canvas.style.display = "none";
    this.skipBtn.style.display = "none";
    this.savePanel.style.display = "none";

    cancelAnimationFrame(this.rafId);
    const tick = (now) => {
      this.updateSequence(now);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  revealGothicTitle() {
    this.phase = "title";
    this.titleStart = performance.now();
    this.overlay.style.background =
      "radial-gradient(circle at 50% 42%, #24120c 0%, #060505 72%)";
    this.titleScreen.style.display = "flex";
  }

  raiseCurtainAndMobilize() {
    this.phase = "stage";
    this.stageStart = performance.now();
    this.titleScreen.style.display = "none";
    this.overlay.style.background = "#090807";
    this.banner.style.display = "block";
    this.banner.textContent = "The Velvet Curtain Opens";
    this.canvas.style.display = "block";
    this.skipBtn.style.display = "inline-block";
  }

  showSavePrompt() {
    this.phase = "ready";
    this.banner.textContent = "Choose Slot, Name Commander & Save";
    this.skipBtn.style.display = "none";
    this.refreshSlotButtons();
    this.savePanel.style.display = "flex";
    this.nameInput.focus();
  }

  announceBattle(payload) {
    this.phase = "announced";
    this.savePanel.style.display = "none";
    this.banner.textContent = `Battle Announced — Commander ${payload.commanderName} (Slot ${payload.slot})`;
    clearTimeout(this.closeTimerId);
    this.closeTimerId = setTimeout(() => {
      this.close(payload);
    }, 1100);
  }

  updateSequence(now) {
    if (this.phase === "blackout") {
      if ((now - this.seqStart) / 1000 >= 0.75) {
        this.revealGothicTitle();
      }
      return;
    }

    if (this.phase === "title") {
      const t = (now - this.titleStart) / 1000;
      const flash = Math.min(1, t / 0.45);
      const pulse = 0.78 + 0.22 * Math.sin(now * 0.006);
      this.gothicTitle.style.opacity = String(flash);
      this.gothicTitle.style.transform = `scale(${0.95 + flash * 0.05})`;
      this.pressEnterHint.style.opacity = String(flash * pulse);
      return;
    }

    this.renderStageFrame(now);
  }

  renderStageFrame(now) {
    const { width, height } = this.resizeCanvas();
    const ctx = this.ctx;

    ctx.fillStyle = "#0b0908";
    ctx.fillRect(0, 0, width, height);

    const floorY = height * 0.78;
    const elapsed = (now - this.stageStart) / 1000;

    // 1. Velvet curtain pulls open
    const curtainOpen = Math.min(1, elapsed / 2.4);

    // 2. Perspective board reveals as ranks march from stage bow into preset battle positions
    const boardReveal =
      this.phase === "stage"
        ? Math.min(1, Math.max(0, (elapsed - 9.2) / 3.8))
        : 1;

    drawPerspectiveFloorBoard(
      ctx,
      width * 0.5,
      floorY,
      width * 0.86,
      height * 0.26,
      boardReveal
    );

    const count = ROSTER.length;
    const margin = 64;
    const span = Math.max(160, width - margin * 2);
    const step = span / Math.max(1, count - 1);
    const scale = Math.max(0.68, Math.min(1.12, width / 980));

    // Synchronized precision military march cadence (shared clock across all ranks)
    const allArrivedAt = 6.8;
    const bowEndAt = 9.2;
    const totalDur = 13.4;
    const lockstepCadence = now * 0.0055;

    if (this.phase === "stage" && elapsed >= totalDur) {
      this.showSavePrompt();
    }

    if (this.phase === "stage") {
      if (elapsed < 2.4) {
        this.banner.textContent = "The Velvet Curtain Opens";
      } else if (elapsed < allArrivedAt) {
        this.banner.textContent = "Marching in Formation Onto the Stage";
      } else if (elapsed < bowEndAt) {
        this.banner.textContent = "Bowing Before the Audience";
      } else {
        this.banner.textContent = "Marching to Default Battle Positions";
      }
    }

    ROSTER.forEach((unit, idx) => {
      const stageX = margin + idx * step;
      const startX = unit.side === "white" ? -95 : width + 95;
      const presetOffsetX = ((idx % 6) - 2.5) * 14;
      const presetY = floorY - 26 + (idx % 2) * 14;

      let x = stageX;
      let y = floorY;
      let audienceBow = 0;
      let marchPhase = 0;
      let resolveIntensity = 0;

      if (this.phase === "stage") {
        const entryStart = 2.0 + idx * 0.14;
        const entryEnd = 4.6 + idx * 0.16;

        if (elapsed < entryStart) {
          x = startX;
        } else if (elapsed < entryEnd) {
          const p = Math.max(0, (elapsed - entryStart) / (entryEnd - entryStart));
          x = startX + (stageX - startX) * p;
          marchPhase = lockstepCadence;
        } else if (elapsed < allArrivedAt) {
          // Hold at exact precision mark until all ranks have arrived
          x = stageX;
        } else if (elapsed < bowEndAt) {
          // Bow toward the screen/audience once all have arrived
          const p = (elapsed - allArrivedAt) / (bowEndAt - allArrivedAt);
          audienceBow = Math.sin(Math.min(1, p * 1.15) * Math.PI);
          x = stageX;
          resolveIntensity = p * 0.35;
        } else {
          // Precision march to default preset battle positions
          const p = Math.min(1, (elapsed - bowEndAt) / (totalDur - bowEndAt));
          x = stageX + presetOffsetX * p;
          y = floorY + (presetY - floorY) * p;
          marchPhase = lockstepCadence;
          resolveIntensity = 0.35 + p * 0.65;
        }
      } else {
        x = stageX + presetOffsetX;
        y = presetY;
        resolveIntensity = this.phase === "announced" ? 1 : 0.85;
      }

      const pal = SIDES[unit.side] || SIDES.white;
      const dir = unit.side === "white" ? 1 : -1;

      if (unit.role === "knight") {
        drawWarhorseAndKnight(
          ctx,
          pal,
          x,
          y,
          scale,
          dir,
          marchPhase,
          audienceBow,
          resolveIntensity,
          now
        );
      } else {
        drawHumanWarrior(
          ctx,
          unit.role,
          pal,
          x,
          y,
          scale,
          dir,
          marchPhase,
          audienceBow,
          resolveIntensity,
          now
        );
      }
    });

    if (curtainOpen < 1) {
      drawVelvetCurtains(ctx, width, height, curtainOpen);
    }
  }

  close(payload) {
    clearTimeout(this.closeTimerId);
    cancelAnimationFrame(this.rafId);
    this.overlay.style.display = "none";
    this.overlay.setAttribute("aria-hidden", "true");
    if (typeof this.onComplete === "function") {
      this.onComplete(payload);
    }
  }

  destroy() {
    clearTimeout(this.closeTimerId);
    cancelAnimationFrame(this.rafId);
    if (typeof window !== "undefined" && this.handleKeyDown) {
      window.removeEventListener("keydown", this.handleKeyDown);
    }
    this.overlay.remove();
  }
}