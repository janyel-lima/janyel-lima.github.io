// ============================================================================
// MAPEAMENTO EXATO DOS 15 ASSETS DO JOGO — DESAFIO AO RECRUTADOR
// ============================================================================

import type {
  BossExpression,
  CombatAnimTrack,
  Direction,
  NpcId,
  ProtagonistId,
} from '../types';

export interface SpriteSheetMeta {
  src: string;
  cols: number;
  rows: number;
}

export interface WalkFrameSpec {
  src: string;
  cols: number;
  rows: number;
  col: number;
  row: number;
  flipX: boolean;
  /** Recorte exato em pixels (evita margens vazias de folhas widescreen 1536x1024) */
  cropRect?: { sx: number; sy: number; sw: number; sh: number };
}

export interface ProtagonistAssetConfig {
  id: ProtagonistId;
  label: string;
  shortTitle: string;
  outfitNote: string;
  accentHex: string;
  faceIndex: 0 | 1 | 2 | 3;
  faceCoord: { row: number; col: number };
  walkSheet: SpriteSheetMeta & {
    orientation: 'rows' | 'cols';
    /** Mapeamento exato de linha (se 'rows') ou coluna (se 'cols') por direção */
    directionIndex: Record<Direction, number>;
    /** protag-f-a espelha horizontalmente a coluna da esquerda (C1) ao andar para a direita */
    flipXOnDirection?: Partial<Record<Direction, boolean>>;
    /** Limites [min, max] em pixels de cada coluna e linha para recorte exato sem margens vazias */
    colBounds: readonly (readonly [number, number])[];
    rowBounds: readonly (readonly [number, number])[];
  };
  combatSheet: SpriteSheetMeta & {
    vfxTheme: string;
  };
}

export interface CombatTrackFrames {
  row: number;
  startCol: number;
  endCol: number;
  fps: number;
  loop: boolean;
}

export interface CombatCropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  refRowH: number;
}

export interface CombatSheetBounds {
  rowBounds: readonly (readonly [number, number])[];
  rowXSplits: readonly (readonly number[])[];
}

// ----------------------------------------------------------------------------
// 1. CAMINHOS EXATOS DOS 15 ASSETS ANEXADOS
// ----------------------------------------------------------------------------
export const GAME_ASSET_PATHS = {
  map: '/assets/aistudio/mapa_e8a7aaf1.png',

  // Folhas de Rosto (Retratos)
  protagonistsFaces: '/assets/aistudio/protagonists-facesprite_cbc94ec3.png',
  bossFaces: '/assets/aistudio/nyel-face-sprite_b69b050d.png',
  npcsFaces: '/assets/aistudio/npc-facesprites_7940eaf9.png',

  // Overworld Walk Sprites (4x4) & NPCs Estáticos (5x7)
  bossWalk: '/assets/aistudio/nyel-walk-sprite_28e287f6.png',
  protagMAWalk: '/assets/aistudio/protag-m-a_f376dc27.png',
  protagMBWalk: '/assets/aistudio/protag-m-b_afd42207.png',
  protagFAWalk: '/assets/aistudio/protag-f-a_de739fcc.png',
  protagFBWalk: '/assets/aistudio/protag-f-b_8ae71231.png',
  npcsStatic: '/assets/aistudio/npc-sprites-static_b8c58eae.png',

  // Combat Sprites (9x6 — 54 Frames)
  bossCombat: '/assets/aistudio/nyel-combat-sprit_ee3a0489.png',
  protagMACombat: '/assets/aistudio/protag-m-a-combat-sprite_3cfded61.png',
  protagMBCombat: '/assets/aistudio/protag-m-b-combat-sprite_576560ec.png',
  protagFACombat: '/assets/aistudio/protag-f-a-combat-sprite_1bd29be2.png',
  protagFBCombat: '/assets/aistudio/protag-f-b-combat-sprite_c3275761.png',
} as const;

// ----------------------------------------------------------------------------
// 2. FOLHAS DE ROSTO (RETRATOS)
// ----------------------------------------------------------------------------
export const FACE_SHEETS = {
  protagonists: {
    src: GAME_ASSET_PATHS.protagonistsFaces,
    cols: 2,
    rows: 2,
  },
  boss: {
    src: GAME_ASSET_PATHS.bossFaces,
    cols: 4,
    rows: 3,
  },
  npcs: {
    src: GAME_ASSET_PATHS.npcsFaces,
    cols: 4,
    rows: 2,
  },
} as const;

