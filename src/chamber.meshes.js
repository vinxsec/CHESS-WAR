export const BOARD_TILE_SIZE = 2.2;

export const SIDE_STYLE = {
  white: {
    armor: 0xd8cebc,
    accent: 0xb83b28,
    trim: 0xe5a33d,
    eyeGlow: 0xffe08a,
    fireGlow: 0xf59e35,
    metalness: 0.55,
    roughness: 0.35,
  },
  black: {
    armor: 0x262226,
    accent: 0x8c1d24,
    trim: 0xd43b3b,
    eyeGlow: 0xff4d4d,
    fireGlow: 0xe03838,
    metalness: 0.65,
    roughness: 0.32,
  },
};

const BACK_RANK_ROLES = [
  "vanguard",
  "knight",
  "mage",
  "queen",
  "king",
  "mage",
  "knight",
  "vanguard",
];

function createSideRoster(side) {
  const back = BACK_RANK_ROLES.map((role) => ({ role, side }));
  const front = Array.from({ length: 8 }, () => ({ role: "soldier", side }));
  return side === "black" ? [...back, ...front] : [...front, ...back];
}

export const ROSTER = [...createSideRoster("black"), ...createSideRoster("white")];

function createHeadGroup(THREE, cfg, armorMat, trimMat, role, h) {
  const headGroup = new THREE.Group();
  headGroup.position.set(0, h * 0.88, 0.04);

  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), armorMat);
  helm.castShadow = true;

  const visorGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.045, 0.06),
    new THREE.MeshBasicMaterial({ color: cfg.eyeGlow })
  );
  visorGlow.position.set(0, 0.02, 0.2);
  headGroup.add(helm, visorGlow);

  if (role === "queen") {
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.26, 7), trimMat);
    crown.position.set(0, 0.3, 0);
    headGroup.add(crown);
  } else if (role === "king") {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.21, 0.09, 12),
      trimMat
    );
    band.position.set(0, 0.22, 0);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.05), trimMat);
    crossV.position.set(0, 0.35, 0);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.05), trimMat);
    crossH.position.set(0, 0.37, 0);
    headGroup.add(band, crossV, crossH);
  }

  return { headGroup, visorGlow };
}

export function createWarriorMesh(THREE, role, side) {
  const cfg = SIDE_STYLE[side] || SIDE_STYLE.white;
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);

  const armorMat = new THREE.MeshStandardMaterial({
    color: cfg.armor,
    metalness: cfg.metalness,
    roughness: cfg.roughness,
  });
  const cloakMat = new THREE.MeshStandardMaterial({
    color: cfg.accent,
    metalness: 0.15,
    roughness: 0.75,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: cfg.trim,
    metalness: 0.8,
    roughness: 0.25,
  });

  const heightMap = {
    soldier: 1.55,
    vanguard: 1.85,
    mage: 1.9,
    queen: 1.95,
    king: 2.05,
  };
  const h = heightMap[role] || 1.75;

  const legGeo = new THREE.CylinderGeometry(0.11, 0.09, h * 0.42, 10);
  const leftLeg = new THREE.Mesh(legGeo, armorMat);
  leftLeg.position.set(-0.16, h * 0.21, 0);
  leftLeg.castShadow = true;

  const rightLeg = new THREE.Mesh(legGeo, armorMat);
  rightLeg.position.set(0.16, h * 0.21, 0);
  rightLeg.castShadow = true;

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.24, h * 0.34, 12),
    armorMat
  );
  torso.position.set(0, h * 0.58, 0);
  torso.castShadow = true;

  const cloak = new THREE.Mesh(
    new THREE.ConeGeometry(0.46, h * 0.62, 12, 1, true),
    cloakMat
  );
  cloak.position.set(0, h * 0.46, -0.14);
  cloak.rotation.x = 0.14;
  cloak.castShadow = true;

  const pauldronGeo = new THREE.SphereGeometry(0.18, 12, 10);
  const leftPauldron = new THREE.Mesh(pauldronGeo, armorMat);
  leftPauldron.position.set(-0.36, h * 0.72, 0);
  const rightPauldron = new THREE.Mesh(pauldronGeo, armorMat);
  rightPauldron.position.set(0.36, h * 0.72, 0);

  pivot.add(leftLeg, rightLeg, torso, cloak, leftPauldron, rightPauldron);

  if (role === "mage" || role === "vanguard") {
    const weapon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8),
      trimMat
    );
    weapon.position.set(0.42, -0.1, 0.14);
    weapon.rotation.x = 0.18;
    pivot.add(weapon);
  }

  const { headGroup, visorGlow } = createHeadGroup(
    THREE,
    cfg,
    armorMat,
    trimMat,
    role,
    h
  );
  pivot.add(headGroup);

  return {
    root,
    pivot,
    headGroup,
    leftLeg,
    rightLeg,
    visorGlow,
    fireLight: null,
    fireAura: null,
    maneGlow: null,
  };
}

