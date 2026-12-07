import {
  ROSTER,
  BOARD_TILE_SIZE,
  createWarriorMesh,
  createKnightOnWarhorseMesh,
  buildChessboardGroup,
  buildChamberPillarsGroup,
  setUnitEyeGlow,
} from "./chamber.meshes.js";
import { ChamberSilentReel } from "./silent.reel.js";

const SAVE_SLOTS_KEY = "wizarding_chess_save_slots_v1";
const SLOT_COUNT = 3;

function smoothstep(t) {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

function setBoardVisibility(boardGroup, amount) {
  if (!boardGroup) return;
  const clamped = Math.max(0, Math.min(1, amount));
  if (clamped <= 0.01) {
    boardGroup.visible = false;
    return;
  }

  boardGroup.visible = true;
  const fading = clamped < 0.995;

  boardGroup.traverse((child) => {
    if (!child.isMesh || !child.material) return;
    const materials = Array.isArray(child.material)
      ? child.material
      : [child.material];

    materials.forEach((mat) => {
      if (mat.userData.baseOpacity === undefined) {
        mat.userData.baseOpacity = mat.opacity ?? 1;
      }
      if (fading) {
        if (!mat.transparent) {
          mat.transparent = true;
          mat.needsUpdate = true;
        }
        mat.opacity = mat.userData.baseOpacity * clamped;
      } else {
        mat.opacity = mat.userData.baseOpacity;
        if (mat.transparent) {
          mat.transparent = false;
          mat.needsUpdate = true;
        }
      }
    });
  });
}

export class ChamberStage {
  constructor(mountEl = document.body) {
    this.mountEl = mountEl;
    this.rafId = null;
    this.closeTimerId = null;
    this.selectedSlot = 1;
    this.onComplete = null;
    this.reelPlayedThisOpen = false;
    this.reelPlaying = false;
    this.pausedStageElapsed = 0;
    this.sceneReady = false;
    this.units = [];
    this.renderer = {
      domElement: null,
      setPixelRatio() {},
      setSize() {},
      render() {},
      dispose() {},
    };

    this.buildDom();
    this.silentReel = new ChamberSilentReel(this.overlay);
    this.bindEvents();
  }

  async initThreeScene() {
    if (this.sceneReady) return;
    if (typeof window === "undefined" || typeof document === "undefined") {
      return;
    }

    try {
      const [THREE, { GLTFLoader }] = await Promise.all([
        import("three"),
        import("three/examples/jsm/loaders/GLTFLoader.js"),
      ]);

      this.THREE = THREE;
      this.loader = new GLTFLoader();

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x090706);
      this.scene.fog = new THREE.FogExp2(0x090706, 0.016);

      this.camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 180);
      this.camera.position.set(0, 6.5, 25.0);
      this.camera.lookAt(0, 1.6, 2.0);

      try {
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.shadowMap.enabled = true;
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.stageViewport.appendChild(this.renderer.domElement);
      } catch {
        this.renderer = {
          domElement: null,
          setPixelRatio() {},
          setSize() {},
          render() {},
          dispose() {},
        };
      }

      const ambient = new THREE.AmbientLight(0x5c4b3b, 1.35);
      this.scene.add(ambient);

      const keySpot = new THREE.SpotLight(
        0xffdfa8,
        85,
        95,
        Math.PI * 0.42,
        0.55,
        1.1
      );
      keySpot.position.set(0, 20.0, 12.0);
      keySpot.castShadow = true;
      this.scene.add(keySpot);

      const boardCenterZ = -22.0;
      const boardLight = new THREE.PointLight(0xe5a33d, 38, 52);
      boardLight.position.set(0, 9.5, boardCenterZ);
      this.scene.add(boardLight);

      const rimLight = new THREE.DirectionalLight(0xb84339, 2.0);
      rimLight.position.set(-14, 10, -24);
      this.scene.add(rimLight);

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(110, 110),
        new THREE.MeshStandardMaterial({
          color: 0x171311,
          roughness: 0.8,
          metalness: 0.15,
        })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      this.scene.add(floor);

      this.pillarsGroup = buildChamberPillarsGroup(THREE);
      this.scene.add(this.pillarsGroup);

      this.boardGroup = buildChessboardGroup(THREE);
      this.boardGroup.position.set(0, 0.04, boardCenterZ);
      this.boardGroup.visible = false;
      this.scene.add(this.boardGroup);

      const curtainMat = new THREE.MeshStandardMaterial({
        color: 0x660f18,
        roughness: 0.85,
        metalness: 0.05,
      });
      const curtainGeo = new THREE.BoxGeometry(20, 16, 0.5);
      this.leftCurtain = new THREE.Mesh(curtainGeo, curtainMat);
      this.leftCurtain.position.set(-9.8, 7.5, 13.0);
      this.rightCurtain = new THREE.Mesh(curtainGeo, curtainMat);
      this.rightCurtain.position.set(9.8, 7.5, 13.0);
      this.scene.add(this.leftCurtain, this.rightCurtain);

      const fileCoords = [-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].map(
        (f) => f * BOARD_TILE_SIZE
      );
      let whiteIdx = 0;
      let blackIdx = 0;

      this.units = ROSTER.map((entry, idx) => {
        const rig =
          entry.role === "knight"
            ? createKnightOnWarhorseMesh(THREE, entry.side)
            : createWarriorMesh(THREE, entry.role, entry.side);

        setUnitEyeGlow(rig, 0);

        const isWhite = entry.side === "white";
        const rankSlot = isWhite ? whiteIdx++ : blackIdx++;
        const fileIdx = rankSlot % 8;
        const rowInSide = Math.floor(rankSlot / 8);

        const pairIndex = Math.floor(rankSlot / 2);
        const pairSign = rankSlot % 2 === 0 ? 1 : -1;
        const hugsWithComrade =
          entry.role !== "knight" && (pairIndex === 0 || pairIndex === 2);

        const bowX = (fileIdx - 3.5) * 3.1;
        const bowZ = isWhite ? 12.0 - rowInSide * 2.2 : 9.0 - rowInSide * 2.2;

        const hallMarchX = (fileIdx - 3.5) * 3.35;
        const hallMarchZ = isWhite
          ? -3.5 - rowInSide * 2.4
          : -6.5 - rowInSide * 2.4;

        const sideCenterX = isWhite ? -6.2 : 6.2;
        const huddleOffset = ((rankSlot % 4) - 1.5) * 1.9;
        const huddleDepth = (Math.floor(rankSlot / 4) - 1.5) * 1.75;
        const huddleX = sideCenterX + huddleOffset;
        const huddleZ = (isWhite ? -11.5 : -16.5) + huddleDepth;

        const isRoyalOrBack = rowInSide === 0;
        const presetX = fileCoords[fileIdx];
        const boardRankOffset = isWhite
          ? isRoyalOrBack
            ? 3.5
            : 2.5
          : isRoyalOrBack
            ? -3.5
            : -2.5;
        const presetZ = boardCenterZ + boardRankOffset * BOARD_TILE_SIZE;

        rig.root.position.set(bowX, 0, bowZ);
        rig.root.rotation.y = 0;
        this.scene.add(rig.root);

        return {
          ...entry,
          idx,
          rankSlot,
          hugsWithComrade,
          pairSign,
          rig,
          bowX,
          bowZ,
          hallMarchX,
          hallMarchZ,
          huddleX,
          huddleZ,
          presetX,
          presetZ,
        };
      });

      this.sceneReady = true;
      this.syncRendererSize();
    } catch {
      this.sceneReady = false;
    }
  }

  loadCustomGlb(url, onLoaded) {
    if (!url) return;
    const runLoad = () => {
      if (!this.loader) return;
      this.loader.load(
        url,
        (gltf) => {
          if (typeof onLoaded === "function") {
            onLoaded(gltf.scene);
          }
        },
        undefined,
        () => {}
      );
    };

    if (this.sceneReady) {
      runLoad();
    } else {
      this.initThreeScene().then(runLoad);
    }
  }

  bindEvents() {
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

    this.handleResize = () => {
      this.syncRendererSize();
    };

    if (typeof window !== "undefined") {
      window.addEventListener("keydown", this.handleKeyDown);
      window.addEventListener("resize", this.handleResize);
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

    this.stageViewport = document.createElement("div");
    this.stageViewport.style.cssText = `
      display: none;
      width: min(1140px, 96vw);
      height: min(500px, 58vh);
      position: relative;
      z-index: 2;
      border: 1px solid rgba(229, 163, 61, 0.22);
      background: #090706;
    `;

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
    this.overlay.append(
      this.titleScreen,
      this.banner,
      this.stageViewport,
      this.controls
    );
    this.mountEl.appendChild(this.overlay);
  }

  syncRendererSize() {
    if (
      !this.camera ||
      !this.renderer ||
      typeof this.renderer.setSize !== "function"
    ) {
      return;
    }
    const rect = this.stageViewport.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  open(onComplete, options = {}) {
    clearTimeout(this.closeTimerId);
    this.onComplete = onComplete;
    this.reelPlayedThisOpen = false;
    this.reelPlaying = false;
    this.pausedStageElapsed = 0;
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
    this.stageViewport.style.display = "none";
    this.skipBtn.style.display = "none";
    this.savePanel.style.display = "none";

    this.initThreeScene();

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
    this.overlay.style.background = "#070605";
    this.banner.style.display = "none";
    this.stageViewport.style.display = "block";
    this.skipBtn.style.display = "inline-block";

    if (!this.sceneReady) {
      this.initThreeScene().then(() => this.syncRendererSize());
    } else {
      this.syncRendererSize();
    }
  }

  showSavePrompt() {
    this.phase = "ready";
    this.banner.style.display = "block";
    this.banner.textContent = "Choose Slot, Name Commander & Save";
    this.skipBtn.style.display = "none";
    this.refreshSlotButtons();
    this.savePanel.style.display = "flex";
    this.nameInput.focus();
  }

  announceBattle(payload) {
    this.phase = "announced";
    this.savePanel.style.display = "none";
    this.banner.style.display = "block";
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
    // 0.0s  -> 1.8s  : Velvet curtain opens
    // 1.4s  -> 4.6s  : Bow to audience right after curtain opens
    // 4.6s  -> reel  : Silent-movie intertitle cards play before the march advances
    // 4.6s  -> 18.5s : Long march into battle across the hall
    // 13.5s -> 21.5s : Chessboard becomes visible down the hall as they approach
    // 21.5s -> 24.0s : Gather into side groups
    // 24.0s -> 27.0s : Tactical nods & farewell embraces
    // 27.0s -> 33.5s : March onto the chessboard into default battle formation
    const curtainDuration = 1.8;
    const bowStartAt = 1.4;
    const bowEndAt = 4.6;
    const hallMarchEndAt = 18.5;
    const boardAppearStart = 13.5;
    const boardAppearEnd = 21.5;
    const huddleEndAt = 24.0;
    const nodEndAt = 27.0;
    const marchEndAt = 33.5;
    const totalDur = 34.5;

    let elapsed = (now - this.stageStart) / 1000;

    if (
      this.phase === "stage" &&
      !this.reelPlayedThisOpen &&
      !this.reelPlaying &&
      elapsed >= bowEndAt &&
      this.silentReel &&
      typeof this.silentReel.play === "function"
    ) {
      this.reelPlayedThisOpen = true;
      this.reelPlaying = true;
      this.pausedStageElapsed = bowEndAt;
      elapsed = bowEndAt;

      this.silentReel.play(() => {
        this.reelPlaying = false;
        this.stageStart = performance.now() - this.pausedStageElapsed * 1000;
        this.syncRendererSize();
      });
    } else if (this.reelPlaying) {
      elapsed = this.pausedStageElapsed;
    }

    if (this.phase === "stage" && !this.reelPlaying && elapsed >= totalDur) {
      this.showSavePrompt();
    }

    if (!this.sceneReady || !this.scene || !this.camera) {
      return;
    }

    const curtainOpen =
      this.phase === "stage" ? Math.min(1, elapsed / curtainDuration) : 1;
    const curtainShift = smoothstep(curtainOpen) * 16.5;
    if (this.leftCurtain && this.rightCurtain) {
      this.leftCurtain.position.x = -9.8 - curtainShift;
      this.rightCurtain.position.x = 9.8 + curtainShift;
      this.leftCurtain.visible = curtainOpen < 0.99;
      this.rightCurtain.visible = curtainOpen < 0.99;
    }

    const boardReveal =
      this.phase === "stage"
        ? smoothstep(
            (elapsed - boardAppearStart) / (boardAppearEnd - boardAppearStart)
          )
        : 1;
    setBoardVisibility(this.boardGroup, boardReveal);

    const hallTravel =
      this.phase === "stage"
        ? smoothstep((elapsed - bowEndAt) / (marchEndAt - bowEndAt))
        : 1;

    const camY = 6.5 - hallTravel * 0.4;
    const camZ = 25.0 - hallTravel * 21.0;
    const lookY = 1.6 - hallTravel * 0.6;
    const lookZ = 2.0 - hallTravel * 22.0;

    this.camera.position.set(0, camY, camZ);
    this.camera.lookAt(0, lookY, lookZ);

    const marchingNow =
      this.phase === "stage" &&
      !this.reelPlaying &&
      elapsed >= bowEndAt &&
      (elapsed < hallMarchEndAt ||
        (elapsed >= hallMarchEndAt && elapsed < huddleEndAt) ||
        (elapsed >= nodEndAt && elapsed < marchEndAt));
    const lockstepCadence = now * 0.0046;

    this.units.forEach((unit) => {
      const { rig, idx, rankSlot, side, hugsWithComrade, pairSign } = unit;
      const isWhite = side === "white";
      const inwardSign = rankSlot % 8 < 4 ? 1 : -1;

      let x = unit.presetX;
      let z = unit.presetZ;
      let facingY = isWhite ? -0.08 : Math.PI + 0.08;
      let bowForward = 0;
      let nodAngle = 0;
      let hugLeanZ = 0;
      let hugForward = 0;
      let marching = false;

      if (this.phase === "stage") {
        if (elapsed < bowEndAt) {
          const bowProgress =
            elapsed < bowStartAt
              ? 0
              : (elapsed - bowStartAt) / (bowEndAt - bowStartAt);
          const bowCurve = Math.sin(
            smoothstep(Math.min(1, bowProgress)) * Math.PI
          );
          bowForward = bowCurve * 0.62;
          x = unit.bowX;
          z = unit.bowZ + bowCurve * 0.45;
          facingY = 0;
          nodAngle = bowCurve * 0.28;
        } else if (elapsed < hallMarchEndAt) {
          const p = smoothstep(
            (elapsed - bowEndAt) / (hallMarchEndAt - bowEndAt)
          );
          x = unit.bowX + (unit.hallMarchX - unit.bowX) * p;
          z = unit.bowZ + (unit.hallMarchZ - unit.bowZ) * p;
          facingY = isWhite ? -0.15 : Math.PI + 0.15;
          marching = marchingNow && p < 0.99;
        } else if (elapsed < huddleEndAt) {
          const p = smoothstep(
            (elapsed - hallMarchEndAt) / (huddleEndAt - hallMarchEndAt)
          );
          x = unit.hallMarchX + (unit.huddleX - unit.hallMarchX) * p;
          z = unit.hallMarchZ + (unit.huddleZ - unit.hallMarchZ) * p;
          facingY = inwardSign * 0.55;
          marching = marchingNow && p < 0.99;
        } else if (elapsed < nodEndAt) {
          const p = (elapsed - huddleEndAt) / (nodEndAt - huddleEndAt);
          const nodWave = Math.sin(Math.min(1, p * 1.5) * Math.PI);
          const hugWave = hugsWithComrade
            ? Math.sin(smoothstep(Math.min(1, p * 1.15)) * Math.PI)
            : 0;

          x = unit.huddleX + (hugsWithComrade ? pairSign * 0.28 * hugWave : 0);
          z = unit.huddleZ + (hugsWithComrade ? 0.14 * hugWave : 0);
          facingY = hugsWithComrade
            ? pairSign * 0.65 * hugWave
            : inwardSign * 0.65;
          nodAngle = nodWave * 0.34;
          hugLeanZ = hugsWithComrade ? -pairSign * 0.22 * hugWave : 0;
          hugForward = hugWave * 0.22;
        } else {
          const p = smoothstep(
            (elapsed - nodEndAt) / (marchEndAt - nodEndAt)
          );
          x = unit.huddleX + (unit.presetX - unit.huddleX) * p;
          z = unit.huddleZ + (unit.presetZ - unit.huddleZ) * p;
          facingY = isWhite ? -0.08 : Math.PI + 0.08;
          marching = marchingNow && p < 0.99;
        }
      }

      rig.root.position.x = x;
      rig.root.position.z = z;
      rig.root.rotation.y = facingY;

      rig.pivot.rotation.x = bowForward + hugForward;
      rig.pivot.rotation.z = hugLeanZ;
      rig.pivot.position.y = marching
        ? Math.abs(Math.sin(lockstepCadence + idx)) * 0.055
        : 0;

      if (rig.headGroup) {
        rig.headGroup.rotation.x = nodAngle;
      }

      if (rig.leftLeg && rig.rightLeg) {
        const swing = marching ? Math.sin(lockstepCadence + idx) * 0.32 : 0;
        rig.leftLeg.rotation.x = swing;
        rig.rightLeg.rotation.x = -swing;
      }

      setUnitEyeGlow(rig, 0);
    });

    if (this.renderer && typeof this.renderer.render === "function") {
      this.renderer.render(this.scene, this.camera);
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
    if (this.silentReel && typeof this.silentReel.destroy === "function") {
      this.silentReel.destroy();
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("keydown", this.handleKeyDown);
      window.removeEventListener("resize", this.handleResize);
    }
    if (this.renderer && typeof this.renderer.dispose === "function") {
      this.renderer.dispose();
    }
    this.overlay.remove();
  }
}