export const BOSS_EXPRESSION_LABELS: Record<BossExpression, string> = {
  0: 'Neutro / Analítico',
  1: 'Sorriso Confiante',
  2: 'Cético / Irritado',
  3: 'Questionando / Indignado',
  4: 'Pensativo (olhos fechados)',
  5: 'Entediado (mão no queixo)',
  6: 'Chocado / Surpreso',
  7: 'Sombrio / Desapontado',
  8: 'Fúria / Limit Break',
  9: 'Modo Boss (sombra nos olhos)',
  10: 'Sorriso Genuíno / Aprovação',
  11: 'Focado / Determinado',
};

export function getFaceGridCoord(
  sheet: 'protagonists' | 'boss' | 'npcs',
  index: number,
): { src: string; cols: number; rows: number; row: number; col: number } {
  const meta = FACE_SHEETS[sheet];
  const maxIndex = meta.cols * meta.rows - 1;
  const safeIndex = Math.max(0, Math.min(maxIndex, Math.floor(index)));
  return {
    src: meta.src,
    cols: meta.cols,
    rows: meta.rows,
    row: Math.floor(safeIndex / meta.cols),
    col: safeIndex % meta.cols,
  };
}

// ----------------------------------------------------------------------------
// 3. PROTAGONISTAS (4 AVATARES JOGÁVEIS)
// ----------------------------------------------------------------------------
export const PROTAGONIST_ASSETS: Record<ProtagonistId, ProtagonistAssetConfig> = {
  'protag-m-a': {
    id: 'protag-m-a',
    label: 'Recrutador M-A',
    shortTitle: 'Estrategista Violeta',
    outfitNote: 'Camisa roxa social e crachá da Orion Corp',
    accentHex: '#38bdf8', // Efeitos azuis em combate
    faceIndex: 0,
    faceCoord: { row: 0, col: 0 },
    walkSheet: {
      src: GAME_ASSET_PATHS.protagMAWalk,
      cols: 4,
      rows: 4,
      orientation: 'rows',
      directionIndex: {
        down: 0,
        left: 1,
        right: 2,
        up: 3,
      },
      colBounds: [
        [380, 526],
        [605, 752],
        [829, 975],
        [1053, 1199],
      ],
      rowBounds: [
        [4, 248],
        [253, 501],
        [512, 758],
        [769, 1018],
      ],
    },
    combatSheet: {
      src: GAME_ASSET_PATHS.protagMACombat,
      cols: 9,
      rows: 6,
      vfxTheme: 'Energia Azul Ciano',
    },
  },
  'protag-f-a': {
    id: 'protag-f-a',
    label: 'Recrutadora F-A',
    shortTitle: 'Executiva Solar',
    outfitNote: 'Blazer mostarda e postura implacável',
    accentHex: '#ef4444', // Efeitos vermelhos em combate
    faceIndex: 1,
    faceCoord: { row: 0, col: 1 },
    walkSheet: {
      src: GAME_ASSET_PATHS.protagFAWalk,
      cols: 4,
      rows: 4,
      orientation: 'cols',
      // ATENÇÃO: protag-f-a usa colunas e espelha C1 horizontalmente para andar à direita
      directionIndex: {
        down: 0,
        left: 1,
        right: 1,
        up: 3,
      },
      flipXOnDirection: {
        right: true,
      },
      colBounds: [
        [129, 297],
        [426, 586],
        [688, 855],
        [939, 1104],
      ],
      rowBounds: [
        [2, 304],
        [308, 614],
        [619, 924],
        [935, 1242],
      ],
    },
    combatSheet: {
      src: GAME_ASSET_PATHS.protagFACombat,
      cols: 9,
      rows: 6,
      vfxTheme: 'Energia Carmesim',
    },
  },
  'protag-m-b': {
    id: 'protag-m-b',
    label: 'Recrutador M-B',
    shortTitle: 'Analista Técnico',
    outfitNote: 'Camisa branca, gravata e óculos de precisão',
    accentHex: '#e2e8f0', // Efeitos prata em combate
    faceIndex: 2,
    faceCoord: { row: 1, col: 0 },
    walkSheet: {
      src: GAME_ASSET_PATHS.protagMBWalk,
      cols: 4,
      rows: 4,
      orientation: 'rows',
      directionIndex: {
        down: 0,
        left: 1,
        right: 2,
        up: 3,
      },
      colBounds: [
        [44, 244],
        [298, 491],
        [546, 740],
        [796, 988],
      ],
      rowBounds: [
        [2, 344],
        [390, 721],
        [770, 1104],
        [1148, 1492],
      ],
    },
    combatSheet: {
      src: GAME_ASSET_PATHS.protagMBCombat,
      cols: 9,
      rows: 6,
      vfxTheme: 'Energia Prata Metálica',
    },
  },
  'protag-f-b': {
    id: 'protag-f-b',
    label: 'Recrutadora F-B',
    shortTitle: 'Headhunter Esmeralda',
    outfitNote: 'Camisa verde esmeralda e óculos analíticos',
    accentHex: '#e879f9', // Efeitos magenta em combate
    faceIndex: 3,
    faceCoord: { row: 1, col: 1 },
    walkSheet: {
      src: GAME_ASSET_PATHS.protagFBWalk,
      cols: 4,
      rows: 4,
      orientation: 'cols',
      directionIndex: {
        down: 0,
        left: 1,
        right: 2,
        up: 3,
      },
      colBounds: [
        [326, 503],
        [593, 763],
        [843, 1010],
        [1098, 1267],
      ],
      rowBounds: [
        [7, 258],
        [257, 501],
        [502, 745],
        [745, 1005],
      ],
    },
    combatSheet: {
      src: GAME_ASSET_PATHS.protagFBCombat,
      cols: 9,
      rows: 6,
      vfxTheme: 'Energia Magenta Arcana',
    },
  },
};

