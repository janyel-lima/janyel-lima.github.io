// ============================================================================
// MOTOR PURO DE REGRAS — DESAFIO AO RECRUTADOR (ETAPA 3)
// Funções puras e determinísticas (sem dependência de DOM/Vue) para testes
// unitários rápidos via node:test e reutilização no composable reativo.
// ============================================================================

import type {
  AffinityType,
  Artifact,
  BlessingOrCurse,
  BlessingOrCursePassiveId,
  BossExpression,
  BossMove,
  CombatAnimTrack,
  Direction,
  EndingType,
  EquipSlot,
  EquipmentLoadout,
  ExplorationEventCategory,
  InvestigationOption,
  MapDoor,
  MapInteractable,
  NormalizedRect,
  NpcId,
  Player,
  PlayerCombatActionTag,
  ProtagonistId,
  Quest,
  QuestOutcome,
  QuestStatus,
  RpgProfileMeta,
  RunMysterySpotAssignment,
  SaveState,
  SavingThrowStat,
  ShopItem,
  StatBlock,
} from '../types';
import {
  ARTIFACTS,
  createMvpArtifact,
  rollRandomExplorationLoot,
  smartMatchArtifactReward,
} from '../data/artifacts';
import {
  getBossDifficultyScale,
  getScaledBossStats,
  selectAdaptiveBossMove,
} from '../data/boss';
import {
  BASE_PLAYER_STATS,
  CLASSES,
  SKILLS,
  getNpcSkillPair,
  hasDualWieldSkill,
  resolveDynamicClass,
} from '../data/classesAndSkills';
import { getCrossTalk, makeCrossTalkPairKey } from '../data/crossTalk';
import { COMBAT_TRIGGERS, QUEST_TEMPLATES, interpolateDialogue } from '../data/dialogues';
import {
  BLESSING_MAP,
  CURSE_MAP,
  EXPLORATION_DOC_MAP,
  MYSTERY_SPOT_MAP,
  rollRunExplorationAssignments,
} from '../data/explorationEvents';
import {
  MAP_COLLIDERS,
  MAP_CONFIG,
  MAP_DOORS,
  MAP_INTERACTABLES,
  rectsOverlap,
  resolveMapZone,
} from '../data/mapConfig';
import { NPCS, rollRunNpcs } from '../data/npcs';
import { SHOP_ITEM_MAP, createInitialShopStock, getDynamicShopCatalog } from '../data/shop';

export const SAVE_VERSION = '1.2.0';
export const SAVE_STORAGE_KEY = 'orion-corp-rpg-save-v1';
export const STARTER_GOLD = 250;
export const BOSS_IMPRESS_BONUS_GOLD = 50;

export function isQuestFinished(status: QuestStatus | undefined): boolean {
  return (
    status === 'completed' ||
    status === 'completed_full' ||
    status === 'completed_mvp' ||
    status === 'completed_partial' ||
    status === 'failed'
  );
}

export function getFailedQuestsCount(input: SaveState | Record<string, Quest>): number {
  const quests: Record<string, Quest> =
    'quests' in input && input.quests && typeof input.quests === 'object' && 'player' in input
      ? (input as SaveState).quests
      : (input as Record<string, Quest>);
  return Object.values(quests).filter((q) => q && q.status === 'failed').length;
}

// ----------------------------------------------------------------------------
// 1. PRNG DETERMINÍSTICO (MULBERRY32) & CRIAÇÃO DE NOVA RUN
// ----------------------------------------------------------------------------
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createEmptyEquipment(): EquipmentLoadout {
  return {
    mainHand: null,
    offHand: null,
    armor: null,
    accessory: null,
    gloves: null,
    boots: null,
  };
}

export function cloneQuestTemplate(npcId: NpcId): Quest {
  const tpl = QUEST_TEMPLATES[npcId];
  return {
    ...tpl,
    subObjectivesPassed: 0,
    objectives: tpl.objectives.map((o) => ({
      ...o,
      completed: false,
      result: 'pending',
    })),
    rewardArtifactPoolIds: [...tpl.rewardArtifactPoolIds],
  };
}

export function createInitialRunState(
  playerName: string,
  protagonistId: ProtagonistId,
  seed: number = Date.now() & 0x7fffffff,
): SaveState {
  const rng = createSeededRng(seed);
  const activeNpcIds = rollRunNpcs(rng);
  const safeName = playerName.trim() || 'Recrutador';

  const baseAffinities: Record<AffinityType, number> = {
    melee: 0,
    magic: 0,
    ranged: 0,
  };
  const initialClass = resolveDynamicClass(baseAffinities, activeNpcIds);

  const player: Player = {
    name: safeName,
    protagonistId,
    classId: initialClass,
    level: 1,
    gold: STARTER_GOLD,
    hp: BASE_PLAYER_STATS.maxHp,
    mp: BASE_PLAYER_STATS.maxMp,
    limitGauge: 0,
    baseStats: { ...BASE_PLAYER_STATS },
    affinities: baseAffinities,
    skills: [],
    blessingsAndCurses: [],
    equipment: createEmptyEquipment(),
    gearStash: [],
    inventory: [
      { itemId: 'item-cafe-expresso', quantity: 2 },
      { itemId: 'item-elixir-foco', quantity: 1 },
    ],
    artifactsCollected: [],
    position: { ...MAP_CONFIG.playerSpawn },
    facing: 'up',
    currentZone: resolveMapZone(MAP_CONFIG.playerSpawn.x, MAP_CONFIG.playerSpawn.y),
  };

  // Ajusta HP/MP iniciais aos bônus da classe inicial
  const effective = computeEffectivePlayerStats(player);
  player.hp = effective.maxHp;
  player.mp = effective.maxMp;

  const quests: Record<string, Quest> = {};
  for (const npcId of activeNpcIds) {
    const q = cloneQuestTemplate(npcId);
    quests[q.id] = q;
  }

  const unlockedDoorIds = MAP_DOORS.filter((d) => !d.lockedByDefault).map((d) => d.id);
  const runExplorationEvents = rollRunExplorationAssignments(rng);

  return {
    version: SAVE_VERSION,
    savedAt: new Date().toISOString(),
    runSeed: seed,
    activeNpcIds,
    player,
    quests,
    unlockedDoorIds,
    triggeredCrossTalks: [],
    triggeredBossAppearances: [],
    discoveredSpotIds: [],
    runExplorationEvents,
    shopStock: createInitialShopStock(activeNpcIds, seed),
    metNpcIds: [],
    knownNpcIdsAtRunStart: [],
    bossAttemptsInRun: 0,
    isRerun: false,
    playTimeSeconds: 0,
  };
}

// ----------------------------------------------------------------------------
// 2. CÁLCULO DE ATRIBUTOS EFETIVOS (BASE + CLASSE + 6 SLOTS + PASSIVAS)
// ----------------------------------------------------------------------------
export interface CombatStatModifiers {
  atkPct?: number;
  magPct?: number;
  defPct?: number;
  spdPct?: number;
}

export function getEquippedArtifacts(equipment: EquipmentLoadout): Artifact[] {
  return Object.values(equipment).filter((item): item is Artifact => item !== null);
}

export function hasBlessingOrCursePassive(
  player: Player,
  passiveId: BlessingOrCursePassiveId,
): boolean {
  return (player.blessingsAndCurses ?? []).some((entry) => entry.passiveId === passiveId);
}

export function purifyPlayerCurse(player: Player): BlessingOrCurse | null {
  if (!Array.isArray(player.blessingsAndCurses)) {
    player.blessingsAndCurses = [];
    return null;
  }
  const idx = player.blessingsAndCurses.findIndex((entry) => entry.kind === 'curse');
  if (idx === -1) return null;
  const [removed] = player.blessingsAndCurses.splice(idx, 1);
  const eff = computeEffectivePlayerStats(player);
  player.hp = Math.min(eff.maxHp, player.hp + 20);
  player.mp = Math.min(eff.maxMp, player.mp + 10);
  return removed;
}

export function computeEffectivePlayerStats(
  player: Player,
  modifiers: CombatStatModifiers = {},
): StatBlock {
  const cls = CLASSES[player.classId];
  const stats: StatBlock = { ...player.baseStats };

  // Bônus da classe dinâmica
  for (const key of Object.keys(cls.statBonuses) as Array<keyof StatBlock>) {
    stats[key] += cls.statBonuses[key] ?? 0;
  }

  // Bônus dos 6 slots de equipamento
  for (const artifact of getEquippedArtifacts(player.equipment)) {
    for (const key of Object.keys(artifact.statBonuses) as Array<keyof StatBlock>) {
      stats[key] += artifact.statBonuses[key] ?? 0;
    }
  }

  // Bônus e penalidades de Bênçãos & Maldições da run
  for (const entry of player.blessingsAndCurses ?? []) {
    for (const key of Object.keys(entry.statModifiers) as Array<keyof StatBlock>) {
      stats[key] += entry.statModifiers[key] ?? 0;
    }
  }

  // Passiva: Duas Mãos (Henrique) — +25% ATK se offHand vazio ou arma principal two-handed
  const hasTwoHandedPassive = player.skills.includes('passive-two-handed');
  if (
    hasTwoHandedPassive &&
    (player.equipment.offHand === null || player.equipment.mainHand?.weaponStyle === 'two-handed')
  ) {
    stats.atk = Math.round(stats.atk * 1.25);
  }

  // Passiva: Olhos de Elsweyr (Khajiit) — +12% Crit, +10% Eva
  if (player.skills.includes('passive-triple-arrow')) {
    stats.crit += 12;
    stats.eva += 10;
  }

  // Passiva: Cadência de Squad (Helena) — +6 SPD
  if (player.skills.includes('passive-sprint-shout')) {
    stats.spd += 6;
  }

  // Modificadores temporários de combate (buffs/debuffs)
  if (modifiers.atkPct) {
    stats.atk = Math.max(8, Math.round(stats.atk * (1 + modifiers.atkPct / 100)));
  }
  if (modifiers.magPct) {
    stats.mag = Math.max(8, Math.round(stats.mag * (1 + modifiers.magPct / 100)));
  }
  if (modifiers.defPct) {
    stats.def = Math.max(4, Math.round(stats.def * (1 + modifiers.defPct / 100)));
  }
  if (modifiers.spdPct) {
    stats.spd = Math.max(5, Math.round(stats.spd * (1 + modifiers.spdPct / 100)));
  }

  stats.maxHp = Math.max(90, Math.round(stats.maxHp));
  stats.maxMp = Math.max(40, Math.round(stats.maxMp));
  stats.atk = Math.max(10, Math.round(stats.atk));
  stats.mag = Math.max(10, Math.round(stats.mag));
  stats.def = Math.max(6, Math.round(stats.def));
  stats.spd = Math.max(6, Math.round(stats.spd));
  stats.crit = Math.max(0, Math.min(95, Math.round(stats.crit)));
  stats.eva = Math.max(0, Math.min(65, Math.round(stats.eva)));

  return stats;
}

export function createShopGearArtifact(item: ShopItem): Artifact | null {
  if (item.category !== 'gear' || !item.gearSlot) return null;
  const isMagic = item.price >= 280;
  return {
    id: item.id,
    name: item.name,
    npcId: 'kael',
    slot: item.gearSlot,
    affinity: 'hybrid',
    rarity: isMagic ? 'magic' : 'common',
    weaponStyle: item.gearWeaponStyle,
    statBonuses: { ...(item.gearBonuses ?? {}) },
    lore: item.description,
    difficultyWeight: 0,
  };
}

export function createPrototypeArtifact(base: Artifact): Artifact {
  const halved: Partial<StatBlock> = {};
  for (const key of Object.keys(base.statBonuses) as Array<keyof StatBlock>) {
    const val = base.statBonuses[key];
    if (typeof val === 'number' && val > 0) {
      halved[key] = Math.max(1, Math.floor(val / 2));
    }
  }
  return {
    ...base,
    id: `${base.id}-prototype`,
    name: `Protótipo: ${base.name}`,
    rarity: 'prototype',
    isPrototype: true,
    difficultyWeight: 0.5,
    statBonuses: halved,
    exclusiveSkillId: undefined,
    passiveTag: 'Relíquia Incompleta (50% atributos · conta +0.5 na redução do Boss)',
    lore: `Versão incompleta de ${base.name}, obtida por cumprimento parcial da quest.`,
  };
}

export function rollQuestGold(
  range: [number, number],
  rng: () => number = Math.random,
): number {
  const [min, max] = range;
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  return Math.round(lo + rng() * (hi - lo));
}

// ----------------------------------------------------------------------------
// 2B. GESTÃO DE EQUIPAMENTOS (EQUIPAR / DESEQUIPAR / MOCHILA DE EQUIPAMENTOS)
// ----------------------------------------------------------------------------
export function addToGearStash(player: Player, artifact: Artifact): void {
  if (!Array.isArray(player.gearStash)) {
    player.gearStash = [];
  }
  if (!player.gearStash.some((item) => item.id === artifact.id)) {
    player.gearStash.push(artifact);
  }
}

