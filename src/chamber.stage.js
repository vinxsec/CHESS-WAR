const STORAGE_KEY = "wizarding_chess_commander_v1";

const PALETTES = {
  white: {
    fill: "#d8d1c2",
    shadow: "#7c7568",
    highlight: "#f6f2e8",
    stroke: "#231e18",
    accent: "#e29b38",
  },
  black: {
    fill: "#2a2628",
    shadow: "#141113",
    highlight: "#574d52",
    stroke: "#0b090a",
    accent: "#d13b3b",
  },
};

const ROSTER = [
  { type: "rook", side: "black" },
  { type: "knight", side: "black" },
  { type: "bishop", side: "black" },
  { type: "queen", side: "black" },
  { type: "king", side: "black" },
  { type: "pawn", side: "black" },
  { type: "pawn", side: "white" },
  { type: "king", side: "white" },
  { type: "queen", side: "white" },
  { type: "bishop", side: "white" },
  { type: "knight", side: "white" },
  { type: "rook", side: "white" },
];

function drawFigure(ctx, type, side, x, y, scale, phase, lean = 0) {
  const pal = PALETTES[side] || PALETTES.white;
  const bob = type === "knight" ? -Math.abs(Math.sin(phase)) * 18 : -Math.abs(Math.sin(phase)) * 7;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(lean);
  ctx.scale(scale, scale);

  // Ground shadow
  ctx.save();
  ctx.translate(0, -bob * 0.75);
  ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
  ctx.beginPath();
  ctx.ellipse(0, 0, 44, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = pal.fill;
  ctx.strokeStyle = pal.stroke;
  ctx.lineWidth = 3.5;
  ctx.lineJoin = "round";

  // Plinth base
  ctx.beginPath();
  ctx.moveTo(-36, 0);
  ctx.lineTo(-30, -16);
  ctx.lineTo(30, -16);
  ctx.lineTo(36, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (type === "pawn") {
    ctx.beginPath();
    ctx.moveTo(-20, -16);
    ctx.quadraticCurveTo(-14, -46, -10, -58);
    ctx.lineTo(10, -58);
    ctx.quadraticCurveTo(14, -46, 20, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -74, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === "rook") {
    ctx.beginPath();
    ctx.moveTo(-24, -16);
    ctx.lineTo(-20, -84);
    ctx.lineTo(20, -84);
    ctx.lineTo(24, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Battlements
    ctx.beginPath();
    ctx.rect(-26, -104, 14, 20);
    ctx.rect(-7, -104, 14, 20);
    ctx.rect(12, -104, 14, 20);
    ctx.fill();
    ctx.stroke();
  } else if (type === "bishop") {
    ctx.beginPath();
    ctx.moveTo(-22, -16);
    ctx.quadraticCurveTo(-24, -62, 0, -96);
    ctx.quadraticCurveTo(24, -62, 22, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -106, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === "knight") {
    // Flowing crest/plume
    const wave = Math.sin(phase * 1.4) * 5;
    ctx.save();
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.moveTo(8, -108);
    ctx.quadraticCurveTo(36, -124 + wave, 44, -84 + wave);
    ctx.quadraticCurveTo(24, -92, 12, -96);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Armored neck & sculpted horse-helm head
    ctx.beginPath();
    ctx.moveTo(-24, -16);
    ctx.lineTo(-28, -64);
    ctx.lineTo(-4, -112);
    ctx.lineTo(22, -102);
    ctx.lineTo(34, -82);
    ctx.lineTo(14, -74);
    ctx.lineTo(22, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Visor slit & accent trim
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(12, -88);
    ctx.lineTo(28, -84);
    ctx.stroke();
  } else if (type === "queen") {
    ctx.beginPath();
    ctx.moveTo(-26, -16);
    ctx.lineTo(-16, -92);
    ctx.lineTo(16, -92);
    ctx.lineTo(26, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tall spiked crown
    ctx.beginPath();
    ctx.moveTo(-20, -92);
    ctx.lineTo(-26, -124);
    ctx.lineTo(-10, -104);
    ctx.lineTo(0, -134);
    ctx.lineTo(10, -104);
    ctx.lineTo(26, -124);
    ctx.lineTo(20, -92);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (type === "king") {
    ctx.beginPath();
    ctx.moveTo(-28, -16);
    ctx.lineTo(-18, -96);
    ctx.lineTo(18, -96);
    ctx.lineTo(28, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crown & cross finial
    ctx.beginPath();
    ctx.moveTo(-22, -96);
    ctx.lineTo(-24, -116);
    ctx.lineTo(24, -116);
    ctx.lineTo(22, -96);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -116);
    ctx.lineTo(0, -142);
    ctx.moveTo(-10, -132);
    ctx.lineTo(10, -132);
    ctx.stroke();
  }

  // Torchlight rim highlight on the left edge
  ctx.strokeStyle = pal.highlight;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.65;
  ctx.beginPath();
  ctx.moveTo(-28, -18);
  ctx.lineTo(-16, -90);
  ctx.stroke();

  ctx.restore();
}

export class ChamberStage {
  constructor(mountEl = document.body) {
    this.mountEl = mountEl;
    this.rafId = null;
    this.particles = [];
    this.onComplete = null;
    this.buildDom();
  }

  buildDom() {
    this.overlay = document.createElement("div");
    this.overlay.className = "chamber-stage-overlay";
    this.overlay.setAttribute("aria-hidden", "true");
    this.overlay.style.cssText = `
      position: fixed;
      inset: 0;
      z-index: 50;
      display: none;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle at 50% 35%, rgba(68, 46, 22, 0.55), rgba(10, 9, 8, 0.96) 72%);
      color: #efe6d5;
      font-family: inherit;
    `;

    this.canvas = document.createElement("canvas");
    this.canvas.style.cssText = `
      width: min(960px, 94vw);
      height: min(440px, 56vh);
      display: block;
    `;
    this.ctx = this.canvas.getContext("2d");

    this.controls = document.createElement("div");
    this.controls.style.cssText = `
      margin-top: 1.25rem;
      display: flex;
      gap: 0.75rem;
      align-items: center;
      flex-wrap: wrap;
      justify-content: center;
    `;

    this.startBtn = document.createElement("button");
    this.startBtn.type = "button";
    this.startBtn.className = "hunt-btn";
    this.startBtn.textContent = "Start Battle";
    this.startBtn.addEventListener("click", () => this.beginMarch());

    this.skipBtn = document.createElement("button");
    this.skipBtn.type = "button";
    this.skipBtn.className = "hunt-btn";
    this.skipBtn.textContent = "Skip";
    this.skipBtn.style.display = "none";
    this.skipBtn.addEventListener("click", () => this.showCommanderPrompt());

    this.nameForm = document.createElement("form");
    this.nameForm.style.cssText = `
      display: none;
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
      background: #1b1612;
      color: #f4ead8;
      border: 1px solid rgba(226, 155, 56, 0.65);
      padding: 0.5rem 0.75rem;
      font-family: inherit;
      font-size: 0.9rem;
    `;

    const saved = this.loadCommander();
    if (saved?.name) {
      this.nameInput.value = saved.name;
    }

    this.continueBtn = document.createElement("button");
    this.continueBtn.type = "submit";
    this.continueBtn.className = "hunt-btn active";
    this.continueBtn.textContent = "Continue";

    this.nameForm.append(this.nameInput, this.continueBtn);
    this.nameForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const commanderName = this.nameInput.value.trim() || "Commander";
      this.saveCommander(commanderName);
      this.close(commanderName);
    });

    this.controls.append(this.startBtn, this.skipBtn, this.nameForm);
    this.overlay.append(this.canvas, this.controls);
    this.mountEl.appendChild(this.overlay);
  }

  saveCommander(name) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ name, savedAt: Date.now() }));
    } catch {
      // Ignore storage quota or privacy mode errors
    }
  }

  loadCommander() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  resizeCanvas() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { width: rect.width, height: rect.height };
  }

  spawnDust(x, y, color = "rgba(216, 200, 172, 0.55)") {
    for (let i = 0; i < 4; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 24,
        y: y - 4,
        vx: (Math.random() - 0.5) * 45,
        vy: -12 - Math.random() * 28,
        radius: 2 + Math.random() * 4,
        alpha: 0.75,
        color,
      });
    }
  }

  updateAndDrawParticles(ctx, dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.alpha -= dt * 1.15;
      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  open(onComplete) {
    this.onComplete = onComplete;
    this.phase = "idle";
    this.particles = [];
    this.overlay.style.display = "flex";
    this.overlay.setAttribute("aria-hidden", "false");
    this.startBtn.style.display = "inline-block";
    this.skipBtn.style.display = "none";
    this.nameForm.style.display = "none";

    cancelAnimationFrame(this.rafId);
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      this.renderFrame(now, dt);
      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  beginMarch() {
    this.phase = "marching";
    this.marchStart = performance.now();
    this.startBtn.style.display = "none";
    this.skipBtn.style.display = "inline-block";
  }

  showCommanderPrompt() {
    this.phase = "ready";
    this.skipBtn.style.display = "none";
    this.nameForm.style.display = "flex";
    this.nameInput.focus();
  }

  renderFrame(now, dt) {
    const { width, height } = this.resizeCanvas();
    const ctx = this.ctx;
    ctx.clearRect(0, 0, width, height);

    const floorY = height * 0.78;
    ctx.strokeStyle = "rgba(226, 155, 56, 0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, floorY);
    ctx.lineTo(width - 24, floorY);
    ctx.stroke();

    const count = ROSTER.length;
    const margin = 56;
    const span = Math.max(120, width - margin * 2);
    const step = span / Math.max(1, count - 1);
    const scale = Math.max(0.7, Math.min(1.25, width / 880));

    const elapsed = this.phase === "marching" ? (now - this.marchStart) / 1000 : 99;
    const duration = 2.6;

    if (this.phase === "marching" && elapsed >= duration) {
      this.showCommanderPrompt();
    }

    ROSTER.forEach((unit, idx) => {
      const targetX = margin + idx * step;
      const delay = idx * 0.08;
      const rawT = this.phase === "idle" ? 0 : Math.min(1, Math.max(0, (elapsed - delay) / 1.4));
      const eased = 1 - Math.pow(1 - rawT, 3);

      const startX = unit.side === "white" ? -70 : width + 70;
      const x = startX + (targetX - startX) * eased;
      const speed = unit.type === "knight" ? 15 : 9;
      const phase = rawT > 0 && rawT < 1 ? now * 0.001 * speed + idx : 0;
      const lean = rawT > 0 && rawT < 1 ? (unit.side === "white" ? 0.08 : -0.08) : 0;

      if (rawT > 0 && rawT < 1 && Math.random() < 0.35) {
        this.spawnDust(x, floorY);
      }

      drawFigure(ctx, unit.type, unit.side, x, floorY, scale, phase, lean);
    });

    this.updateAndDrawParticles(ctx, dt);
  }

  close(commanderName) {
    cancelAnimationFrame(this.rafId);
    this.overlay.style.display = "none";
    this.overlay.setAttribute("aria-hidden", "true");
    if (typeof this.onComplete === "function") {
      this.onComplete(commanderName);
    }
  }

  destroy() {
    cancelAnimationFrame(this.rafId);
    this.overlay.remove();
  }
}