export const PROTAGONIST_LIST: ProtagonistAssetConfig[] = [
  PROTAGONIST_ASSETS['protag-m-a'],
  PROTAGONIST_ASSETS['protag-f-a'],
  PROTAGONIST_ASSETS['protag-m-b'],
  PROTAGONIST_ASSETS['protag-f-b'],
];

// ----------------------------------------------------------------------------
// 4. BOSS (JANYEL / NYEL) — OVERWORLD & COMBATE
// ----------------------------------------------------------------------------
export const BOSS_ASSETS = {
  name: 'Janyel Lima',
  title: 'Candidato Sênior · Spellsword Fullstack',
  accentHex: '#7c3aed',
  faceSheet: FACE_SHEETS.boss,
  walkSheet: {
    src: GAME_ASSET_PATHS.bossWalk,
    cols: 4,
    rows: 4,
    orientation: 'rows' as const,
    // L0=Baixo, L1=Esquerda, L2=Cima, L3=Direita
    directionIndex: {
      down: 0,
      left: 1,
      up: 2,
      right: 3,
    } as Record<Direction, number>,
    colBounds: [
      [304, 470],
      [564, 730],
      [823, 992],
      [1077, 1249],
    ] as const,
    rowBounds: [
      [2, 250],
      [255, 503],
      [511, 758],
      [765, 1011],
    ] as const,
  },
  combatSheet: {
    src: GAME_ASSET_PATHS.bossCombat,
    cols: 9,
    rows: 6,
    vfxTheme: 'Energia Roxa / Spellsword do Vazio',
  },
} as const;

// ----------------------------------------------------------------------------
// 5. NPCs ESTÁTICOS (GRID 5x7) E RETRATOS (GRID 4x2)
// ----------------------------------------------------------------------------
export const NPC_STATIC_SHEET: SpriteSheetMeta = {
  src: GAME_ASSET_PATHS.npcsStatic,
  cols: 5,
  rows: 7,
};

export const NPC_SPRITE_MAP: Record<
  NpcId,
  { faceIndex: number; staticRow: number; staticCol: number }
> = {
  kael: { faceIndex: 0, staticRow: 0, staticCol: 0 },
  henrique: { faceIndex: 1, staticRow: 0, staticCol: 1 },
  valdir: { faceIndex: 2, staticRow: 0, staticCol: 2 },
  khajiit: { faceIndex: 3, staticRow: 0, staticCol: 3 },
  helena: { faceIndex: 4, staticRow: 4, staticCol: 0 },
  bia: { faceIndex: 5, staticRow: 4, staticCol: 1 },
  espectro: { faceIndex: 6, staticRow: 4, staticCol: 3 },
  cida: { faceIndex: 7, staticRow: 4, staticCol: 4 },
};

// ----------------------------------------------------------------------------
// 6. RESOLUTORES DE FRAMES (OVERWORLD & COMBATE 9x6)
// ----------------------------------------------------------------------------
function buildCropRect(
  colBounds: readonly (readonly [number, number])[],
  rowBounds: readonly (readonly [number, number])[],
  col: number,
  row: number,
) {
  const [x0, x1] = colBounds[col];
  const [y0, y1] = rowBounds[row];
  return { sx: x0, sy: y0, sw: x1 - x0, sh: y1 - y0 };
}