export function unequipItem(
  player: Player,
  slot: EquipSlot,
): { ok: boolean; item?: Artifact; message: string } {
  const current = player.equipment[slot];
  if (!current) {
    return { ok: false, message: 'Slot já está vazio.' };
  }
  player.equipment[slot] = null;
  addToGearStash(player, current);

  const eff = computeEffectivePlayerStats(player);
  player.hp = Math.min(eff.maxHp, player.hp);
  player.mp = Math.min(eff.maxMp, player.mp);

  return {
    ok: true,
    item: current,
    message: `${current.name} desequipado e guardado na mochila.`,
  };
}

export function equipItemFromStash(
  player: Player,
  artifactId: string,
): { ok: boolean; item?: Artifact; swappedOut?: Artifact | null; message: string } {
  if (!Array.isArray(player.gearStash)) {
    player.gearStash = [];
  }
  const idx = player.gearStash.findIndex((a) => a.id === artifactId);
  if (idx === -1) {
    return { ok: false, message: 'Equipamento não encontrado na mochila.' };
  }
  const artifact = player.gearStash[idx];
  if (
    artifact.slot === 'offHand' &&
    artifact.weaponStyle === 'one-handed' &&
    !hasDualWieldSkill(player.skills)
  ) {
    return {
      ok: false,
      message: 'Requer a skill Empunhadura Dupla (Norberto Rosa) para 2ª arma na Mão 2.',
    };
  }

  player.gearStash.splice(idx, 1);
  const previous = player.equipment[artifact.slot];
  if (previous) {
    addToGearStash(player, previous);
  }
  player.equipment[artifact.slot] = artifact;

  const eff = computeEffectivePlayerStats(player);
  player.hp = Math.min(eff.maxHp, player.hp);
  player.mp = Math.min(eff.maxMp, player.mp);

  return {
    ok: true,
    item: artifact,
    swappedOut: previous,
    message: previous
      ? `Equipado: ${artifact.name} (${previous.name} foi para a mochila).`
      : `Equipado: ${artifact.name}!`,
  };
}

// ----------------------------------------------------------------------------
// 2C. TESTE DE SALVAGUARDA (D20 SAVING THROW PARA QUESTS)
// ----------------------------------------------------------------------------
export interface SavingThrowResult {
  d20Roll: number;
  modifier: number;
  total: number;
  dc: number;
  outcome: QuestOutcome;
  isCriticalSuccess: boolean;
  isCriticalFailure: boolean;
  bossImpressed: boolean;
  verdictLabel: string;
}

export function computeApproachModifier(player: Player, statKey: SavingThrowStat): number {
  const eff = computeEffectivePlayerStats(player);
  return Math.floor(eff[statKey] / 6);
}

export function evaluateSavingThrow(
  d20Roll: number,
  modifier: number,
  dc: number,
  impressesBossOnSuccess = false,
): SavingThrowResult {
  const clampedRoll = Math.max(1, Math.min(20, Math.round(d20Roll)));
  const total = clampedRoll + modifier;
  const isCriticalSuccess = clampedRoll === 20;
  const isCriticalFailure = clampedRoll === 1;

  if (isCriticalSuccess || (!isCriticalFailure && total >= dc)) {
    return {
      d20Roll: clampedRoll,
      modifier,
      total,
      dc,
      outcome: 'completed_full',
      isCriticalSuccess,
      isCriticalFailure: false,
      bossImpressed: Boolean(impressesBossOnSuccess || isCriticalSuccess),
      verdictLabel: isCriticalSuccess ? 'Sucesso Crítico (20 Natural!)' : 'Sucesso Total!',
    };
  }

  if (!isCriticalFailure && total >= dc - 4) {
    return {
      d20Roll: clampedRoll,
      modifier,
      total,
      dc,
      outcome: 'completed_partial',
      isCriticalSuccess: false,
      isCriticalFailure: false,
      bossImpressed: false,
      verdictLabel: 'Sucesso Parcial (Raspou na CD)',
    };
  }

  return {
    d20Roll: clampedRoll,
    modifier,
    total,
    dc,
    outcome: 'failed',
    isCriticalSuccess: false,
    isCriticalFailure,
    bossImpressed: false,
    verdictLabel: isCriticalFailure ? 'Falha Crítica (1 Natural!)' : 'Falha no Teste',
  };
}

export interface BinaryRollResult {
  d20Roll: number;
  modifier: number;
  total: number;
  dc: number;
  passed: boolean;
  isCriticalSuccess: boolean;
  isCriticalFailure: boolean;
  bossImpressed: boolean;
  verdictLabel: string;
}

export function evaluateBinaryCheck(
  d20Roll: number,
  modifier: number,
  dc: number,
  impressesBossOnSuccess = false,
): BinaryRollResult {
  const clampedRoll = Math.max(1, Math.min(20, Math.round(d20Roll)));
  const total = clampedRoll + modifier;
  const isCriticalSuccess = clampedRoll === 20;
  const isCriticalFailure = clampedRoll === 1;
  const passed = isCriticalSuccess || (!isCriticalFailure && total >= dc);

  return {
    d20Roll: clampedRoll,
    modifier,
    total,
    dc,
    passed,
    isCriticalSuccess,
    isCriticalFailure,
    bossImpressed: passed && Boolean(impressesBossOnSuccess || isCriticalSuccess),
    verdictLabel: isCriticalSuccess
      ? 'Sucesso Crítico (20 Natural!)'
      : passed
        ? 'Sucesso no Teste!'
        : isCriticalFailure
          ? 'Falha Crítica (1 Natural!)'
          : 'Falha no Teste',
  };
}

export function resolveQuestOutcomeFromPasses(passedCount: number): QuestOutcome {
  if (passedCount >= 3) return 'completed_full';
  if (passedCount === 2) return 'completed_mvp';
  if (passedCount === 1) return 'completed_partial';
  return 'failed';
}

export function applyQuestSubObjectiveResult(
  save: SaveState,
  npcId: NpcId,
  stepIndex: number,
  passed: boolean,
  bossImpressed = false,
): {
  allDone: boolean;
  passedCount: number;
  totalSteps: number;
  recommendedOutcome: QuestOutcome;
} | null {
  const quest = save.quests[NPCS[npcId].questId];
  if (!quest || !quest.objectives[stepIndex]) return null;

  const obj = quest.objectives[stepIndex];
  obj.completed = true;
  obj.result = passed ? 'passed' : 'failed';

  if (bossImpressed) {
    quest.bossImpressed = true;
  }

  const passedCount = quest.objectives.filter((o) => o.result === 'passed').length;
  quest.subObjectivesPassed = passedCount;

  const allDone = quest.objectives.every((o) => o.completed);
  if (allDone) {
    quest.status = 'ready-to-turn-in';
  }

  return {
    allDone,
    passedCount,
    totalSteps: quest.objectives.length,
    recommendedOutcome: resolveQuestOutcomeFromPasses(passedCount),
  };
}

// ----------------------------------------------------------------------------
// 3. FÍSICA DE MOVIMENTAÇÃO, COLISÃO AABB E PROXIMIDADE NO MAPA
// ----------------------------------------------------------------------------
export function getPlayerHitboxRect(x: number, y: number): NormalizedRect {
  return {
    x: x - MAP_CONFIG.playerHitbox.halfW,
    y: y - MAP_CONFIG.playerHitbox.halfH,
    w: MAP_CONFIG.playerHitbox.halfW * 2,
    h: MAP_CONFIG.playerHitbox.halfH * 2,
  };
}

export function isPositionBlocked(
  x: number,
  y: number,
  unlockedDoorIds: string[],
): { blocked: boolean; blockedByDoor?: MapDoor } {
  const box = getPlayerHitboxRect(x, y);

  if (box.x < 0 || box.y < 0 || box.x + box.w > 1 || box.y + box.h > 1) {
    return { blocked: true };
  }

  for (const door of MAP_DOORS) {
    if (!unlockedDoorIds.includes(door.id) && rectsOverlap(box, door.blockerRect)) {
      return { blocked: true, blockedByDoor: door };
    }
  }

  for (const col of MAP_COLLIDERS) {
    if (rectsOverlap(box, col)) {
      return { blocked: true };
    }
  }

  return { blocked: false };
}

function hasTeleportClearance(
  cx: number,
  cy: number,
  unlockedDoorIds: string[],
  margin: number,
): boolean {
  if (cx < 0.045 || cx > 0.948 || cy < 0.052 || cy > 0.872) {
    return false;
  }
  if (isPositionBlocked(cx, cy, unlockedDoorIds).blocked) {
    return false;
  }
  if (margin <= 0) return true;
  const probes = [
    [cx - margin, cy],
    [cx + margin, cy],
    [cx, cy - margin],
    [cx, cy + margin],
  ] as const;
  for (const [px, py] of probes) {
    if (isPositionBlocked(px, py, unlockedDoorIds).blocked) {
      return false;
    }
  }
  return true;
}

function isLineOfSightClear(
  from: { x: number; y: number },
  to: { x: number; y: number },
  unlockedDoorIds: string[],
): boolean {
  const steps = 3;
  for (let i = 1; i <= steps; i++) {
    const t = i / (steps + 1);
    const mx = from.x + (to.x - from.x) * t;
    const my = from.y + (to.y - from.y) * t;
    if (isPositionBlocked(mx, my, unlockedDoorIds).blocked) {
      return false;
    }
  }
  return true;
}

function computeFacingToward(
  from: { x: number; y: number },
  target: { x: number; y: number },
): Direction {
  const dx = target.x - from.x;
  const dy = target.y - from.y;
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0 ? 'right' : 'left';
  }
  return dy >= 0 ? 'down' : 'up';
}

/**
 * Calcula uma posição segura e válida no chão para o teleporte roxo de Janyel:
 * - Nunca atravessa paredes ou cai sobre mesas/móveis;
 * - Permanece na mesma sala (MapZone) do jogador com linha de visão desobstruída;
 * - Orienta automaticamente Janyel na direção do jogador.
 */
export function computeSafeBossTeleportSpot(
  playerPos: { x: number; y: number },
  unlockedDoorIds: string[],
): { pos: { x: number; y: number }; facing: Direction } {
  const playerZone = resolveMapZone(playerPos.x, playerPos.y);
  const radii = [0.048, 0.058, 0.040, 0.070, 0.084];
  const dirs: Array<[number, number]> = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [0.707, 0.707],
    [-0.707, 0.707],
    [0.707, -0.707],
    [-0.707, -0.707],
    [0.894, 0.447],
    [-0.894, 0.447],
    [0.894, -0.447],
    [-0.894, -0.447],
  ];

  const candidates: Array<{ x: number; y: number }> = [];
  for (const r of radii) {
    for (const [ux, uy] of dirs) {
      candidates.push({
        x: playerPos.x + ux * r,
        y: playerPos.y + uy * r,
      });
    }
  }

  // Passo 1: mesma sala, margem folgada contra móveis/paredes e linha de visão limpa
  for (const c of candidates) {
    if (
      resolveMapZone(c.x, c.y) === playerZone &&
      hasTeleportClearance(c.x, c.y, unlockedDoorIds, 0.008) &&
      isLineOfSightClear(playerPos, c, unlockedDoorIds)
    ) {
      return { pos: c, facing: computeFacingToward(c, playerPos) };
    }
  }

  // Passo 2: mesma sala, hitbox exata desobstruída e linha de visão limpa
  for (const c of candidates) {
    if (
      resolveMapZone(c.x, c.y) === playerZone &&
      hasTeleportClearance(c.x, c.y, unlockedDoorIds, 0) &&
      isLineOfSightClear(playerPos, c, unlockedDoorIds)
    ) {
      return { pos: c, facing: computeFacingToward(c, playerPos) };
    }
  }

  // Passo 3: mesma sala e hitbox desobstruída
  for (const c of candidates) {
    if (
      resolveMapZone(c.x, c.y) === playerZone &&
      hasTeleportClearance(c.x, c.y, unlockedDoorIds, 0)
    ) {
      return { pos: c, facing: computeFacingToward(c, playerPos) };
    }
  }

  // Passo 4: fallback em qualquer piso livre próximo com linha de visão limpa (ex: batente de porta)
  for (const c of candidates) {
    if (
      hasTeleportClearance(c.x, c.y, unlockedDoorIds, 0) &&
      isLineOfSightClear(playerPos, c, unlockedDoorIds)
    ) {
      return { pos: c, facing: computeFacingToward(c, playerPos) };
    }
  }

  return {
    pos: { ...playerPos },
    facing: 'down',
  };
}

export function movePlayerWithCollisions(
  pos: { x: number; y: number },
  dx: number,
  dy: number,
  unlockedDoorIds: string[],
): { x: number; y: number; moved: boolean; bumpedDoor?: MapDoor } {
  let nextX = pos.x;
  let nextY = pos.y;
  let bumpedDoor: MapDoor | undefined;

  if (dx !== 0) {
    const checkX = isPositionBlocked(pos.x + dx, nextY, unlockedDoorIds);
    if (!checkX.blocked) {
      nextX = pos.x + dx;
    } else if (checkX.blockedByDoor) {
      bumpedDoor = checkX.blockedByDoor;
    }
  }

  if (dy !== 0) {
    const checkY = isPositionBlocked(nextX, pos.y + dy, unlockedDoorIds);
    if (!checkY.blocked) {
      nextY = pos.y + dy;
    } else if (checkY.blockedByDoor) {
      bumpedDoor = checkY.blockedByDoor;
    }
  }

  return {
    x: nextX,
    y: nextY,
    moved: Math.abs(nextX - pos.x) > 1e-6 || Math.abs(nextY - pos.y) > 1e-6,
    bumpedDoor,
  };
}