export function createKnightOnWarhorseMesh(THREE, side) {
  const cfg = SIDE_STYLE[side] || SIDE_STYLE.white;
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);

  const armorMat = new THREE.MeshStandardMaterial({
    color: cfg.armor,
    metalness: cfg.metalness,
    roughness: cfg.roughness,
  });
  const capeMat = new THREE.MeshStandardMaterial({
    color: cfg.accent,
    metalness: 0.15,
    roughness: 0.7,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: cfg.trim,
    metalness: 0.85,
    roughness: 0.22,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 1.35), armorMat);
  body.position.set(0, 0.82, 0);
  body.castShadow = true;

  const neckGroup = new THREE.Group();
  neckGroup.position.set(0, 1.05, 0.52);

  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.45), armorMat);
  neck.position.set(0, 0.24, 0.12);
  neck.rotation.x = 0.45;
  neck.castShadow = true;

  const horseHead = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.64), armorMat);
  horseHead.position.set(0, 0.56, 0.38);
  horseHead.rotation.x = 0.65;
  horseHead.castShadow = true;

  const maneMat = new THREE.MeshStandardMaterial({
    color: cfg.fireGlow,
    emissive: cfg.fireGlow,
    emissiveIntensity: 0.4,
    roughness: 0.4,
  });
  const maneGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.62, 0.16),
    maneMat
  );
  maneGlow.position.set(0, 0.28, -0.02);
  maneGlow.rotation.x = 0.42;
  neckGroup.add(neck, horseHead, maneGlow);

  const legGeo = new THREE.CylinderGeometry(0.11, 0.085, 0.62, 10);
  const fl = new THREE.Mesh(legGeo, armorMat);
  fl.position.set(-0.22, 0.31, 0.46);
  const fr = new THREE.Mesh(legGeo, armorMat);
  fr.position.set(0.22, 0.31, 0.46);
  const hl = new THREE.Mesh(legGeo, armorMat);
  hl.position.set(-0.22, 0.31, -0.46);
  const hr = new THREE.Mesh(legGeo, armorMat);
  hr.position.set(0.22, 0.31, -0.46);

  const riderTorso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.22, 0.66, 12),
    armorMat
  );
  riderTorso.position.set(0, 1.42, -0.04);
  riderTorso.castShadow = true;

  const cape = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 0.92, 10, 1, true),
    capeMat
  );
  cape.position.set(0, 1.24, -0.26);
  cape.rotation.x = 0.22;

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.9, 0.02);
  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), armorMat);
  const visorGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.045, 0.06),
    new THREE.MeshBasicMaterial({ color: cfg.eyeGlow })
  );
  visorGlow.position.set(0, 0.02, 0.19);
  headGroup.add(helm, visorGlow);

  const lance = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8),
    trimMat
  );
  lance.position.set(0.36, 1.55, 0.28);
  lance.rotation.x = 0.35;

  const auraMat = new THREE.MeshBasicMaterial({
    color: cfg.fireGlow,
    transparent: true,
    opacity: 0.0,
    wireframe: true,
  });
  const fireAura = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 12), auraMat);
  fireAura.position.set(0, 1.15, 0.12);

  const fireLight = new THREE.PointLight(cfg.fireGlow, 0, 5.5);
  fireLight.position.set(0, 1.4, 0.4);

  pivot.add(
    body,
    neckGroup,
    fl,
    fr,
    hl,
    hr,
    riderTorso,
    cape,
    headGroup,
    lance,
    fireAura,
    fireLight
  );

  return {
    root,
    pivot,
    headGroup,
    leftLeg: fl,
    rightLeg: hr,
    visorGlow,
    fireLight,
    fireAura,
    maneGlow,
  };
}