export function resolveProtagonistWalkFrame(
  protagonistId: ProtagonistId,
  direction: Direction,
  frameStep: number,
): WalkFrameSpec {
  const cfg = PROTAGONIST_ASSETS[protagonistId].walkSheet;
  const safeStep = ((Math.floor(frameStep) % 4) + 4) % 4;
  const dirIdx = cfg.directionIndex[direction];
  const flipX = Boolean(cfg.flipXOnDirection?.[direction]);

  if (cfg.orientation === 'rows') {
    return {
      src: cfg.src,
      cols: cfg.cols,
      rows: cfg.rows,
      row: dirIdx,
      col: safeStep,
      flipX,
      cropRect: buildCropRect(cfg.colBounds, cfg.rowBounds, safeStep, dirIdx),
    };
  }

  // Orientação por COLUNAS (protag-f-a e protag-f-b)
  return {
    src: cfg.src,
    cols: cfg.cols,
    rows: cfg.rows,
    col: dirIdx,
    row: safeStep,
    flipX,
    cropRect: buildCropRect(cfg.colBounds, cfg.rowBounds, dirIdx, safeStep),
  };
}

export function resolveBossWalkFrame(direction: Direction, frameStep: number): WalkFrameSpec {
  const cfg = BOSS_ASSETS.walkSheet;
  const safeStep = ((Math.floor(frameStep) % 4) + 4) % 4;
  const row = cfg.directionIndex[direction];
  return {
    src: cfg.src,
    cols: cfg.cols,
    rows: cfg.rows,
    row,
    col: safeStep,
    flipX: false,
    cropRect: buildCropRect(cfg.colBounds, cfg.rowBounds, safeStep, row),
  };
}

export const PROTAGONIST_COMBAT_TRACKS: Record<CombatAnimTrack, CombatTrackFrames> = {
  idle: { row: 0, startCol: 0, endCol: 0, fps: 1, loop: true },
  stepForward: { row: 0, startCol: 4, endCol: 8, fps: 10, loop: false },
  defend: { row: 1, startCol: 0, endCol: 4, fps: 8, loop: false },
  dodge: { row: 1, startCol: 5, endCol: 8, fps: 12, loop: false },
  rangedAttack: { row: 2, startCol: 0, endCol: 8, fps: 12, loop: false },
  meleeAttack: { row: 3, startCol: 0, endCol: 8, fps: 13, loop: false },
  magicCast: { row: 4, startCol: 0, endCol: 8, fps: 11, loop: false },
  limitBreak: { row: 4, startCol: 4, endCol: 8, fps: 10, loop: false },
  hurt: { row: 5, startCol: 0, endCol: 3, fps: 10, loop: false },
  critical: { row: 0, startCol: 0, endCol: 0, fps: 1, loop: true },
  defeated: { row: 5, startCol: 6, endCol: 8, fps: 6, loop: false },
};

export const BOSS_COMBAT_TRACKS: Record<CombatAnimTrack, CombatTrackFrames> = {
  idle: { row: 0, startCol: 0, endCol: 0, fps: 1, loop: true },
  stepForward: { row: 1, startCol: 0, endCol: 4, fps: 10, loop: false },
  defend: { row: 0, startCol: 5, endCol: 8, fps: 8, loop: false },
  dodge: { row: 1, startCol: 5, endCol: 8, fps: 12, loop: false },
  meleeAttack: { row: 2, startCol: 0, endCol: 8, fps: 13, loop: false },
  rangedAttack: { row: 3, startCol: 0, endCol: 5, fps: 12, loop: false },
  magicCast: { row: 3, startCol: 3, endCol: 8, fps: 12, loop: false },
  limitBreak: { row: 3, startCol: 5, endCol: 8, fps: 10, loop: false },
  hurt: { row: 4, startCol: 0, endCol: 4, fps: 10, loop: false },
  critical: { row: 0, startCol: 0, endCol: 0, fps: 1, loop: true },
  defeated: { row: 5, startCol: 6, endCol: 8, fps: 6, loop: false },
};

// ----------------------------------------------------------------------------
// 7. RECORTES PIXEL-EXATOS DOS 5 COMBAT SHEETS (ZERO BLEED ENTRE LINHAS/COLUNAS)
// ----------------------------------------------------------------------------
export type CombatSheetKey = 'boss' | ProtagonistId;