export type NearbyTarget =
  | { kind: 'npc'; id: NpcId; label: string; distance: number }
  | { kind: 'interactable'; id: string; interactable: MapInteractable; label: string; distance: number }
  | { kind: 'locked-door'; id: string; door: MapDoor; label: string; distance: number };

export function getVisibleInteractables(
  activeNpcIds: NpcId[],
  quests: Record<string, Quest>,
  discoveredSpotIds: string[] = [],
  runExplorationEvents?: Record<string, RunMysterySpotAssignment>,
): MapInteractable[] {
  const activeSet = new Set<NpcId>(activeNpcIds);
  const discoveredSet = new Set<string>(discoveredSpotIds);
  return MAP_INTERACTABLES.filter((item) => {
    if (item.kind === 'mystery-event') {
      if (discoveredSet.has(item.id)) return false;
      if (runExplorationEvents && !runExplorationEvents[item.id]) return false;
      return true;
    }
    if (
      (item.kind === 'lore-note' || item.kind === 'loot-cache') &&
      discoveredSet.has(item.id)
    ) {
      return false;
    }
    if (item.absentNpcId && activeSet.has(item.absentNpcId)) {
      return false;
    }
    if (item.requiredNpcId) {
      if (!activeSet.has(item.requiredNpcId)) return false;
      const quest = quests[NPCS[item.requiredNpcId].questId];
      if (!quest || quest.status !== 'active') return false;
      // Exibe apenas o PRÓXIMO sub-objetivo pendente da quest ativa (progressão 1/3 -> 2/3 -> 3/3)
      const nextPendingObj = quest.objectives.find((o) => !o.completed);
      if (!nextPendingObj || nextPendingObj.interactableId !== item.id) return false;
    }
    return true;
  });
}

export interface MysteryInvestigationResolution {
  ok: boolean;
  spotId: string;
  structureLabel: string;
  category: ExplorationEventCategory;
  passed: boolean;
  roll: BinaryRollResult;
  title: string;
  body: string;
  goldGained: number;
  affinityGained?: AffinityType;
  classChangedTo?: Player['classId'];
  lootArtifact?: Artifact;
  blessingGained?: BlessingOrCurse;
  curseInflicted?: BlessingOrCurse;
  statBoostLabel?: string;
}

export function resolveMysteryInvestigation(
  save: SaveState,
  spotId: string,
  option: InvestigationOption,
  d20Roll: number,
  rng: () => number = Math.random,
): MysteryInvestigationResolution | null {
  const spot = MYSTERY_SPOT_MAP[spotId];
  const assignment = save.runExplorationEvents?.[spotId];
  if (!spot || !assignment) return null;

  if (!Array.isArray(save.discoveredSpotIds)) {
    save.discoveredSpotIds = [];
  }
  if (save.discoveredSpotIds.includes(spotId)) {
    return null;
  }

  save.discoveredSpotIds.push(spotId);
  const player = save.player;
  if (!Array.isArray(player.blessingsAndCurses)) {
    player.blessingsAndCurses = [];
  }

  const modifier = computeApproachModifier(player, option.statKey);
  const effectiveDc = Math.max(9, option.dc + assignment.dcOffset);
  const roll = evaluateBinaryCheck(d20Roll, modifier, effectiveDc, false);

  // --- CASO 1: DOCUMENTO CORPORATIVO ---
  if (assignment.category === 'doc') {
    const doc = assignment.docId ? EXPLORATION_DOC_MAP[assignment.docId] : undefined;
    if (!roll.passed || !doc) {
      return {
        ok: true,
        spotId,
        structureLabel: spot.structureLabel,
        category: 'doc',
        passed: false,
        roll,
        title: `Investigação Falhou · ${spot.structureLabel}`,
        body: `${spot.failFlavor} Você não conseguiu recuperar o documento escondido ali.`,
        goldGained: 0,
      };
    }

    player.gold += doc.goldBonus;
    for (const [key, val] of Object.entries(doc.statBonus)) {
      if (typeof val === 'number') {
        player.baseStats[key as keyof StatBlock] += val;
      }
    }
    player.affinities[doc.affinity] += 1;
    const prevClass = player.classId;
    player.classId = resolveDynamicClass(player.affinities, save.activeNpcIds);
    const classChangedTo = player.classId !== prevClass ? player.classId : undefined;
    const eff = computeEffectivePlayerStats(player);
    player.hp = Math.min(eff.maxHp, player.hp + (doc.statBonus.maxHp ?? 0) + 10);
    player.mp = Math.min(eff.maxMp, player.mp + (doc.statBonus.maxMp ?? 0) + 8);

    return {
      ok: true,
      spotId,
      structureLabel: spot.structureLabel,
      category: 'doc',
      passed: true,
      roll,
      title: `Documento Encontrado: ${doc.title}`,
      body: `Você encontrou o documento "${doc.title}"! ${doc.body} [Recompensa: ${doc.statBonusLabel}, +1 Afinidade ${doc.affinity.toUpperCase()} e +${doc.goldBonus} G]`,
      goldGained: doc.goldBonus,
      affinityGained: doc.affinity,
      classChangedTo,
    };
  }

  // --- CASO 2: EQUIPAMENTO ALEATÓRIO (LOOT) ---
  if (assignment.category === 'loot') {
    if (!roll.passed) {
      return {
        ok: true,
        spotId,
        structureLabel: spot.structureLabel,
        category: 'loot',
        passed: false,
        roll,
        title: `Investigação Falhou · ${spot.structureLabel}`,
        body: `${spot.failFlavor} O compartimento trancou antes que você alcançasse o equipamento lá dentro.`,
        goldGained: 0,
      };
    }

    const alreadyOwnedIds = [
      ...player.gearStash.map((a) => a.id),
      ...getEquippedArtifacts(player.equipment).map((a) => a.id),
    ];
    const loot = rollRandomExplorationLoot(alreadyOwnedIds, rng);
    addToGearStash(player, loot);
    const goldGained = 25;
    player.gold += goldGained;

    const bonusSummary = Object.entries(loot.statBonuses)
      .filter(([, v]) => typeof v === 'number' && v !== 0)
      .map(([k, v]) => `+${v} ${k.toUpperCase()}`)
      .join(', ');

    return {
      ok: true,
      spotId,
      structureLabel: spot.structureLabel,
      category: 'loot',
      passed: true,
      roll,
      title: `Equipamento Encontrado: ${loot.name}`,
      body: `Sucesso! Em ${spot.structureLabel}, você encontrou: ${loot.name} (${bonusSummary}). ${loot.lore} O item foi guardado na Mochila de Equipamentos (+${goldGained} G)!`,
      goldGained,
      lootArtifact: loot,
    };
  }

  // --- CASO 3: BÊNÇÃO (PASSAR) OU MALDIÇÃO (FALHAR) ---
  if (assignment.category === 'blessing_curse') {
    if (roll.passed) {
      const blessing = assignment.blessingId ? BLESSING_MAP[assignment.blessingId] : undefined;
      if (blessing && !player.blessingsAndCurses.some((b) => b.id === blessing.id)) {
        player.blessingsAndCurses.push({ ...blessing, statModifiers: { ...blessing.statModifiers } });
      }
      const eff = computeEffectivePlayerStats(player);
      player.hp = Math.min(eff.maxHp, player.hp + Math.max(15, blessing?.statModifiers.maxHp ?? 0));
      player.mp = Math.min(eff.maxMp, player.mp + Math.max(10, blessing?.statModifiers.maxMp ?? 0));
      return {
        ok: true,
        spotId,
        structureLabel: spot.structureLabel,
        category: 'blessing_curse',
        passed: true,
        roll,
        title: `Bênção Recebida: ${blessing?.name ?? 'Bênção Arcana'}`,
        body: `${blessing?.flavorText ?? ''} Você recebeu a ${blessing?.name ?? 'Bênção'}: ${blessing?.description ?? ''}`,
        goldGained: 15,
        blessingGained: blessing,
      };
    }

    const curse = assignment.curseId ? CURSE_MAP[assignment.curseId] : undefined;
    if (curse && !player.blessingsAndCurses.some((c) => c.id === curse.id)) {
      player.blessingsAndCurses.push({ ...curse, statModifiers: { ...curse.statModifiers } });
    }
    const eff = computeEffectivePlayerStats(player);
    player.hp = Math.min(eff.maxHp, player.hp);
    player.mp = Math.min(eff.maxMp, player.mp);

    return {
      ok: true,
      spotId,
      structureLabel: spot.structureLabel,
      category: 'blessing_curse',
      passed: false,
      roll,
      title: `Maldição Ativada: ${curse?.name ?? 'Maldição Corporativa'}`,
      body: `${spot.failFlavor} ${curse?.flavorText ?? ''} Você foi atingido pela ${curse?.name ?? 'Maldição'} (${curse?.description ?? ''}). Dica: compre um Amuleto de Hotfix na loja para purificá-la!`,
      goldGained: 0,
      curseInflicted: curse,
    };
  }

  // --- CASO 4: AUMENTO DIRETO DE STATUS ---
  const boost = assignment.statBoost;
  if (!roll.passed || !boost) {
    return {
      ok: true,
      spotId,
      structureLabel: spot.structureLabel,
      category: 'stat_boost',
      passed: false,
      roll,
      title: `Investigação Falhou · ${spot.structureLabel}`,
      body: `${spot.failFlavor} A oportunidade de treinamento e melhoria de atributos escapou desta vez.`,
      goldGained: 0,
    };
  }

  for (const [key, val] of Object.entries(boost.bonuses)) {
    if (typeof val === 'number') {
      player.baseStats[key as keyof StatBlock] += val;
    }
  }
  const goldGained = boost.goldBonus ?? 25;
  player.gold += goldGained;
  const eff = computeEffectivePlayerStats(player);
  player.hp = Math.min(eff.maxHp, player.hp + (boost.bonuses.maxHp ?? 0) + 15);
  player.mp = Math.min(eff.maxMp, player.mp + (boost.bonuses.maxMp ?? 0) + 10);

  return {
    ok: true,
    spotId,
    structureLabel: spot.structureLabel,
    category: 'stat_boost',
    passed: true,
    roll,
    title: `Melhoria Descoberta: ${boost.label}`,
    body: `Excelente investigação em ${spot.structureLabel}! Você conquistou: ${boost.label}! Seus atributos base foram elevados permanentemente para esta run.`,
    goldGained,
    statBoostLabel: boost.label,
  };
}

export interface ExplorationDiscoveryResult {
  ok: boolean;
  kind: 'lore-note' | 'loot-cache';
  spotId: string;
  title: string;
  body: string;
  goldGained: number;
  affinityGained?: AffinityType;
  classChangedTo?: Player['classId'];
  lootArtifact?: Artifact;
}

export function discoverExplorationSpot(
  save: SaveState,
  interactableId: string,
  rng: () => number = Math.random,
): ExplorationDiscoveryResult | null {
  const spot = MAP_INTERACTABLES.find((i) => i.id === interactableId);
  if (!spot || (spot.kind !== 'lore-note' && spot.kind !== 'loot-cache')) {
    return null;
  }
  if (!Array.isArray(save.discoveredSpotIds)) {
    save.discoveredSpotIds = [];
  }
  if (save.discoveredSpotIds.includes(spot.id)) {
    return null;
  }

  save.discoveredSpotIds.push(spot.id);
  const player = save.player;

  if (spot.kind === 'lore-note') {
    const goldGained = spot.loreGoldBonus ?? 35;
    player.gold += goldGained;
    let classChangedTo: Player['classId'] | undefined;
    if (spot.loreAffinity) {
      player.affinities[spot.loreAffinity] += 1;
      const prevClass = player.classId;
      player.classId = resolveDynamicClass(player.affinities, save.activeNpcIds);
      if (player.classId !== prevClass) {
        classChangedTo = player.classId;
      }
      const eff = computeEffectivePlayerStats(player);
      player.hp = Math.min(eff.maxHp, player.hp + 8);
      player.mp = Math.min(eff.maxMp, player.mp + 6);
    }

    return {
      ok: true,
      kind: 'lore-note',
      spotId: spot.id,
      title: spot.loreTitle ?? spot.name,
      body: spot.loreBody ?? spot.description,
      goldGained,
      affinityGained: spot.loreAffinity,
      classChangedTo,
    };
  }

  const alreadyOwnedIds = [
    ...player.gearStash.map((a) => a.id),
    ...getEquippedArtifacts(player.equipment).map((a) => a.id),
  ];
  const loot = rollRandomExplorationLoot(alreadyOwnedIds, rng);
  addToGearStash(player, loot);
  const bonusGold = spot.loreGoldBonus ?? 20;
  player.gold += bonusGold;

  return {
    ok: true,
    kind: 'loot-cache',
    spotId: spot.id,
    title: spot.name,
    body: `Você vasculhou ${spot.name} e encontrou: ${loot.name} (${loot.lore})! O item foi guardado na sua Mochila de Equipamentos — abra o menu [M] para equipar ou trocar quando quiser.`,
    goldGained: bonusGold,
    lootArtifact: loot,
  };
}