export function buildChessboardGroup(THREE) {
  const boardGroup = new THREE.Group();
  const tileSize = BOARD_TILE_SIZE;
  const span = tileSize * 8;

  const lightMat = new THREE.MeshStandardMaterial({
    color: 0xd6c7ad,
    roughness: 0.5,
    metalness: 0.12,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x221d1f,
    roughness: 0.6,
    metalness: 0.2,
  });
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x151211,
    roughness: 0.72,
    metalness: 0.25,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xb88635,
    roughness: 0.35,
    metalness: 0.75,
  });

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(span + 1.8, 0.45, span + 1.8),
    plinthMat
  );
  plinth.position.set(0, -0.26, 0);
  plinth.receiveShadow = true;
  boardGroup.add(plinth);

  const borderThickness = 0.28;
  const borderHeight = 0.18;
  const edgeSpan = span + borderThickness * 2;
  const edgeOffset = span / 2 + borderThickness / 2;

  const edges = [
    [edgeSpan, borderHeight, borderThickness, 0, 0.02, -edgeOffset],
    [edgeSpan, borderHeight, borderThickness, 0, 0.02, edgeOffset],
    [borderThickness, borderHeight, span, -edgeOffset, 0.02, 0],
    [borderThickness, borderHeight, span, edgeOffset, 0.02, 0],
  ];

  edges.forEach(([w, h, d, x, y, z]) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), trimMat);
    rail.position.set(x, y, z);
    boardGroup.add(rail);
  });

  const tileGeo = new THREE.BoxGeometry(tileSize - 0.04, 0.14, tileSize - 0.04);

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const square = new THREE.Mesh(
        tileGeo,
        (r + c) % 2 === 1 ? lightMat : darkMat
      );
      square.position.set((c - 3.5) * tileSize, 0, (r - 3.5) * tileSize);
      square.receiveShadow = true;
      boardGroup.add(square);
    }
  }

  return boardGroup;
}

export function buildChamberPillarsGroup(THREE) {
  const pillarsGroup = new THREE.Group();
  const pillarMat = new THREE.MeshStandardMaterial({
    color: 0x1d1816,
    roughness: 0.82,
    metalness: 0.12,
  });
  const capMat = new THREE.MeshStandardMaterial({
    color: 0x8f6626,
    roughness: 0.42,
    metalness: 0.68,
  });

  const shaftGeo = new THREE.CylinderGeometry(0.75, 0.9, 14, 12);
  const capGeo = new THREE.BoxGeometry(2.1, 0.55, 2.1);

  [-15.5, 15.5].forEach((x) => {
    [-14, -4, 6, 16].forEach((z) => {
      const pillar = new THREE.Group();
      const shaft = new THREE.Mesh(shaftGeo, pillarMat);
      shaft.position.y = 7;
      shaft.castShadow = true;
      shaft.receiveShadow = true;

      const base = new THREE.Mesh(capGeo, capMat);
      base.position.y = 0.28;
      const capital = new THREE.Mesh(capGeo, capMat);
      capital.position.y = 13.8;

      pillar.add(shaft, base, capital);
      pillar.position.set(x, 0, z);
      pillarsGroup.add(pillar);
    });
  });

  return pillarsGroup;
}