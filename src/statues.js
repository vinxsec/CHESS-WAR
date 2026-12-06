const STATUE_PATHS = {
  pawn: `
    <path d="M22 86 H78 L73 76 H27 Z" />
    <path d="M32 76 L37 52 H63 L68 76 Z" />
    <path d="M30 48 H70 V53 H30 Z" />
    <circle cx="50" cy="34" r="12" />
    <path d="M40 31 L50 24 L60 31" fill="none" stroke-width="3" />
  `,
  rook: `
    <path d="M20 86 H80 L74 75 H26 Z" />
    <path d="M30 75 L34 36 H66 L70 75 Z" />
    <path d="M25 36 V20 H35 V27 H45 V20 H55 V27 H65 V20 H75 V36 Z" />
    <rect x="46" y="46" width="8" height="16" class="slit" />
  `,
  knight: `
    <path d="M20 86 H80 L74 75 H26 Z" />
    <path d="M30 75 C30 56 33 44 42 35 L35 22 L49 25 C58 21 69 27 71 39 C72 47 64 52 57 54 C62 60 67 67 69 75 Z" />
    <circle cx="57" cy="34" r="2.5" class="slit" />
  `,
  bishop: `
    <path d="M20 86 H80 L74 75 H26 Z" />
    <path d="M32 75 L38 48 H62 L68 75 Z" />
    <path d="M36 45 C36 30 44 21 50 17 C56 21 64 30 64 45 Z" />
    <circle cx="50" cy="13" r="4" />
    <path d="M45 31 L55 37" stroke-width="3" class="slit-stroke" />
  `,
  queen: `
    <path d="M18 86 H82 L75 75 H25 Z" />
    <path d="M29 75 L35 42 H65 L71 75 Z" />
    <path d="M27 42 L23 23 L38 33 L50 18 L62 33 L77 23 L73 42 Z" />
    <circle cx="50" cy="13" r="3.5" />
  `,
  king: `
    <path d="M18 86 H82 L75 75 H25 Z" />
    <path d="M28 75 L34 40 H66 L72 75 Z" />
    <path d="M28 40 L32 25 H68 L72 40 Z" />
    <path d="M47 7 H53 V25 H47 Z" />
    <path d="M41 13 H59 V19 H41 Z" />
    <path d="M48 46 H52 V68 H48 Z" class="slit" />
    <path d="M42 52 H58 V55 H42 Z" class="slit" />
  `,
};

export function createStatueElement(side, type) {
  const wrapper = document.createElement("div");
  wrapper.className = `statue statue-${side}`;
  wrapper.innerHTML = `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      ${STATUE_PATHS[type]}
    </svg>
  `;
  return wrapper;
}