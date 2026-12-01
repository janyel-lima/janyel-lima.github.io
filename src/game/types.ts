// ============================================================================
// DESAFIO AO RECRUTADOR — TIPOS E CONTRATOS DO DOMÍNIO (ETAPA 1)
// ============================================================================

export type ProtagonistId = 'protag-m-a' | 'protag-f-a' | 'protag-m-b' | 'protag-f-b';

export type NpcId =
  | 'kael'
  | 'henrique'
  | 'valdir'
  | 'khajiit'
  | 'helena'
  | 'bia'
  | 'espectro'
  | 'cida';

export type Direction = 'down' | 'left' | 'right' | 'up';

export type AffinityType = 'melee' | 'magic' | 'ranged';

export type ClassId =
  | 'auditor-aco'          // Melee puro
  | 'headhunter-arcano'    // Magia pura
  | 'sniper-talentos'      // Distância pura
  | 'spellblade-corp'      // Melee + Magia
  | 'vanguarda-agil'       // Melee + Distância
  | 'arqueiro-runico';     // Magia + Distância

export type EquipSlot =
  | 'mainHand'
  | 'offHand'
  | 'armor'
  | 'accessory'
  | 'gloves'
  | 'boots';

export type MapZoneId =
  | 'reception'
  | 'open-space'
  | 'server-room'
  | 'left-office'
  | 'small-meeting'
  | 'express-pantry'
  | 'main-canteen'
  | 'executive-room'
  | 'boss-office';

export type BossExpression =
  | 0  // Neutro/Analítico
  | 1  // Sorriso Confiante
  | 2  // Cético/Irritado
  | 3  // Questionando/Indignado
  | 4  // Pensativo (olhos fechados)
  | 5  // Entediado (mão no queixo)
  | 6  // Chocado/Surpreso
  | 7  // Sombrio/Desapontado
  | 8  // Fúria/Limit Break
  | 9  // Modo Boss (sombra nos olhos)
  | 10 // Sorriso Genuíno/Aprovação
  | 11; // Focado/Determinado

export type CombatAnimTrack =
  | 'idle'
  | 'stepForward'
  | 'defend'
  | 'dodge'
  | 'rangedAttack'
  | 'meleeAttack'
  | 'magicCast'
  | 'limitBreak'
  | 'hurt'
  | 'critical'
  | 'defeated';

export type GameScreen =
  | 'title'
  | 'overworld'
  | 'dialogue'
  | 'shop'
  | 'inventory'
  | 'combat'
  | 'ending'
  | 'express-cv';

export type EndingType =
  | 'defeat'
  | 'victory-0'
  | 'victory-1'
  | 'victory-2'
  | 'victory-3';

export interface StatBlock {
  maxHp: number;
  maxMp: number;
  atk: number;
  mag: number;
  def: number;
  spd: number;
  crit: number; // porcentagem 0..100
  eva: number;  // porcentagem 0..100
}

export interface ClassDefinition {
  id: ClassId;
  name: string;
  subtitle: string;
  description: string;
  primaryAffinity: AffinityType;
  secondaryAffinity?: AffinityType;
  statBonuses: Partial<StatBlock>;
  preferredAnim: 'meleeAttack' | 'magicCast' | 'rangedAttack';
}

export interface Skill {
  id: string;
  name: string;
  ownerNpcId: NpcId;
  kind: 'active' | 'passive';
  affinity: AffinityType | 'support';
  mpCost: number;
  cooldownTurns: number;
  powerMultiplier: number;
  hitCount?: number;
  description: string;
  passiveEffect?:
    | 'dual-cast'
    | 'two-handed'
    | 'dual-wield'
    | 'triple-arrow'
    | 'sprint-shout'
    | 'creative-overclock'
    | 'echo-past'
    | 'coffee-break';
  animTrack?: CombatAnimTrack;
}

export interface Artifact {
  id: string;
  name: string;
  npcId: NpcId;
  slot: EquipSlot;
  affinity: AffinityType | 'hybrid';
  rarity: 'legendary';
  weaponStyle?: 'one-handed' | 'two-handed' | 'bow' | 'focus';
  statBonuses: Partial<StatBlock>;
  passiveTag?: string;
  exclusiveSkillId?: string;
  lore: string;
  pairArtifactId?: string; // usado quando Empunhadura Dupla gera par na Mão 2
}

export interface ShopItem {
  id: string;
  name: string;
  category: 'consumable' | 'buff' | 'relic' | 'gear';
  price: number;
  description: string;
  requiredNpcId?: NpcId; // se definido, aparece apenas quando este NPC está na run
  maxStock: number;
  gearSlot?: EquipSlot;
  gearBonuses?: Partial<StatBlock>;
  effect: {
    healHp?: number;
    healMp?: number;
    cureDebuffs?: boolean;
    limitGain?: number;
    tempAtkPct?: number;
    tempMagPct?: number;
    tempDefPct?: number;
    durationTurns?: number;
    revive?: boolean;
  };
}

export interface InventoryItem {
  itemId: string;
  quantity: number;
}