export const COMBAT_SHEET_BOUNDS: Record<CombatSheetKey, CombatSheetBounds> = {
  boss: {
    rowBounds: [
      [11, 175],
      [188, 372],
      [382, 560],
      [570, 741],
      [749, 885],
      [891, 1011],
    ],
    rowXSplits: [
      [0, 140, 309, 480, 651, 821, 992, 1169, 1341, 1536],
      [0, 141, 313, 488, 657, 836, 1015, 1174, 1354, 1536],
      [0, 171, 355, 527, 678, 877, 1042, 1203, 1373, 1536],
      [0, 164, 343, 526, 702, 883, 1052, 1209, 1372, 1536],
      [0, 154, 313, 480, 664, 841, 1015, 1196, 1373, 1536],
      [0, 155, 340, 508, 666, 831, 1010, 1198, 1367, 1536],
    ],
  },
  'protag-f-a': {
    rowBounds: [
      [3, 179],
      [191, 361],
      [366, 549],
      [550, 721],
      [729, 896],
      [897, 1014],
    ],
    rowXSplits: [
      [0, 140, 310, 481, 652, 827, 1002, 1182, 1358, 1536],
      [0, 139, 311, 482, 651, 831, 1009, 1185, 1349, 1536],
      [0, 141, 309, 480, 653, 828, 1013, 1193, 1360, 1536],
      [0, 143, 334, 501, 706, 836, 1022, 1207, 1376, 1536],
      [0, 139, 329, 497, 661, 846, 1023, 1200, 1373, 1536],
      [0, 155, 330, 513, 670, 842, 1013, 1205, 1365, 1536],
    ],
  },
  'protag-f-b': {
    rowBounds: [
      [15, 177],
      [193, 359],
      [378, 542],
      [555, 721],
      [733, 899],
      [900, 1011],
    ],
    rowXSplits: [
      [0, 157, 319, 483, 652, 827, 999, 1184, 1352, 1536],
      [0, 158, 331, 499, 658, 832, 1017, 1184, 1358, 1536],
      [0, 171, 341, 514, 678, 844, 1022, 1203, 1363, 1536],
      [0, 156, 339, 530, 710, 853, 1028, 1215, 1374, 1536],
      [0, 152, 328, 505, 672, 841, 1016, 1205, 1374, 1536],
      [0, 169, 360, 526, 685, 863, 1019, 1201, 1364, 1536],
    ],
  },
  'protag-m-a': {
    rowBounds: [
      [10, 178],
      [190, 369],
      [378, 556],
      [559, 733],
      [734, 908],
      [909, 1023],
    ],
    rowXSplits: [
      [0, 139, 309, 480, 651, 821, 992, 1165, 1333, 1536],
      [0, 139, 309, 480, 651, 821, 999, 1168, 1336, 1536],
      [0, 154, 327, 488, 657, 839, 1021, 1185, 1351, 1536],
      [0, 158, 343, 508, 715, 885, 1056, 1212, 1378, 1536],
      [0, 139, 309, 480, 652, 829, 1016, 1200, 1366, 1536],
      [0, 146, 325, 512, 665, 834, 1007, 1190, 1362, 1536],
    ],
  },
  'protag-m-b': {
    rowBounds: [
      [7, 180],
      [192, 371],
      [379, 550],
      [562, 728],
      [741, 900],
      [901, 1012],
    ],
    rowXSplits: [
      [0, 143, 309, 480, 651, 821, 992, 1171, 1333, 1536],
      [0, 139, 309, 480, 651, 822, 994, 1165, 1336, 1536],
      [0, 151, 328, 497, 656, 830, 1009, 1187, 1362, 1536],
      [0, 157, 349, 536, 694, 828, 1044, 1218, 1387, 1536],
      [0, 139, 309, 483, 651, 824, 994, 1171, 1343, 1536],
      [0, 152, 334, 520, 670, 834, 1013, 1199, 1366, 1536],
    ],
  },
};

export function resolveCombatFrameCrop(
  sheetKey: CombatSheetKey,
  row: number,
  col: number,
): CombatCropRect {
  const bounds = COMBAT_SHEET_BOUNDS[sheetKey];
  const safeRow = Math.max(0, Math.min(bounds.rowBounds.length - 1, Math.floor(row)));
  const xSplits = bounds.rowXSplits[safeRow];
  const safeCol = Math.max(0, Math.min(xSplits.length - 2, Math.floor(col)));
  const [y0, y1] = bounds.rowBounds[safeRow];
  const x0 = xSplits[safeCol];
  const x1 = xSplits[safeCol + 1];
  const [idleY0, idleY1] = bounds.rowBounds[0];
  return {
    sx: x0,
    sy: y0,
    sw: Math.max(1, x1 - x0),
    sh: Math.max(1, y1 - y0 + 1),
    refRowH: Math.max(1, idleY1 - idleY0 + 1),
  };
}
