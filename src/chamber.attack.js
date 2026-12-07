import {
  BOARD_TILE_SIZE,
  createWarriorMesh,
  createKnightOnWarhorseMesh,
  buildChessboardGroup,
  setUnitEyeGlow,
} from "./chamber.meshes.js";

function smoothstep(t) {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

function normalizeRole(role) {
  const r = String(role || "soldier").toLowerCase();
  if (r === "pawn") return "soldier";
  if (r === "rook") return "vanguard";
  if (r === "bishop") return "mage";
  return r;
}

/**
 * Re-opens the chamber overlay when a chess move performs an attack,
 * animating the attacker's strike with a faint eye glow behind the visor
 * and target impact before returning control to the board.
 */
export class ChamberAttackSequence {
  constructor(mountEl = document.body) {
    this.mountEl = mountEl;
    this.rafId = null;
    this.sceneReady = false;
    this.active = false;
    this.onDone = null;
    this.renderer = {
      domElement: null,
      setPixelRatio() {},
      setSize() {},
      render() {},
      dispose() {},
    };

    this.buildDom();
  }

  buildDom() {
    this.overlay = document.createElement("div");
    this.overlay.className = "chamber-attack-overlay";
    this.overlay.setAttribute("aria-hidden", "true");
    this.overlay.style.cssText = `
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      z-index: 9998;
      display: none;
      align-items: center;
      justify-content: center;
      background:
        radial-gradient(circle at 50% 45%, rgba(68, 22, 18, 0.28) 0%, rgba(6, 5, 5, 0.96) 75%),
        #060505;
      padding: 0;
      box-sizing: border-box;
    `;

    this.viewport = document.createElement("div");
    this.viewport.style.cssText = `
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #090706;
    `;

    this.overlay.appendChild(this.viewport);
    this.mountEl.appendChild(this.overlay);
  }

  async initScene() {
    if (this.sceneReady) return;
    if (typeof window === "undefined" || typeof document === "undefined") {
      return;
    }

    const [THREE] = await Promise.all([import("three")]);
    this.THREE = THREE;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x090706);
    this.scene.fog = new THREE.FogExp2(0x090706, 0.018);

    this.camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.1, 120);
    this.camera.position.set(0, 4.8, 12.5);
    this.camera.lookAt(0, 1.4, 0);

    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true });
      this.renderer.shadowMap.enabled = true;
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.viewport.appendChild(this.renderer.domElement);
    } catch {
      this.renderer = {
        domElement: null,
        setPixelRatio() {},
        setSize() {},
        render() {},
        dispose() {},
      };
    }

    const ambient = new THREE.AmbientLight(0x5c4b3b, 1.25);
    const keyLight = new THREE.SpotLight(0xffdfa8, 65, 60, Math.PI * 0.35, 0.5, 1.1);
    keyLight.position.set(4, 13, 8);
    keyLight.castShadow = true;

    const rimLight = new THREE.DirectionalLight(0xb84339, 1.8);
    rimLight.position.set(-8, 7, -6);

    this.scene.add(ambient, keyLight, rimLight);

    this.boardGroup = buildChessboardGroup(THREE);
    this.boardGroup.position.set(0, 0, 0);
    this.scene.add(this.boardGroup);

    this.sceneReady = true;
    this.syncSize();
  }

  syncSize() {
    if (!this.camera || !this.renderer || typeof this.renderer.setSize !== "function") {
      return;
    }
    const rect = this.viewport.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width || window.innerWidth || 1));
    const h = Math.max(1, Math.floor(rect.height || window.innerHeight || 1));
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  makeRig(role, side) {
    if (!this.THREE) return null;
    const normalized = normalizeRole(role);
    return normalized === "knight"
      ? createKnightOnWarhorseMesh(this.THREE, side)
      : createWarriorMesh(this.THREE, normalized, side);
  }

  /**
   * Plays an attack sequence when a piece captures or strikes another piece.
   * @param {Object} attackSpec
   * @param {string} attackSpec.attackerRole - "soldier" | "vanguard" | "knight" | "mage" | "queen" | "king"
   * @param {"white"|"black"} attackSpec.attackerSide
   * @param {string} attackSpec.targetRole
   * @param {"white"|"black"} attackSpec.targetSide
   * @param {Function} [onComplete]
   */
  async playAttack(attackSpec = {}, onComplete) {
    if (this.active) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    this.onDone = onComplete;
    this.active = true;
    this.overlay.style.display = "flex";
    this.overlay.setAttribute("aria-hidden", "false");

    if (!this.sceneReady) {
      await this.initScene();
    } else {
      this.syncSize();
    }

    if (!this.THREE || !this.scene) {
      this.finish();
      return;
    }

    const attackerRig = this.makeRig(
      attackSpec.attackerRole || "soldier",
      attackSpec.attackerSide || "white"
    );
    const targetRig = this.makeRig(
      attackSpec.targetRole || "soldier",
      attackSpec.targetSide || "black"
    );

    if (!attackerRig || !targetRig) {
      this.finish();
      return;
    }

    const startZ = BOARD_TILE_SIZE * 1.15;
    const targetZ = -BOARD_TILE_SIZE * 1.15;

    attackerRig.root.position.set(0, 0, startZ);
    attackerRig.root.rotation.y = Math.PI;
    targetRig.root.position.set(0, 0, targetZ);
    targetRig.root.rotation.y = 0;

    setUnitEyeGlow(attackerRig, 0);
    setUnitEyeGlow(targetRig, 0);

    this.scene.add(attackerRig.root, targetRig.root);

    const startTime = performance.now();
    const durationMs = 2400;

    const step = (now) => {
      if (!this.active) return;

      try {
        const t = Math.min(1, (now - startTime) / durationMs);

        const advanceP = smoothstep(t / 0.55);
        const strikeP = t > 0.55 ? Math.sin(smoothstep((t - 0.55) / 0.35) * Math.PI) : 0;
        const eyeGlow =
          t < 0.15
            ? smoothstep(t / 0.15) * 0.75
            : t < 0.8
              ? 0.75
              : (1 - smoothstep((t - 0.8) / 0.2)) * 0.75;

        attackerRig.root.position.z =
          startZ + (targetZ + 1.6 - startZ) * advanceP + strikeP * 0.45;
        if (attackerRig.pivot) {
          attackerRig.pivot.rotation.x = strikeP * 0.38;
        }

        if (attackerRig.leftLeg && attackerRig.rightLeg) {
          const stride = t < 0.55 ? Math.sin(now * 0.012) * 0.35 : 0;
          attackerRig.leftLeg.rotation.x = stride;
          attackerRig.rightLeg.rotation.x = -stride;
        }

        if (targetRig.pivot) {
          targetRig.pivot.rotation.x = -strikeP * 0.52;
          targetRig.pivot.position.z = -strikeP * 0.35;
        }

        setUnitEyeGlow(attackerRig, eyeGlow);
        setUnitEyeGlow(targetRig, 0);

        if (this.renderer && typeof this.renderer.render === "function") {
          this.renderer.render(this.scene, this.camera);
        }

        if (t < 1) {
          this.rafId = requestAnimationFrame(step);
        } else {
          this.scene.remove(attackerRig.root, targetRig.root);
          this.finish();
        }
      } catch {
        this.scene.remove(attackerRig.root, targetRig.root);
        this.finish();
      }
    };

    cancelAnimationFrame(this.rafId);
    this.rafId = requestAnimationFrame(step);
  }

  finish() {
    this.active = false;
    this.overlay.style.display = "none";
    this.overlay.setAttribute("aria-hidden", "true");
    if (typeof this.onDone === "function") {
      const done = this.onDone;
      this.onDone = null;
      done();
    }
  }

  destroy() {
    this.active = false;
    cancelAnimationFrame(this.rafId);
    if (this.renderer && typeof this.renderer.dispose === "function") {
      this.renderer.dispose();
    }
    this.overlay.remove();
  }
}