export interface EquipmentLoadout {
  mainHand: Artifact | null;
  offHand: Artifact | null;
  armor: Artifact | null;
  accessory: Artifact | null;
  gloves: Artifact | null;
  boots: Artifact | null;
}

export interface Player {
  name: string;
  protagonistId: ProtagonistId;
  classId: ClassId;
  level: number;
  gold: number;
  hp: number;
  mp: number;
  limitGauge: number; // 0..100 ("Pressão da Entrevista")
  baseStats: StatBlock;
  affinities: Record<AffinityType, number>;
  skills: string[];
  equipment: EquipmentLoadout;
  inventory: InventoryItem[];
  artifactsCollected: string[];
  position: { x: number; y: number }; // coordenadas normalizadas (0.0 .. 1.0)
  facing: Direction;
  currentZone: MapZoneId;
}

export type QuestStatus = 'locked' | 'available' | 'active' | 'ready-to-turn-in' | 'completed';

export interface QuestObjective {
  id: string;
  description: string;
  interactableId?: string;
  targetZoneId?: MapZoneId;
  completed: boolean;
}

export interface Quest {
  id: string;
  npcId: NpcId;
  title: string;
  summary: string;
  status: QuestStatus;
  unlocksDoorId?: string;
  bossTriggerStep?: string;
  objectives: QuestObjective[];
  rewardGold: number;
  rewardSkillId: string;
  rewardArtifactPoolIds: string[]; // 3 artefatos lendários do NPC para Smart-Match
}

export interface NPC {
  id: NpcId;
  name: string;
  roleTitle: string;
  archetype: string;
  personality: string;
  primaryAffinity: AffinityType;
  secondaryAffinity?: AffinityType;
  faceIndex: number; // 0..7 em npc-facesprites
  staticSprite: {
    row: number;
    col: number;
  };
  spawnZoneId: MapZoneId;
  spawnPosition: { x: number; y: number }; // normalizado 0..1
  questId: string;
  skillId: string;
  artifactIds: [string, string, string];
  unlocksDoorId?: string;
  isMerchant?: boolean;
  shortGreeting: string;
}

export interface CrossTalkLine {
  speaker: NpcId;
  text: string;
}

export interface CrossTalkEntry {
  pairKey: string; // ex: 'bia::cida' (ordenado alfabeticamente)
  npcA: NpcId;
  npcB: NpcId;
  topic: string;
  lines: CrossTalkLine[];
}

export interface BossMove {
  id: string;
  name: string;
  kind: 'melee' | 'magic' | 'debuff' | 'buff' | 'limit-break';
  powerMultiplier: number;
  mpCost: number;
  hitCount?: number;
  expression: BossExpression;
  animTrack: CombatAnimTrack;
  quote: string;
  statusEffect?: {
    type: 'burnout' | 'scope-creep' | 'technical-debt' | 'impostor-syndrome' | 'shield';
    duration: number;
    potency: number;
  };
}

export interface BossDifficultyScale {
  artifactsCount: 0 | 1 | 2 | 3;
  powerMultiplier: number; // 1.00 | 0.85 | 0.65 | 0.55
  label: string;
  warningText: string;
}

export interface NormalizedRect {
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
}

export interface MapDoor {
  id: string;
  name: string;
  position: { x: number; y: number };
  triggerRect: NormalizedRect;
  blockerRect: NormalizedRect;
  targetZoneId: MapZoneId;
  lockedByDefault: boolean;
  requiredQuestNpcId?: NpcId;
  lockedMessage: string;
}

export interface MapInteractable {
  id: string;
  name: string;
  kind: 'quest-item' | 'vending-machine' | 'boss-desk' | 'lore-terminal';
  zoneId: MapZoneId;
  position: { x: number; y: number };
  radius: number;
  requiredNpcId?: NpcId; // apenas visível se este NPC estiver na run
  absentNpcId?: NpcId;   // ex: Vending Machine Arcana aparece apenas se 'kael' NÃO estiver na run
  promptLabel: string;
  description: string;
}

export interface MapZone {
  id: MapZoneId;
  name: string;
  subtitle: string;
  bounds: NormalizedRect;
  unlockedByDefault: boolean;
  doorId?: string;
}

export interface DialogueChoice {
  label: string;
  affinityBoost?: AffinityType;
  nextLineIndex?: number;
  actionTag?: string;
}

export interface DialogueLine {
  speakerType: 'player' | 'npc' | 'boss' | 'system';
  speakerId?: NpcId;
  speakerName: string;
  bossExpression?: BossExpression;
  text: string;
  choices?: DialogueChoice[];
}

export interface SaveState {
  version: string;
  savedAt: string;
  runSeed: number;
  activeNpcIds: [NpcId, NpcId, NpcId];
  player: Player;
  quests: Record<string, Quest>;
  unlockedDoorIds: string[];
  triggeredCrossTalks: string[];
  triggeredBossAppearances: string[];
  shopStock: Record<string, number>;
  completedEnding?: EndingType;
  playTimeSeconds: number;
}