export function findNearestInteraction(
  pos: { x: number; y: number },
  activeNpcIds: NpcId[],
  unlockedDoorIds: string[],
  quests: Record<string, Quest>,
  discoveredSpotIds: string[] = [],
  runExplorationEvents?: Record<string, RunMysterySpotAssignment>,
): NearbyTarget | null {
  const candidates: NearbyTarget[] = [];

  for (const npcId of activeNpcIds) {
    const npc = NPCS[npcId];
    const dist = Math.hypot(pos.x - npc.spawnPosition.x, pos.y - npc.spawnPosition.y);
    if (dist <= 0.082) {
      const quest = quests[npc.questId];
      const suffix =
        quest?.status === 'ready-to-turn-in'
          ? ' (Entregar Quest)'
          : quest?.status === 'available'
            ? ' (Nova Quest)'
            : npc.isMerchant
              ? ' (Conversar / Loja)'
              : '';
      candidates.push({
        kind: 'npc',
        id: npcId,
        label: `Falar com ${npc.name}${suffix}`,
        distance: dist,
      });
    }
  }

  for (const item of getVisibleInteractables(
    activeNpcIds,
    quests,
    discoveredSpotIds,
    runExplorationEvents,
  )) {
    const dist = Math.hypot(pos.x - item.position.x, pos.y - item.position.y);
    if (dist <= item.radius + 0.025) {
      candidates.push({
        kind: 'interactable',
        id: item.id,
        interactable: item,
        label: item.promptLabel,
        distance: dist,
      });
    }
  }

  for (const door of MAP_DOORS) {
    if (unlockedDoorIds.includes(door.id)) continue;
    const dist = Math.hypot(pos.x - door.position.x, pos.y - door.position.y);
    if (dist <= 0.068) {
      candidates.push({
        kind: 'locked-door',
        id: door.id,
        door,
        label: `Inspecionar ${door.name} (Trancada)`,
        distance: dist,
      });
    }
  }

  candidates.sort((a, b) => a.distance - b.distance);
  return candidates[0] ?? null;
}

export function getNextPendingCrossTalkForNpc(
  npcId: NpcId,
  activeNpcIds: [NpcId, NpcId, NpcId],
  triggeredCrossTalks: string[],
) {
  for (const otherId of activeNpcIds) {
    if (otherId === npcId) continue;
    const pairKey = makeCrossTalkPairKey(npcId, otherId);
    if (!triggeredCrossTalks.includes(pairKey)) {
      const entry = getCrossTalk(npcId, otherId);
      if (entry) return entry;
    }
  }
  return null;
}

// ----------------------------------------------------------------------------
// 4. RECOMPENSA & DESFECHO DE QUEST (FULL / PARTIAL / FAILED + SMART-MATCH)
// ----------------------------------------------------------------------------
export interface QuestRewardOutcome {
  npcId: NpcId;
  questTitle: string;
  outcome: QuestOutcome;
  goldGained: number;
  baseGold: number;
  bossBonusGold: number;
  bonusConsumableName?: string;
  activeSkillId: string | null;
  passiveSkillId: string | null;
  primaryArtifact: Artifact | null;
  offHandPair: Artifact | null;
  smartMatchReason: string;
  newClassId: Player['classId'];
  bossChargeAdded: boolean;
}

export function applyQuestOutcome(
  save: SaveState,
  npcId: NpcId,
  outcome: QuestOutcome,
  rng: () => number = Math.random,
): QuestRewardOutcome {
  const npc = NPCS[npcId];
  const quest = save.quests[npc.questId];
  const player = save.player;
  const goldRange: [number, number] = quest?.rewardGoldRange ?? [200, 300];
  const rolledGold = rollQuestGold(goldRange, rng);

  // Caso 1: FALHA (0 G, sem artefato, sem skills, +1 afinidade mínima, +1 carga Pressão Boss)
  if (outcome === 'failed') {
    player.affinities[npc.primaryAffinity] += 1;
    player.classId = resolveDynamicClass(player.affinities, save.activeNpcIds);
    if (quest) {
      quest.status = 'failed';
      quest.earnedGold = 0;
      quest.bonusGold = 0;
    }
    return {
      npcId,
      questTitle: quest?.title ?? npc.name,
      outcome: 'failed',
      goldGained: 0,
      baseGold: 0,
      bossBonusGold: 0,
      activeSkillId: null,
      passiveSkillId: null,
      primaryArtifact: null,
      offHandPair: null,
      smartMatchReason: 'Quest falhou — Boss inicia o combate com +1 carga de Pressão da Entrevista.',
      newClassId: player.classId,
      bossChargeAdded: true,
    };
  }

  // Caso 2: CUMPRIMENTO PARCIAL (Protótipo +0.5 peso, só Passiva, 50% Gold sem bônus)
  if (outcome === 'completed_partial') {
    player.affinities[npc.primaryAffinity] += 1;
    if (npc.secondaryAffinity) {
      player.affinities[npc.secondaryAffinity] += 1;
    }
    player.classId = resolveDynamicClass(player.affinities, save.activeNpcIds);

    const { passive } = getNpcSkillPair(npcId);
    if (!player.skills.includes(passive.id)) player.skills.push(passive.id);

    const hasDualWield = hasDualWieldSkill(player.skills);
    const match = smartMatchArtifactReward(
      npcId,
      player.classId,
      player.equipment,
      hasDualWield,
      player.artifactsCollected,
    );
    const prototype = createPrototypeArtifact(match.primary);
    const prevProtoSlot = player.equipment[prototype.slot as EquipSlot];
    if (prevProtoSlot && prevProtoSlot.id !== prototype.id) {
      addToGearStash(player, prevProtoSlot);
    }
    player.equipment[prototype.slot as EquipSlot] = prototype;
    if (!player.artifactsCollected.includes(prototype.id)) {
      player.artifactsCollected.push(prototype.id);
    }

    const baseGold = Math.round(rolledGold * 0.5);
    player.gold += baseGold;

    let bonusConsumableName: string | undefined;
    if (npcId === 'cida') {
      const existing = player.inventory.find((i) => i.itemId === 'item-cafe-expresso');
      if (existing) existing.quantity += 1;
      else player.inventory.push({ itemId: 'item-cafe-expresso', quantity: 1 });
      bonusConsumableName = 'Café Coado da Recepção (grátis)';
    }

    if (quest) {
      quest.status = 'completed_partial';
      quest.earnedGold = baseGold;
      quest.bonusGold = 0;
      quest.objectives.forEach((o) => {
        o.completed = true;
      });
    }

    const finishedCount = save.activeNpcIds.filter((id) => {
      const st = save.quests[NPCS[id].questId]?.status;
      return (
        st === 'completed_full' ||
        st === 'completed_mvp' ||
        st === 'completed_partial' ||
        st === 'completed'
      );
    }).length;
    player.level = Math.min(4, 1 + finishedCount);

    const effective = computeEffectivePlayerStats(player);
    player.hp = Math.min(effective.maxHp, player.hp + Math.round(effective.maxHp * 0.35));
    player.mp = Math.min(effective.maxMp, player.mp + Math.round(effective.maxMp * 0.35));

    return {
      npcId,
      questTitle: quest?.title ?? npc.name,
      outcome: 'completed_partial',
      goldGained: baseGold,
      baseGold,
      bossBonusGold: 0,
      bonusConsumableName,
      activeSkillId: null,
      passiveSkillId: passive.id,
      primaryArtifact: prototype,
      offHandPair: null,
      smartMatchReason: 'Protótipo (1/3 etapas) — +0.5 peso no Boss e Skill Passiva.',
      newClassId: player.classId,
      bossChargeAdded: false,
    };
  }

  // Caso 2B: MVP (2/3 etapas concluídas — Artefato MVP 80% +0.8 peso, Ativa + Passiva, 85% Gold)
  if (outcome === 'completed_mvp') {
    player.affinities[npc.primaryAffinity] += 2;
    if (npc.secondaryAffinity) {
      player.affinities[npc.secondaryAffinity] += 1;
    }
    player.classId = resolveDynamicClass(player.affinities, save.activeNpcIds);

    const { active, passive } = getNpcSkillPair(npcId);
    if (!player.skills.includes(active.id)) player.skills.push(active.id);
    if (!player.skills.includes(passive.id)) player.skills.push(passive.id);

    const hasDualWield = hasDualWieldSkill(player.skills);
    const match = smartMatchArtifactReward(
      npcId,
      player.classId,
      player.equipment,
      hasDualWield,
      player.artifactsCollected,
    );
    const mvpArtifact = createMvpArtifact(match.primary);
    const prevMvpSlot = player.equipment[mvpArtifact.slot as EquipSlot];
    if (prevMvpSlot && prevMvpSlot.id !== mvpArtifact.id) {
      addToGearStash(player, prevMvpSlot);
    }
    player.equipment[mvpArtifact.slot as EquipSlot] = mvpArtifact;
    if (!player.artifactsCollected.includes(mvpArtifact.id)) {
      player.artifactsCollected.push(mvpArtifact.id);
    }

    const baseGold = Math.round(rolledGold * 0.85);
    player.gold += baseGold;

    let bonusConsumableName: string | undefined;
    if (npcId === 'cida') {
      const existing = player.inventory.find((i) => i.itemId === 'item-cafe-expresso');
      if (existing) existing.quantity += 1;
      else player.inventory.push({ itemId: 'item-cafe-expresso', quantity: 1 });
      bonusConsumableName = 'Café Coado da Recepção (cortesia MVP da Dona Cida)';
    }

    if (quest) {
      quest.status = 'completed_mvp';
      quest.earnedGold = baseGold;
      quest.bonusGold = 0;
      quest.objectives.forEach((o) => {
        o.completed = true;
      });
    }

    const finishedCount = save.activeNpcIds.filter((id) => {
      const st = save.quests[NPCS[id].questId]?.status;
      return (
        st === 'completed_full' ||
        st === 'completed_mvp' ||
        st === 'completed_partial' ||
        st === 'completed'
      );
    }).length;
    player.level = Math.min(4, 1 + finishedCount);

    const effective = computeEffectivePlayerStats(player);
    player.hp = Math.min(effective.maxHp, player.hp + Math.round(effective.maxHp * 0.65));
    player.mp = Math.min(effective.maxMp, player.mp + Math.round(effective.maxMp * 0.65));

    return {
      npcId,
      questTitle: quest?.title ?? npc.name,
      outcome: 'completed_mvp',
      goldGained: baseGold,
      baseGold,
      bossBonusGold: 0,
      bonusConsumableName,
      activeSkillId: active.id,
      passiveSkillId: passive.id,
      primaryArtifact: mvpArtifact,
      offHandPair: null,
      smartMatchReason: 'Entrega MVP (2/3 etapas) — Artefato MVP (80% atributos + passiva · +0.8 peso no Boss) e Skills Ativa + Passiva!',
      newClassId: player.classId,
      bossChargeAdded: false,
    };
  }

  // Caso 3: SUCESSO TOTAL (3/3 — Artefato Lendário +1.0 peso, Ativa + Passiva, 100% Gold + 50 G se impressionou Boss)
  player.affinities[npc.primaryAffinity] += 2;
  if (npc.secondaryAffinity) {
    player.affinities[npc.secondaryAffinity] += 1;
  }
  player.classId = resolveDynamicClass(player.affinities, save.activeNpcIds);

  const { active, passive } = getNpcSkillPair(npcId);
  if (!player.skills.includes(active.id)) player.skills.push(active.id);
  if (!player.skills.includes(passive.id)) player.skills.push(passive.id);

  const hasDualWield = hasDualWieldSkill(player.skills);
  const match = smartMatchArtifactReward(
    npcId,
    player.classId,
    player.equipment,
    hasDualWield,
    player.artifactsCollected,
  );

  const legendaryPrimary: Artifact = { ...match.primary, difficultyWeight: 1.0 };
  const prevMainSlot = player.equipment[legendaryPrimary.slot as EquipSlot];
  if (prevMainSlot && prevMainSlot.id !== legendaryPrimary.id) {
    addToGearStash(player, prevMainSlot);
  }
  player.equipment[legendaryPrimary.slot as EquipSlot] = legendaryPrimary;
  if (!player.artifactsCollected.includes(legendaryPrimary.id)) {
    player.artifactsCollected.push(legendaryPrimary.id);
  }

  let offHandPair: Artifact | null = null;
  if (match.offHandPair) {
    offHandPair = { ...match.offHandPair, difficultyWeight: 1.0 };
    const prevOffHand = player.equipment.offHand;
    if (prevOffHand && prevOffHand.id !== offHandPair.id) {
      addToGearStash(player, prevOffHand);
    }
    player.equipment.offHand = offHandPair;
    if (!player.artifactsCollected.includes(offHandPair.id)) {
      player.artifactsCollected.push(offHandPair.id);
    }
  }

  const baseGold = rolledGold;
  const bossBonusGold = quest?.bossImpressed ? BOSS_IMPRESS_BONUS_GOLD : 0;
  const goldGained = baseGold + bossBonusGold;
  player.gold += goldGained;

  let bonusConsumableName: string | undefined;
  if (npcId === 'cida') {
    const existing = player.inventory.find((i) => i.itemId === 'item-pao-de-queijo');
    if (existing) existing.quantity += 1;
    else player.inventory.push({ itemId: 'item-pao-de-queijo', quantity: 1 });
    bonusConsumableName = 'Pão de Queijo Encantado (cortesia da Dona Cida)';
  }

  if (quest) {
    quest.status = 'completed_full';
    quest.earnedGold = baseGold;
    quest.bonusGold = bossBonusGold;
    quest.objectives.forEach((o) => {
      o.completed = true;
    });
  }

  const finishedCount = save.activeNpcIds.filter((id) => {
    const st = save.quests[NPCS[id].questId]?.status;
    return (
      st === 'completed_full' ||
      st === 'completed_mvp' ||
      st === 'completed_partial' ||
      st === 'completed'
    );
  }).length;
  player.level = Math.min(4, 1 + finishedCount);

  const effective = computeEffectivePlayerStats(player);
  player.hp = effective.maxHp;
  player.mp = effective.maxMp;

  return {
    npcId,
    questTitle: quest?.title ?? npc.name,
    outcome: 'completed_full',
    goldGained,
    baseGold,
    bossBonusGold,
    bonusConsumableName,
    activeSkillId: active.id,
    passiveSkillId: passive.id,
    primaryArtifact: legendaryPrimary,
    offHandPair,
    smartMatchReason: match.reason,
    newClassId: player.classId,
    bossChargeAdded: false,
  };
}

export function applyQuestCompletionRewards(
  save: SaveState,
  npcId: NpcId,
  rng: () => number = Math.random,
): QuestRewardOutcome {
  return applyQuestOutcome(save, npcId, 'completed_full', rng);
}

// ----------------------------------------------------------------------------
// 5. MOTOR DE COMBATE EM TURNOS (FINAL FANTASY STYLE + LIMIT BREAK)
// ----------------------------------------------------------------------------
export interface TimedEffect {
  id: string;
  label: string;
  kind: 'buff' | 'debuff';
  turnsRemaining: number;
  atkPct?: number;
  magPct?: number;
  defPct?: number;
  spdPct?: number;
  dotDamage?: number;
  shieldReductionPct?: number;
}

export interface CombatLogEntry {
  id: number;
  actor: 'player' | 'boss' | 'system';
  text: string;
}

export interface CombatActionResult {
  actor: 'player' | 'boss';
  animTrack: CombatAnimTrack;
  targetAnimTrack?: CombatAnimTrack;
  totalDamage: number;
  healHp: number;
  healMp: number;
  mpDrained?: number;
  isCrit: boolean;
  wasDodged: boolean;
  isLimitBreak: boolean;
  bossExpression?: BossExpression;
  bossQuote?: string;
  summaryText: string;
  hitCount: number;
}

export interface CombatState {
  turnNumber: number;
  phase: 'player-turn' | 'animating' | 'boss-turn' | 'victory' | 'defeat';
  artifactsCount: 0 | 1 | 2 | 3;
  artifactWeight: number; // contínuo 0.0 .. 3.0 (1.0 lendário, 0.5 protótipo)
  bossFailedCharges: number; // +1 carga por quest falhada na run
  difficultyLabel: string;
  bossStats: StatBlock;
  bossHp: number;
  bossMp: number;
  bossLimitGauge: number; // 0..100
  bossExpression: BossExpression;
  bossQuote: string;
  bossEffects: TimedEffect[];
  lastBossMoveId?: string;
  bossPhaseTwoTriggered: boolean;
  playerDefending: boolean;
  consecutiveDefends: number;
  playerActionHistory: PlayerCombatActionTag[];
  playerEffects: TimedEffect[];
  skillCooldowns: Record<string, number>;
  echoReviveAvailable: boolean;
  firstStrikeShieldUsed: boolean;
  triggeredHalfHpBark: boolean;
  log: CombatLogEntry[];
  nextLogId: number;
}

export function getEffectiveArtifactWeightForBoss(player: Player): number {
  // Soma peso por NPC distinto: 1.0 para Lendário, 0.8 para MVP, 0.5 para Protótipo
  const weightsByNpc = new Map<NpcId, number>();
  for (const artId of player.artifactsCollected) {
    const isProto = artId.endsWith('-prototype');
    const isMvp = artId.endsWith('-mvp');
    const baseId = artId
      .replace(/-prototype$/, '')
      .replace(/-mvp$/, '')
      .replace(/-pair$/, '');
    const art = ARTIFACTS[baseId];
    if (!art) continue;
    const weight = isProto ? 0.5 : isMvp ? 0.8 : 1.0;
    const prev = weightsByNpc.get(art.npcId) ?? 0;
    if (weight > prev) {
      weightsByNpc.set(art.npcId, weight);
    }
  }
  let total = 0;
  for (const w of weightsByNpc.values()) total += w;
  return Math.max(0, Math.min(3, Math.round(total * 10) / 10));
}

export function getEffectiveArtifactCountForBoss(player: Player): 0 | 1 | 2 | 3 {
  return Math.max(
    0,
    Math.min(3, Math.floor(getEffectiveArtifactWeightForBoss(player))),
  ) as 0 | 1 | 2 | 3;
}

export function createInitialCombatState(
  player: Player,
  failedQuestsCount = 0,
): CombatState {
  const artifactWeight = getEffectiveArtifactWeightForBoss(player);
  const artifactsCount = Math.max(0, Math.min(3, Math.floor(artifactWeight))) as 0 | 1 | 2 | 3;
  const bossStats = getScaledBossStats(artifactWeight);
  const scale = getBossDifficultyScale(artifactWeight);

  const effective = computeEffectivePlayerStats(player);
  player.hp = Math.min(effective.maxHp, Math.max(player.hp, Math.round(effective.maxHp * 0.6)));
  player.mp = Math.min(effective.maxMp, Math.max(player.mp, Math.round(effective.maxMp * 0.6)));

  // Acessório da Bia inicia combate com +25% de Pressão da Entrevista
  if (player.equipment.accessory?.id === 'art-bia-accessory') {
    player.limitGauge = Math.max(player.limitGauge, 25);
  }

  const safeFails = Math.max(0, Math.floor(failedQuestsCount));
  const initialBossLimit = Math.min(100, safeFails * 25);
  const initialExpression: BossExpression =
    safeFails >= 2
      ? 7
      : safeFails === 1
        ? 2
        : artifactWeight === 0
          ? 9
          : artifactWeight >= 3
            ? 10
            : 1;

  const initialLog: CombatLogEntry[] = [
    {
      id: 1,
      actor: 'system',
      text: `Entrevista Técnica iniciada! Dificuldade: ${scale.label}.`,
    },
  ];
  if (safeFails > 0) {
    initialLog.push({
      id: 2,
      actor: 'boss',
      text: `Penalidade de ${safeFails} quest(s) falhada(s): Janyel inicia com +${safeFails} carga(s) (${initialBossLimit}%) na Pressão da Entrevista!`,
    });
  }

  return {
    turnNumber: 1,
    phase: 'player-turn',
    artifactsCount,
    artifactWeight,
    bossFailedCharges: safeFails,
    difficultyLabel: scale.label,
    bossStats,
    bossHp: bossStats.maxHp,
    bossMp: bossStats.maxMp,
    bossLimitGauge: initialBossLimit,
    bossExpression: initialExpression,
    bossQuote:
      safeFails > 0
        ? 'Você deixou alguns problemas mal resolvidos lá fora... vamos ver se compensa em combate.'
        : scale.warningText,
    bossEffects: [],
    bossPhaseTwoTriggered: false,
    playerDefending: false,
    consecutiveDefends: 0,
    playerActionHistory: [],
    playerEffects: [],
    skillCooldowns: {},
    echoReviveAvailable: player.skills.includes('passive-echo-past'),
    firstStrikeShieldUsed: false,
    triggeredHalfHpBark: false,
    log: initialLog,
    nextLogId: initialLog.length + 1,
  };
}

function recordPlayerAction(combat: CombatState, tag: PlayerCombatActionTag) {
  combat.playerActionHistory.push(tag);
  if (combat.playerActionHistory.length > 8) {
    combat.playerActionHistory.shift();
  }
  combat.consecutiveDefends = tag === 'defend' ? combat.consecutiveDefends + 1 : 0;
}

function getCombatPlayerModifiers(effects: TimedEffect[]): CombatStatModifiers {
  return effects.reduce<CombatStatModifiers>(
    (acc, ef) => ({
      atkPct: (acc.atkPct ?? 0) + (ef.atkPct ?? 0),
      magPct: (acc.magPct ?? 0) + (ef.magPct ?? 0),
      defPct: (acc.defPct ?? 0) + (ef.defPct ?? 0),
      spdPct: (acc.spdPct ?? 0) + (ef.spdPct ?? 0),
    }),
    {},
  );
}

function addCombatLog(combat: CombatState, actor: CombatLogEntry['actor'], text: string) {
  combat.log.push({ id: combat.nextLogId++, actor, text });
  if (combat.log.length > 24) {
    combat.log.splice(0, combat.log.length - 24);
  }
}

function gainPlayerLimit(player: Player, amount: number) {
  const hasOverclockPassive = player.skills.includes('passive-creative-overclock');
  const mult = hasOverclockPassive ? 1.35 : 1.0;
  const blessingBonus = hasBlessingOrCursePassive(player, 'bless-limit-catalyst') ? 6 : 0;
  const cursePenalty = hasBlessingOrCursePassive(player, 'curse-endless-meeting') ? -4 : 0;
  const adjusted = Math.max(2, amount + blessingBonus + cursePenalty);
  player.limitGauge = Math.min(100, Math.round(player.limitGauge + adjusted * mult));
}

function getBossShieldMultiplier(combat: CombatState, pierceShield = false): number {
  const shield = combat.bossEffects.find((e) => e.shieldReductionPct && e.shieldReductionPct > 0);
  if (!shield || pierceShield) return 1.0;
  return 1 - (shield.shieldReductionPct ?? 0) / 100;
}

function checkBossHalfHpBark(combat: CombatState, playerName: string) {
  if (!combat.triggeredHalfHpBark && combat.bossHp > 0 && combat.bossHp <= combat.bossStats.maxHp * 0.5) {
    combat.triggeredHalfHpBark = true;
    combat.bossExpression = COMBAT_TRIGGERS.bossHalfHp.expression;
    combat.bossQuote = interpolateDialogue(COMBAT_TRIGGERS.bossHalfHp.quote, playerName);
    addCombatLog(combat, 'boss', `Janyel: "${combat.bossQuote}"`);
  }
}

function tickPlayerStartOfTurnCooldowns(combat: CombatState, extraReduction = 0) {
  for (const key of Object.keys(combat.skillCooldowns)) {
    combat.skillCooldowns[key] = Math.max(0, combat.skillCooldowns[key] - (1 + extraReduction));
  }
}

function applyEndOfPlayerTurnPassives(combat: CombatState, player: Player) {
  const stats = computeEffectivePlayerStats(player, getCombatPlayerModifiers(combat.playerEffects));
  // Passiva Dona Cida: regenera 6% HP e 5 MP por turno
  if (player.skills.includes('passive-coffee-break') && player.hp > 0) {
    const healHp = Math.round(stats.maxHp * 0.06);
    player.hp = Math.min(stats.maxHp, player.hp + healHp);
    player.mp = Math.min(stats.maxMp, player.mp + 5);
  }

  // Passivas de Bênçãos & Maldições de final de turno
  if (player.hp > 0 && hasBlessingOrCursePassive(player, 'bless-coffee-regen')) {
    player.hp = Math.min(stats.maxHp, player.hp + 10);
  }
  if (player.hp > 0 && hasBlessingOrCursePassive(player, 'bless-arcane-flow')) {
    player.mp = Math.min(stats.maxMp, player.mp + 6);
  }
  if (player.hp > 0 && hasBlessingOrCursePassive(player, 'curse-mp-leak')) {
    player.mp = Math.max(0, player.mp - 4);
  }
  if (player.hp > 0 && hasBlessingOrCursePassive(player, 'curse-burnout-echo')) {
    player.hp = Math.max(1, player.hp - 8);
    addCombatLog(combat, 'system', 'Maldição do Ticket Fantasma causou 8 de desgaste.');
  }

  // Burnout DOT (Avental da Dona Cida dá imunidade; Bênção Foco Zen reduz 50%)
  const immuneBurnout = player.equipment.armor?.id === 'art-cida-armor';
  const ironFocus = hasBlessingOrCursePassive(player, 'bless-iron-focus');
  for (const ef of combat.playerEffects) {
    if (ef.dotDamage && !immuneBurnout) {
      const dmg = ironFocus ? Math.max(1, Math.round(ef.dotDamage * 0.5)) : ef.dotDamage;
      player.hp = Math.max(1, player.hp - dmg);
      addCombatLog(combat, 'system', `${ef.label} causou ${dmg} de desgaste.`);
    }
    ef.turnsRemaining -= 1;
  }
  combat.playerEffects = combat.playerEffects.filter((e) => e.turnsRemaining > 0);
}

export function executePlayerBasicAttack(
  combat: CombatState,
  player: Player,
  rng: () => number = Math.random,
): CombatActionResult {
  combat.playerDefending = false;
  recordPlayerAction(combat, 'attack');
  tickPlayerStartOfTurnCooldowns(combat);

  const cls = CLASSES[player.classId];
  const stats = computeEffectivePlayerStats(player, getCombatPlayerModifiers(combat.playerEffects));
  const isMagicClass = cls.preferredAnim === 'magicCast';
  const attackStat = isMagicClass ? stats.mag : stats.atk;
  const hasDualWieldBonus =
    hasDualWieldSkill(player.skills) &&
    player.equipment.offHand !== null &&
    player.equipment.offHand.weaponStyle === 'one-handed';

  const hits = hasDualWieldBonus ? 2 : 1;
  let totalDamage = 0;
  let anyCrit = false;

  for (let i = 0; i < hits; i++) {
    const variance = 0.92 + rng() * 0.16;
    const critChance = stats.crit / 100;
    const isCrit = rng() < critChance;
    if (isCrit) anyCrit = true;

    const critBonusBless = hasBlessingOrCursePassive(player, 'bless-crit-surge') ? 0.15 : 0;
    const critMult =
      (player.equipment.gloves?.id === 'art-henrique-gloves' ? 1.75 : 1.55) + critBonusBless;
    const raw =
      (attackStat * 1.48 - combat.bossStats.def * 0.42) *
      (i === 1 ? 0.65 : 1.0) *
      variance *
      (isCrit ? critMult : 1.0);
    const shielded = raw * getBossShieldMultiplier(combat, false);
    totalDamage += Math.max(12, Math.round(shielded));
  }

  combat.bossHp = Math.max(0, combat.bossHp - totalDamage);
  const limitGain = anyCrit ? 22 : 16;
  gainPlayerLimit(player, limitGain + (player.equipment.mainHand?.id === 'art-valdir-blade' ? 5 : 0));
  combat.bossLimitGauge = Math.min(100, combat.bossLimitGauge + 14);

  if (anyCrit && player.skills.includes('passive-sprint-shout')) {
    tickPlayerStartOfTurnCooldowns(combat, 0); // reduz 1 turno de cooldown ao critar
  }

  // Drenagem de MP das Luvas Etéreas em ataque mágico
  if (isMagicClass && player.equipment.gloves?.id === 'art-espectro-gloves') {
    const drainMp = Math.round(totalDamage * 0.15);
    player.mp = Math.min(stats.maxMp, player.mp + drainMp);
  }

  const label = hasDualWieldBonus ? 'Ataque Duplo' : 'Ataque Tático';
  const summaryText = `${player.name} usou ${label}${anyCrit ? ' (CRÍTICO!)' : ''} causando ${totalDamage} de dano!`;
  addCombatLog(combat, 'player', summaryText);
  checkBossHalfHpBark(combat, player.name);

  if (combat.bossHp <= 0) {
    combat.phase = 'victory';
  } else {
    applyEndOfPlayerTurnPassives(combat, player);
  }

  return {
    actor: 'player',
    animTrack: cls.preferredAnim,
    targetAnimTrack: combat.bossHp <= 0 ? 'defeated' : 'hurt',
    totalDamage,
    healHp: 0,
    healMp: 0,
    isCrit: anyCrit,
    wasDodged: false,
    isLimitBreak: false,
    bossExpression: combat.bossHp <= 0 ? 6 : 2,
    summaryText,
    hitCount: hits,
  };
}

export function executePlayerSkill(
  combat: CombatState,
  player: Player,
  skillId: string,
  rng: () => number = Math.random,
): CombatActionResult {
  const skill = SKILLS[skillId];
  if (!skill || skill.kind !== 'active') {
    return executePlayerBasicAttack(combat, player, rng);
  }

  combat.playerDefending = false;
  tickPlayerStartOfTurnCooldowns(combat);

  const stats = computeEffectivePlayerStats(player, getCombatPlayerModifiers(combat.playerEffects));
  const mpDiscount =
    skill.affinity === 'magic' && player.equipment.mainHand?.id === 'art-kael-staff'
      ? 0.85
      : 1.0;
  const finalMpCost = Math.max(1, Math.round(skill.mpCost * mpDiscount));

  if (player.mp < finalMpCost || (combat.skillCooldowns[skillId] ?? 0) > 0) {
    return executePlayerBasicAttack(combat, player, rng);
  }

  player.mp -= finalMpCost;
  combat.skillCooldowns[skillId] = skill.cooldownTurns;
  recordPlayerAction(combat, skill.affinity === 'magic' ? 'skill-magic' : 'skill-physical');

  // --- SKILLS DE SUPORTE ---
  if (skillId === 'skill-coffee-break') {
    const healBonus = player.equipment.offHand?.id === 'art-cida-thermos' ? 1.3 : 1.0;
    const healHp = Math.round(stats.maxHp * 0.45 * healBonus);
    const healMp = 25 + (player.equipment.boots?.id === 'art-cida-boots' ? 8 : 0);
    player.hp = Math.min(stats.maxHp, player.hp + healHp);
    player.mp = Math.min(stats.maxMp, player.mp + healMp);
    combat.playerEffects = combat.playerEffects.filter((e) => e.kind !== 'debuff');
    gainPlayerLimit(player, 14);

    const summaryText = `${player.name} ativou Pausa pro Café! +${healHp} HP, +${healMp} MP e debuffs limpos.`;
    addCombatLog(combat, 'player', summaryText);
    applyEndOfPlayerTurnPassives(combat, player);

    return {
      actor: 'player',
      animTrack: 'defend',
      totalDamage: 0,
      healHp,
      healMp,
      isCrit: false,
      wasDodged: false,
      isLimitBreak: false,
      summaryText,
      hitCount: 1,
    };
  }

  if (skillId === 'skill-sprint-shout') {
    const extraTurn = player.equipment.armor?.id === 'art-helena-armor' ? 1 : 0;
    combat.playerEffects.push({
      id: 'buff-sprint-shout',
      label: 'Grito de Sprint (+30% ATK/MAG/SPD)',
      kind: 'buff',
      turnsRemaining: 3 + extraTurn,
      atkPct: 30,
      magPct: 30,
      spdPct: 30,
    });
    gainPlayerLimit(player, 20);

    const summaryText = `${player.name} lançou Grito de Sprint! +30% ATK/MAG/SPD e +20% Pressão.`;
    addCombatLog(combat, 'player', summaryText);
    applyEndOfPlayerTurnPassives(combat, player);

    return {
      actor: 'player',
      animTrack: 'defend',
      totalDamage: 0,
      healHp: 0,
      healMp: 0,
      isCrit: false,
      wasDodged: false,
      isLimitBreak: false,
      summaryText,
      hitCount: 1,
    };
  }

  // --- SKILLS OFENSIVAS ---
  const hits = skill.hitCount ?? 1;
  const usesMagic = skill.affinity === 'magic';
  const usesHybridMax = skillId === 'skill-creative-overclock';
  const baseStat = usesHybridMax
    ? Math.max(stats.atk, stats.mag)
    : usesMagic
      ? stats.mag
      : stats.atk;

  const pierceShield =
    skillId === 'skill-echo-past' ||
    (skillId === 'skill-triple-arrow' && player.equipment.mainHand?.id === 'art-khajiit-bow');
  const ignoreDefPct =
    skillId === 'skill-two-handed'
      ? 0.3 + (player.equipment.mainHand?.id === 'art-henrique-greatsword' ? 0.2 : 0)
      : usesMagic && player.equipment.offHand?.id === 'art-espectro-grimoire'
        ? 0.25
        : 0;

  const sprintActive = combat.playerEffects.some((e) => e.id === 'buff-sprint-shout');
  const helenaSwordBonus =
    sprintActive && player.equipment.mainHand?.id === 'art-helena-sword' ? 1.15 : 1.0;

  let totalDamage = 0;
  let anyCrit = false;

  for (let i = 0; i < hits; i++) {
    const variance = 0.94 + rng() * 0.14;
    const guaranteedCrit = skillId === 'skill-creative-overclock' && player.limitGauge >= 50;
    const bonusCrit = skillId === 'skill-triple-arrow' ? 15 : 0;
    const isCrit = guaranteedCrit || rng() < (stats.crit + bonusCrit) / 100;
    if (isCrit) anyCrit = true;

    const effectiveBossDef = combat.bossStats.def * (1 - ignoreDefPct);
    const critBonusBless = hasBlessingOrCursePassive(player, 'bless-crit-surge') ? 0.15 : 0;
    const impostorPenalty = hasBlessingOrCursePassive(player, 'curse-impostor-fog') ? 0.9 : 1.0;
    const raw =
      (baseStat * 1.55 * skill.powerMultiplier - effectiveBossDef * 0.38) *
      helenaSwordBonus *
      impostorPenalty *
      variance *
      (isCrit ? 1.6 + critBonusBless : 1.0);
    totalDamage += Math.max(18, Math.round(raw * getBossShieldMultiplier(combat, pierceShield)));
  }

  // Passiva Dual Cast (Kael): 25% (+10% com luvas do Kael) de disparar eco +50% dano em magias
  let triggeredEcho = false;
  if (usesMagic && player.skills.includes('passive-dual-cast')) {
    const echoChance = 0.25 + (player.equipment.gloves?.id === 'art-kael-gloves' ? 0.1 : 0);
    if (rng() < echoChance) {
      triggeredEcho = true;
      totalDamage += Math.round(totalDamage * 0.5);
    }
  }

  // Eco do Passado aplica debuff no Boss
  if (skillId === 'skill-echo-past') {
    combat.bossEffects.push({
      id: 'debuff-echo-weaken',
      label: 'Eco do Passado (-20% ATK/MAG)',
      kind: 'debuff',
      turnsRemaining: 2,
      atkPct: -20,
      magPct: -20,
    });
  }

  combat.bossHp = Math.max(0, combat.bossHp - totalDamage);
  const extraLimit = skillId === 'skill-dual-wield' ? 15 : 0;
  gainPlayerLimit(player, 20 + extraLimit);
  combat.bossLimitGauge = Math.min(100, combat.bossLimitGauge + 18);

  const summaryText = `${player.name} usou ${skill.name}${triggeredEcho ? ' + Eco Dual Cast' : ''}${anyCrit ? ' (CRÍTICO!)' : ''}: ${totalDamage} de dano!`;
  addCombatLog(combat, 'player', summaryText);
  checkBossHalfHpBark(combat, player.name);

  if (combat.bossHp <= 0) {
    combat.phase = 'victory';
  } else {
    applyEndOfPlayerTurnPassives(combat, player);
  }

  return {
    actor: 'player',
    animTrack: skill.animTrack ?? CLASSES[player.classId].preferredAnim,
    targetAnimTrack: combat.bossHp <= 0 ? 'defeated' : 'hurt',
    totalDamage,
    healHp: 0,
    healMp: 0,
    isCrit: anyCrit,
    wasDodged: false,
    isLimitBreak: false,
    bossExpression: combat.bossHp <= 0 ? 6 : 3,
    summaryText,
    hitCount: hits + (triggeredEcho ? 1 : 0),
  };
}

export function executePlayerDefend(combat: CombatState, player: Player): CombatActionResult {
  tickPlayerStartOfTurnCooldowns(combat);
  combat.playerDefending = true;
  recordPlayerAction(combat, 'defend');
  const stats = computeEffectivePlayerStats(player, getCombatPlayerModifiers(combat.playerEffects));
  const mpRecover = 14 + (player.equipment.boots?.id === 'art-cida-boots' ? 8 : 0);
  player.mp = Math.min(stats.maxMp, player.mp + mpRecover);
  gainPlayerLimit(player, 18);

  const summaryText = `${player.name} assumiu Postura Defensiva (-50% dano recebido, +${mpRecover} MP, +Pressão).`;
  addCombatLog(combat, 'player', summaryText);
  applyEndOfPlayerTurnPassives(combat, player);

  return {
    actor: 'player',
    animTrack: 'defend',
    totalDamage: 0,
    healHp: 0,
    healMp: mpRecover,
    isCrit: false,
    wasDodged: false,
    isLimitBreak: false,
    summaryText,
    hitCount: 1,
  };
}

export function executePlayerLimitBreak(
  combat: CombatState,
  player: Player,
  rng: () => number = Math.random,
): CombatActionResult {
  if (player.limitGauge < 100) {
    return executePlayerBasicAttack(combat, player, rng);
  }

  combat.playerDefending = false;
  recordPlayerAction(combat, 'limit');
  tickPlayerStartOfTurnCooldowns(combat);
  player.limitGauge = 0;

  const stats = computeEffectivePlayerStats(player, getCombatPlayerModifiers(combat.playerEffects));
  const peakOffense = Math.max(stats.atk, stats.mag);
  const variance = 0.96 + rng() * 0.1;
  // Limit Break ignora escudo e causa dano massivo!
  const totalDamage = Math.max(
    65,
    Math.round((peakOffense * 3.4 - combat.bossStats.def * 0.25) * variance),
  );

  combat.bossHp = Math.max(0, combat.bossHp - totalDamage);
  combat.bossLimitGauge = Math.min(100, combat.bossLimitGauge + 22);
  combat.bossExpression = COMBAT_TRIGGERS.playerLimitUsed.expression;
  combat.bossQuote = interpolateDialogue(COMBAT_TRIGGERS.playerLimitUsed.quote, player.name);

  const summaryText = `LIMIT BREAK! ${player.name} desferiu CONTRAPROPOSTA IRRECUSÁVEL: ${totalDamage} de dano direto!`;
  addCombatLog(combat, 'player', summaryText);

  if (combat.bossHp <= 0) {
    combat.phase = 'victory';
  } else {
    applyEndOfPlayerTurnPassives(combat, player);
  }

  return {
    actor: 'player',
    animTrack: 'limitBreak',
    targetAnimTrack: combat.bossHp <= 0 ? 'defeated' : 'hurt',
    totalDamage,
    healHp: 0,
    healMp: 0,
    isCrit: true,
    wasDodged: false,
    isLimitBreak: true,
    bossExpression: combat.bossExpression,
    bossQuote: combat.bossQuote,
    summaryText,
    hitCount: 3,
  };
}

export function executePlayerUseItem(
  combat: CombatState,
  player: Player,
  itemId: string,
): CombatActionResult | null {
  const invEntry = player.inventory.find((i) => i.itemId === itemId && i.quantity > 0);
  const shopItem = SHOP_ITEM_MAP[itemId];
  if (!invEntry || !shopItem) return null;

  combat.playerDefending = false;
  recordPlayerAction(combat, 'item');
  tickPlayerStartOfTurnCooldowns(combat);

  invEntry.quantity -= 1;
  if (invEntry.quantity <= 0) {
    player.inventory = player.inventory.filter((i) => i.quantity > 0);
  }

  const stats = computeEffectivePlayerStats(player, getCombatPlayerModifiers(combat.playerEffects));
  const healBonus = player.equipment.offHand?.id === 'art-cida-thermos' ? 1.3 : 1.0;
  let healHp = 0;
  let healMp = 0;

  if (shopItem.effect.healHp) {
    healHp = Math.round(shopItem.effect.healHp * healBonus);
    player.hp = Math.min(stats.maxHp, player.hp + healHp);
  }
  if (shopItem.effect.healMp) {
    healMp = shopItem.effect.healMp;
    player.mp = Math.min(stats.maxMp, player.mp + healMp);
  }
  if (shopItem.effect.cureDebuffs) {
    combat.playerEffects = combat.playerEffects.filter((e) => e.kind !== 'debuff');
  }
  let purifiedCurseName: string | undefined;
  if (shopItem.effect.purifyCurse) {
    const removed = purifyPlayerCurse(player);
    if (removed) purifiedCurseName = removed.name;
  }
  if (shopItem.effect.limitGain) {
    gainPlayerLimit(player, shopItem.effect.limitGain);
  }
  if (
    shopItem.effect.tempAtkPct ||
    shopItem.effect.tempMagPct ||
    shopItem.effect.tempDefPct ||
    shopItem.effect.tempSpdPct
  ) {
    const extraTurn = player.equipment.armor?.id === 'art-helena-armor' ? 1 : 0;
    combat.playerEffects.push({
      id: `item-buff-${itemId}`,
      label: shopItem.name,
      kind: 'buff',
      turnsRemaining: (shopItem.effect.durationTurns ?? 2) + extraTurn,
      atkPct: shopItem.effect.tempAtkPct,
      magPct: shopItem.effect.tempMagPct,
      defPct: shopItem.effect.tempDefPct,
      spdPct: shopItem.effect.tempSpdPct,
    });
  }
  if (shopItem.effect.revive) {
    combat.echoReviveAvailable = true;
  }

  const parts: string[] = [];
  if (healHp > 0) parts.push(`+${healHp} HP`);
  if (healMp > 0) parts.push(`+${healMp} MP`);
  if (shopItem.effect.limitGain) parts.push(`+${shopItem.effect.limitGain}% Pressão`);
  if (shopItem.effect.cureDebuffs) parts.push('Debuffs removidos');
  if (purifiedCurseName) parts.push(`Purificou: ${purifiedCurseName}`);
  if (shopItem.effect.tempAtkPct || shopItem.effect.tempDefPct || shopItem.effect.tempMagPct) {
    parts.push('Buff aplicado');
  }

  const summaryText = `${player.name} usou ${shopItem.name} (${parts.join(' · ') || 'efeito ativado'}).`;
  addCombatLog(combat, 'player', summaryText);
  applyEndOfPlayerTurnPassives(combat, player);

  return {
    actor: 'player',
    animTrack: 'defend',
    totalDamage: 0,
    healHp,
    healMp,
    isCrit: false,
    wasDodged: false,
    isLimitBreak: false,
    summaryText,
    hitCount: 1,
  };
}

export function executeBossTurn(
  combat: CombatState,
  player: Player,
  rng: () => number = Math.random,
): CombatActionResult {
  // Atualiza efeitos do Boss
  for (const ef of combat.bossEffects) {
    ef.turnsRemaining -= 1;
  }
  combat.bossEffects = combat.bossEffects.filter((e) => e.turnsRemaining > 0);

  const playerStats = computeEffectivePlayerStats(
    player,
    getCombatPlayerModifiers(combat.playerEffects),
  );
  const bossHpRatio = combat.bossHp / Math.max(1, combat.bossStats.maxHp);

  // Fase 2 (<= 45% HP): Janyel entra em Arquitetura Crítica (+15% poder ofensivo e pressão acelerada)
  if (!combat.bossPhaseTwoTriggered && bossHpRatio <= 0.45 && combat.bossHp > 0) {
    combat.bossPhaseTwoTriggered = true;
    combat.bossLimitGauge = Math.min(100, combat.bossLimitGauge + 20);
    addCombatLog(
      combat,
      'boss',
      'FASE 2 ATIVADA! Janyel entrou em Modo Arquitetura Crítica (+15% poder ofensivo e ritmo acelerado)!',
    );
  }

  const bossHasShield = combat.bossEffects.some((e) => (e.shieldReductionPct ?? 0) > 0);
  const bossHasPowerBuff = combat.bossEffects.some(
    (e) => e.kind === 'buff' && ((e.atkPct ?? 0) > 0 || (e.magPct ?? 0) > 0),
  );
  const playerIsBuffed = combat.playerEffects.some((e) => e.kind === 'buff');
  const playerPrimaryStyle = CLASSES[player.classId]?.primaryAffinity ?? 'melee';

  const move: BossMove = selectAdaptiveBossMove(
    {
      bossHpRatio,
      bossMp: combat.bossMp,
      bossLimitGauge: combat.bossLimitGauge,
      bossHasShield,
      bossHasPowerBuff,
      playerHpRatio: player.hp / Math.max(1, playerStats.maxHp),
      playerMpRatio: player.mp / Math.max(1, playerStats.maxMp),
      playerIsBuffed,
      playerDefending: combat.playerDefending,
      consecutiveDefends: combat.consecutiveDefends,
      playerPrimaryStyle,
      playerRecentActions: combat.playerActionHistory,
      turnNumber: combat.turnNumber,
      lastMoveId: combat.lastBossMoveId,
    },
    rng,
  );

  combat.lastBossMoveId = move.id;
  combat.bossMp = Math.max(0, combat.bossMp - move.mpCost);
  combat.bossExpression = move.expression;
  combat.bossQuote = interpolateDialogue(move.quote, player.name);

  if (move.kind === 'limit-break') {
    combat.bossLimitGauge = 0;
  } else {
    const limitStep = combat.bossPhaseTwoTriggered ? 20 : 16;
    combat.bossLimitGauge = Math.min(100, combat.bossLimitGauge + limitStep);
  }

  // Move de buff defensivo / Refatoração de Emergência
  if (move.kind === 'buff') {
    let bossHealHp = 0;
    if (move.healBossHpPct && move.healBossHpPct > 0) {
      bossHealHp = Math.round(combat.bossStats.maxHp * move.healBossHpPct);
      combat.bossHp = Math.min(combat.bossStats.maxHp, combat.bossHp + bossHealHp);
    }
    if (move.statusEffect?.type === 'shield') {
      combat.bossEffects.push({
        id: 'boss-docker-shield',
        label: `Docker Shield (-${move.statusEffect.potency}% dano)`,
        kind: 'buff',
        turnsRemaining: move.statusEffect.duration,
        shieldReductionPct: move.statusEffect.potency,
        atkPct: move.selfBuffAtkMagPct,
        magPct: move.selfBuffAtkMagPct,
      });
    } else if (move.selfBuffAtkMagPct) {
      combat.bossEffects.push({
        id: 'boss-overclock-buff',
        label: `Overclock (+${move.selfBuffAtkMagPct}% ATK/MAG)`,
        kind: 'buff',
        turnsRemaining: 2,
        atkPct: move.selfBuffAtkMagPct,
        magPct: move.selfBuffAtkMagPct,
      });
    }
    combat.bossMp = Math.min(combat.bossStats.maxMp, combat.bossMp + 18);

    const parts: string[] = [];
    if (bossHealHp > 0) parts.push(`+${bossHealHp} HP`);
    if (move.statusEffect?.type === 'shield') parts.push(`-${move.statusEffect.potency}% dano recebido`);
    if (move.selfBuffAtkMagPct) parts.push(`+${move.selfBuffAtkMagPct}% ATK/MAG`);
    const summaryText = `Janyel ativou ${move.name}! (${parts.join(' · ')})`;
    addCombatLog(combat, 'boss', summaryText);
    combat.turnNumber += 1;
    combat.phase = 'player-turn';
    return {
      actor: 'boss',
      animTrack: move.animTrack,
      totalDamage: 0,
      healHp: bossHealHp,
      healMp: 0,
      isCrit: false,
      wasDodged: false,
      isLimitBreak: false,
      bossExpression: move.expression,
      bossQuote: combat.bossQuote,
      summaryText,
      hitCount: 1,
    };
  }

  // Checa esquiva do jogador (Limit Break e Quebra-Guarda ignoram esquiva ou têm chance reduzida)
  const dodgeChance =
    move.kind === 'limit-break'
      ? 0
      : move.pierceDefend
        ? (playerStats.eva / 100) * 0.45
        : playerStats.eva / 100;
  if (rng() < dodgeChance) {
    if (player.equipment.boots?.id === 'art-khajiit-boots') {
      gainPlayerLimit(player, 12);
    }
    combat.bossMp = Math.min(combat.bossStats.maxMp, combat.bossMp + 18);
    const summaryText = `${player.name} esquivou de ${move.name}!`;
    addCombatLog(combat, 'boss', summaryText);
    combat.turnNumber += 1;
    combat.phase = 'player-turn';
    return {
      actor: 'boss',
      animTrack: move.animTrack,
      targetAnimTrack: 'dodge',
      totalDamage: 0,
      healHp: 0,
      healMp: 0,
      isCrit: false,
      wasDodged: true,
      isLimitBreak: false,
      bossExpression: 6,
      bossQuote: combat.bossQuote,
      summaryText,
      hitCount: move.hitCount ?? 1,
    };
  }

  // Calcula dano do Boss com variância ampla, Fase 2 (+15%) e buffs/debuffs ativos
  const bossAtkMod = combat.bossEffects.reduce((acc, e) => acc + (e.atkPct ?? 0), 0);
  const bossMagMod = combat.bossEffects.reduce((acc, e) => acc + (e.magPct ?? 0), 0);
  const phaseTwoMult = combat.bossPhaseTwoTriggered ? 1.15 : 1.0;
  const offensiveStat =
    move.kind === 'magic' || move.kind === 'limit-break'
      ? Math.round(combat.bossStats.mag * (1 + bossMagMod / 100) * phaseTwoMult)
      : Math.round(combat.bossStats.atk * (1 + bossAtkMod / 100) * phaseTwoMult);

  const [varMin, varMax] = move.damageVariance ?? [0.85, 1.2];
  const hits = move.hitCount ?? 1;
  let totalDamage = 0;
  let anyCrit = false;

  for (let i = 0; i < hits; i++) {
    const variance = varMin + rng() * (varMax - varMin);
    const isCrit = rng() < combat.bossStats.crit / 100;
    if (isCrit) anyCrit = true;

    const raw =
      (offensiveStat * 1.24 * move.powerMultiplier - playerStats.def * 0.48) *
      variance *
      (isCrit ? 1.45 : 1.0);
    const reducedByArmor =
      move.kind === 'melee' && player.equipment.armor?.id === 'art-henrique-armor'
        ? raw * 0.88
        : raw;
    const curseMult = hasBlessingOrCursePassive(player, 'curse-fragile-deploy') ? 1.1 : 1.0;
    const defendFactor = combat.playerDefending ? (move.pierceDefend ? 0.85 : 0.5) : 1.0;
    const defended = reducedByArmor * curseMult * defendFactor;
    totalDamage += Math.max(12, Math.round(defended / Math.max(1, hits === 3 ? 1.45 : 1)));
  }

  if (
    !combat.firstStrikeShieldUsed &&
    hasBlessingOrCursePassive(player, 'bless-first-strike-shield')
  ) {
    combat.firstStrikeShieldUsed = true;
    totalDamage = Math.max(10, Math.round(totalDamage * 0.75));
    addCombatLog(combat, 'system', 'Bênção do Pipeline Blindado absorveu 25% do primeiro golpe!');
  }

  player.hp = Math.max(0, player.hp - totalDamage);
  gainPlayerLimit(player, combat.playerDefending ? 14 : 20);

  // Sifão Arcano (drena MP do jogador e recarrega MP do Boss)
  let mpDrained = 0;
  if (move.drainPlayerMp && player.hp > 0) {
    mpDrained = Math.min(player.mp, move.drainPlayerMp);
    player.mp = Math.max(0, player.mp - mpDrained);
    if (move.restoreBossMp) {
      combat.bossMp = Math.min(combat.bossStats.maxMp, combat.bossMp + move.restoreBossMp);
    }
  }

  // Aplica debuff do move se houver (Terno do Valdir dá 50% resistência)
  if (move.statusEffect && player.hp > 0) {
    const resistDebuff = player.equipment.armor?.id === 'art-valdir-armor' && rng() < 0.5;
    if (!resistDebuff) {
      if (move.statusEffect.type === 'scope-creep') {
        combat.playerEffects.push({
          id: 'debuff-scope-creep',
          label: `Scope Creep (-${move.statusEffect.potency}% ATK/MAG)`,
          kind: 'debuff',
          turnsRemaining: move.statusEffect.duration,
          atkPct: -move.statusEffect.potency,
          magPct: -move.statusEffect.potency,
        });
      } else if (move.statusEffect.type === 'burnout') {
        combat.playerEffects.push({
          id: 'debuff-burnout',
          label: 'Burnout (dano contínuo)',
          kind: 'debuff',
          turnsRemaining: move.statusEffect.duration,
          dotDamage: move.statusEffect.potency,
        });
      } else if (move.statusEffect.type === 'technical-debt') {
        combat.playerEffects.push({
          id: 'debuff-tech-debt',
          label: `Dívida Técnica (-${move.statusEffect.potency}% DEF)`,
          kind: 'debuff',
          turnsRemaining: move.statusEffect.duration,
          defPct: -move.statusEffect.potency,
        });
      }
    }
  }

  // Passiva Memória do Legado (Espectro) ou Selo da Segunda Entrevista evita 1 KO
  let revivedNote = '';
  if (player.hp <= 0 && combat.echoReviveAvailable) {
    combat.echoReviveAvailable = false;
    const hasBadge = player.equipment.accessory?.id === 'art-espectro-accessory';
    player.hp = hasBadge ? Math.round(playerStats.maxHp * 0.35) : 1;
    player.mp = Math.min(playerStats.maxMp, player.mp + Math.round(playerStats.maxMp * 0.25));
    revivedNote = ' Memória do Legado evitou a derrota!';
  }

  const extraTags: string[] = [];
  if (combat.playerDefending && move.pierceDefend) extraTags.push('QUEBROU A GUARDA!');
  if (mpDrained > 0) extraTags.push(`-${mpDrained} MP drenado`);
  const extraSuffix = extraTags.length > 0 ? ` [${extraTags.join(' · ')}]` : '';

  const summaryText = `Janyel usou ${move.name}${anyCrit ? ' (CRÍTICO!)' : ''}: ${totalDamage} de dano em ${player.name}!${extraSuffix}${revivedNote}`;
  addCombatLog(combat, 'boss', summaryText);

  if (player.hp <= 0) {
    combat.phase = 'defeat';
  } else {
    if (player.hp <= playerStats.maxHp * 0.28) {
      combat.bossQuote = interpolateDialogue(COMBAT_TRIGGERS.playerLowHp.quote, player.name);
    }
    combat.turnNumber += 1;
    combat.phase = 'player-turn';
  }

  // Boss recupera MP por turno para manter arsenal variado e ameaçador
  combat.bossMp = Math.min(combat.bossStats.maxMp, combat.bossMp + 18);

  return {
    actor: 'boss',
    animTrack: move.animTrack,
    targetAnimTrack: player.hp <= 0 ? 'defeated' : 'hurt',
    totalDamage,
    healHp: 0,
    healMp: 0,
    mpDrained,
    isCrit: anyCrit,
    wasDodged: false,
    isLimitBreak: move.kind === 'limit-break',
    bossExpression: move.expression,
    bossQuote: combat.bossQuote,
    summaryText,
    hitCount: hits,
  };
}

export function resolveEndingType(victory: boolean, artifactsCount: number): EndingType {
  if (!victory) return 'defeat';
  const clamped = Math.max(0, Math.min(3, Math.floor(artifactsCount)));
  if (clamped === 0) return 'victory-0';
  if (clamped === 1) return 'victory-1';
  if (clamped === 2) return 'victory-2';
  return 'victory-3';
}

// ----------------------------------------------------------------------------
// 6. LOJA DINÂMICA & SERIALIZAÇÃO SAVE/LOAD
// ----------------------------------------------------------------------------
export function purchaseShopItem(
  save: SaveState,
  itemId: string,
): { ok: boolean; message: string; equippedGear?: Artifact } {
  const catalog = getDynamicShopCatalog(save.activeNpcIds, save.runSeed);
  const item = catalog.find((i) => i.id === itemId);
  if (!item) {
    return { ok: false, message: 'Item não disponível nesta run.' };
  }

  const remaining = save.shopStock[itemId] ?? 0;
  if (remaining <= 0) {
    return { ok: false, message: 'Estoque esgotado.' };
  }

  if (save.player.gold < item.price) {
    return { ok: false, message: 'Créditos Corporativos insuficientes.' };
  }

  save.player.gold -= item.price;
  save.shopStock[itemId] = remaining - 1;

  // Purificador de Maldições: se houver Maldição ativa fora de combate, purifica imediatamente!
  if (item.effect.purifyCurse && (save.player.blessingsAndCurses ?? []).some((e) => e.kind === 'curse')) {
    const purified = purifyPlayerCurse(save.player);
    if (purified) {
      return {
        ok: true,
        message: `${item.name} usado instantaneamente! Purificou: ${purified.name}!`,
      };
    }
  }

  if (item.category === 'gear' && item.gearSlot) {
    const gearArt = createShopGearArtifact(item);
    if (gearArt) {
      // Se for arma offHand one-handed sem Empunhadura Dupla, guarda na mochila em vez de forçar
      if (
        gearArt.slot === 'offHand' &&
        gearArt.weaponStyle === 'one-handed' &&
        !hasDualWieldSkill(save.player.skills)
      ) {
        addToGearStash(save.player, gearArt);
        return {
          ok: true,
          message: `${item.name} guardado na Mochila (requer Empunhadura Dupla para equipar na Mão 2).`,
          equippedGear: gearArt,
        };
      }
      const prevEquipped = save.player.equipment[item.gearSlot];
      if (prevEquipped && prevEquipped.id !== gearArt.id) {
        addToGearStash(save.player, prevEquipped);
      }
      save.player.equipment[item.gearSlot] = gearArt;
      const eff = computeEffectivePlayerStats(save.player);
      save.player.hp = Math.min(eff.maxHp, save.player.hp + (item.gearBonuses?.maxHp ?? 0));
      save.player.mp = Math.min(eff.maxMp, save.player.mp + (item.gearBonuses?.maxMp ?? 0));
      return {
        ok: true,
        message: `${item.name} comprado e equipado no slot ${item.gearSlot}!`,
        equippedGear: gearArt,
      };
    }
  }

  const existing = save.player.inventory.find((inv) => inv.itemId === itemId);
  if (existing) {
    existing.quantity += 1;
  } else {
    save.player.inventory.push({ itemId, quantity: 1 });
  }

  return { ok: true, message: `${item.name} adicionado ao inventário!` };
}

export function serializeSaveState(save: SaveState): string {
  const payload: SaveState = {
    ...save,
    version: SAVE_VERSION,
    savedAt: new Date().toISOString(),
  };
  return JSON.stringify(payload);
}

export function deserializeSaveState(raw: string | null): SaveState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    if (
      !parsed ||
      !parsed.player ||
      !Array.isArray(parsed.activeNpcIds) ||
      parsed.activeNpcIds.length !== 3 ||
      !parsed.quests ||
      !Array.isArray(parsed.unlockedDoorIds)
    ) {
      return null;
    }
    if (!Array.isArray(parsed.player.gearStash)) {
      parsed.player.gearStash = [];
    }
    if (!Array.isArray(parsed.player.blessingsAndCurses)) {
      parsed.player.blessingsAndCurses = [];
    }
    if (!Array.isArray(parsed.discoveredSpotIds)) {
      parsed.discoveredSpotIds = [];
    }
    if (!parsed.runExplorationEvents) {
      const seedRng = createSeededRng((parsed.runSeed ?? 1337) + 99);
      parsed.runExplorationEvents = rollRunExplorationAssignments(seedRng);
    }
    if (!Array.isArray(parsed.metNpcIds)) {
      parsed.metNpcIds = [];
    }
    if (!Array.isArray(parsed.knownNpcIdsAtRunStart)) {
      parsed.knownNpcIdsAtRunStart = [];
    }
    if (typeof parsed.bossAttemptsInRun !== 'number') {
      parsed.bossAttemptsInRun = 0;
    }
    if (typeof parsed.isRerun !== 'boolean') {
      parsed.isRerun = false;
    }
    for (const q of Object.values(parsed.quests)) {
      if (q.status === 'completed') {
        q.status = 'completed_full';
      }
      if (!q.rewardGoldRange && QUEST_TEMPLATES[q.npcId]) {
        q.rewardGoldRange = [...QUEST_TEMPLATES[q.npcId].rewardGoldRange];
      }
      if (typeof q.subObjectivesPassed !== 'number') {
        q.subObjectivesPassed = q.objectives.filter((o) => o.completed).length;
      }
    }
    return parsed as SaveState;
  } catch {
    return null;
  }
}

export const META_STORAGE_KEY = 'orion_corp_rpg_meta_v1';
const META_VERSION = '1.0.0';

export function createEmptyProfileMeta(): RpgProfileMeta {
  return {
    version: META_VERSION,
    totalRunsStarted: 0,
    totalVictories: 0,
    totalDefeats: 0,
    knownNpcIds: [],
    metBossBefore: false,
    bestArtifactWeight: 0,
  };
}

export function deserializeProfileMeta(raw: string | null): RpgProfileMeta {
  if (!raw) return createEmptyProfileMeta();
  try {
    const parsed = JSON.parse(raw) as Partial<RpgProfileMeta>;
    if (!parsed || typeof parsed !== 'object') return createEmptyProfileMeta();
    return {
      version: META_VERSION,
      totalRunsStarted: typeof parsed.totalRunsStarted === 'number' ? parsed.totalRunsStarted : 0,
      totalVictories: typeof parsed.totalVictories === 'number' ? parsed.totalVictories : 0,
      totalDefeats: typeof parsed.totalDefeats === 'number' ? parsed.totalDefeats : 0,
      knownNpcIds: Array.isArray(parsed.knownNpcIds) ? parsed.knownNpcIds : [],
      metBossBefore: Boolean(parsed.metBossBefore),
      lastRunOutcome:
        parsed.lastRunOutcome === 'victory' || parsed.lastRunOutcome === 'defeat'
          ? parsed.lastRunOutcome
          : undefined,
      bestArtifactWeight:
        typeof parsed.bestArtifactWeight === 'number' ? parsed.bestArtifactWeight : 0,
    };
  } catch {
    return createEmptyProfileMeta();
  }
}

export function serializeProfileMeta(meta: RpgProfileMeta): string {
  return JSON.stringify({ ...meta, version: META_VERSION });
}

export function recordRunStartedInMeta(meta: RpgProfileMeta): RpgProfileMeta {
  return {
    ...meta,
    totalRunsStarted: meta.totalRunsStarted + 1,
  };
}

export function recordNpcMetInMeta(meta: RpgProfileMeta, npcId: NpcId): RpgProfileMeta {
  if (meta.knownNpcIds.includes(npcId)) return meta;
  return {
    ...meta,
    knownNpcIds: [...meta.knownNpcIds, npcId],
  };
}

export function recordBossResultInMeta(
  meta: RpgProfileMeta,
  victory: boolean,
  artifactWeight: number,
): RpgProfileMeta {
  return {
    ...meta,
    metBossBefore: true,
    totalVictories: meta.totalVictories + (victory ? 1 : 0),
    totalDefeats: meta.totalDefeats + (victory ? 0 : 1),
    lastRunOutcome: victory ? 'victory' : 'defeat',
    bestArtifactWeight: victory
      ? Math.max(meta.bestArtifactWeight, artifactWeight)
      : meta.bestArtifactWeight,
  };
}
