// ============================================================================
// AS 6 CLASSES DINÂMICAS + 8 SKILLS ATIVAS & 8 PASSIVAS DE QUESTLINE
// ============================================================================

import type {
  AffinityType,
  ClassDefinition,
  ClassId,
  NpcId,
  Skill,
  StatBlock,
} from '../types';
import { NPCS } from './npcs';

export const BASE_PLAYER_STATS: StatBlock = {
  maxHp: 220,
  maxMp: 100,
  atk: 26,
  mag: 26,
  def: 18,
  spd: 20,
  crit: 12,
  eva: 10,
};

// ----------------------------------------------------------------------------
// 1. AS 6 CLASSES DINÂMICAS DO RECRUTADOR
// ----------------------------------------------------------------------------
export const CLASSES: Record<ClassId, ClassDefinition> = {
  'auditor-aco': {
    id: 'auditor-aco',
    name: 'Auditor de Aço',
    subtitle: 'Especialista Melee & Pressão Direta',
    description:
      'Domina a sala de entrevista com argumentos incisivos, resistência física e golpes de espada de alto impacto.',
    primaryAffinity: 'melee',
    statBonuses: {
      maxHp: 45,
      atk: 12,
      def: 8,
      crit: 6,
    },
    preferredAnim: 'meleeAttack',
  },
  'headhunter-arcano': {
    id: 'headhunter-arcano',
    name: 'Headhunter Arcano',
    subtitle: 'Conjurador Técnico & Leitura Profunda',
    description:
      'Canaliza perguntas arquiteturais complexas e feitiços arcanos capazes de drenar a defesa do candidato.',
    primaryAffinity: 'magic',
    statBonuses: {
      maxMp: 45,
      mag: 14,
      def: 4,
      crit: 5,
    },
    preferredAnim: 'magicCast',
  },
  'sniper-talentos': {
    id: 'sniper-talentos',
    name: 'Sniper de Talentos',
    subtitle: 'Precisão à Distância & Alta Mobilidade',
    description:
      'Identifica pontos fracos no currículo à distância, disparando rajadas precisas com altíssima taxa crítica e esquiva.',
    primaryAffinity: 'ranged',
    statBonuses: {
      atk: 9,
      spd: 10,
      crit: 14,
      eva: 10,
    },
    preferredAnim: 'rangedAttack',
  },
  'spellblade-corp': {
    id: 'spellblade-corp',
    name: 'Spellblade Corporativo',
    subtitle: 'Híbrido Melee + Arcano',
    description:
      'Equilibra cortes físicos precisos e conjurações técnicas — a contrapartida direta ao estilo Spellsword de Janyel.',
    primaryAffinity: 'melee',
    secondaryAffinity: 'magic',
    statBonuses: {
      maxHp: 25,
      maxMp: 25,
      atk: 8,
      mag: 9,
      def: 5,
    },
    preferredAnim: 'meleeAttack',
  },
  'vanguarda-agil': {
    id: 'vanguarda-agil',
    name: 'Vanguarda Ágil',
    subtitle: 'Híbrido Melee + Distância',
    description:
      'Alterna entre ataques corpo a corpo velozes e disparos táticos, mantendo a iniciativa em quase todos os turnos.',
    primaryAffinity: 'melee',
    secondaryAffinity: 'ranged',
    statBonuses: {
      maxHp: 20,
      atk: 10,
      spd: 8,
      crit: 8,
      eva: 6,
    },
    preferredAnim: 'meleeAttack',
  },
  'arqueiro-runico': {
    id: 'arqueiro-runico',
    name: 'Arqueiro Rúnico',
    subtitle: 'Híbrido Arcano + Distância',
    description:
      'Encanta flechas analíticas com runas de código, combinando rajadas múltiplas com dano mágico penetrante.',
    primaryAffinity: 'ranged',
    secondaryAffinity: 'magic',
    statBonuses: {
      maxMp: 25,
      atk: 6,
      mag: 9,
      spd: 6,
      crit: 10,
    },
    preferredAnim: 'rangedAttack',
  },
};

export const CLASS_LIST: ClassDefinition[] = Object.values(CLASSES);

// ----------------------------------------------------------------------------
// 2. AS 8 SKILLS ATIVAS + 8 SKILLS PASSIVAS (1 PAR POR NPC)
// ----------------------------------------------------------------------------
export const SKILLS: Record<string, Skill> = {
  // --- KAEL (Dual Cast) ---
  'skill-dual-cast': {
    id: 'skill-dual-cast',
    name: 'Dual Cast',
    ownerNpcId: 'kael',
    kind: 'active',
    affinity: 'magic',
    mpCost: 28,
    cooldownTurns: 2,
    powerMultiplier: 1.05,
    hitCount: 2,
    description:
      'Conjura duas descargas arcanas consecutivas no mesmo turno, causando dano mágico dobrado com chance de crítico independente.',
    animTrack: 'magicCast',
  },
  'passive-dual-cast': {
    id: 'passive-dual-cast',
    name: 'Ressonância de Dual Cast',
    ownerNpcId: 'kael',
    kind: 'passive',
    affinity: 'magic',
    mpCost: 0,
    cooldownTurns: 0,
    powerMultiplier: 1.0,
    description:
      'Passiva: 25% de chance de qualquer habilidade mágica disparar um segundo eco com 50% do poder sem custo adicional de MP.',
    passiveEffect: 'dual-cast',
  },

  // --- HENRIQUE (Duas Mãos) ---
  'skill-two-handed': {
    id: 'skill-two-handed',
    name: 'Golpe de Duas Mãos',
    ownerNpcId: 'henrique',
    kind: 'active',
    affinity: 'melee',
    mpCost: 22,
    cooldownTurns: 2,
    powerMultiplier: 2.15,
    hitCount: 1,
    description:
      'Concentra toda a força em um corte descendente devastador que ignora 30% da defesa do Boss.',
    animTrack: 'meleeAttack',
  },
  'passive-two-handed': {
    id: 'passive-two-handed',
    name: 'Duas Mãos',
    ownerNpcId: 'henrique',
    kind: 'passive',
    affinity: 'melee',
    mpCost: 0,
    cooldownTurns: 0,
    powerMultiplier: 1.0,
    description:
      'Passiva: Quando Mão 2 está vazia ou equipada com arma pesada, aumenta ATK em +25% e dano crítico melee em +20%.',
    passiveEffect: 'two-handed',
  },

  // --- SR. VALDIR (Empunhadura Dupla) ---
  'skill-dual-wield': {
    id: 'skill-dual-wield',
    name: 'Corte Executivo Duplo',
    ownerNpcId: 'valdir',
    kind: 'active',
    affinity: 'melee',
    mpCost: 24,
    cooldownTurns: 2,
    powerMultiplier: 1.15,
    hitCount: 2,
    description:
      'Desfere dois cortes cruzados simultâneos usando ambas as mãos, gerando +15 de Pressão da Entrevista (Limit Gauge).',
    animTrack: 'meleeAttack',
  },
  'passive-dual-wield': {
    id: 'passive-dual-wield',
    name: 'Empunhadura Dupla',
    ownerNpcId: 'valdir',
    kind: 'passive',
    affinity: 'melee',
    mpCost: 0,
    cooldownTurns: 0,
    powerMultiplier: 1.0,
    description:
      'Passiva: Libera equipar uma 2ª arma na Mão 2 e faz o Smart-Match gerar par de armas automaticamente ao receber armas de uma mão.',
    passiveEffect: 'dual-wield',
  },

  // --- J'ZARGO-TECH / KHAJIIT (3-Arrow) ---
  'skill-triple-arrow': {
    id: 'skill-triple-arrow',
    name: '3-Arrow',
    ownerNpcId: 'khajiit',
    kind: 'active',
    affinity: 'ranged',
    mpCost: 24,
    cooldownTurns: 2,
    powerMultiplier: 0.78,
    hitCount: 3,
    description:
      'Dispara três flechas teleguiadas em sequência rápida, cada uma com +15% de bônus na taxa de crítico.',
    animTrack: 'rangedAttack',
  },
  'passive-triple-arrow': {
    id: 'passive-triple-arrow',
    name: 'Olhos de Elsweyr',
    ownerNpcId: 'khajiit',
    kind: 'passive',
    affinity: 'ranged',
    mpCost: 0,
    cooldownTurns: 0,
    powerMultiplier: 1.0,
    description:
      'Passiva: +12% de Crítico e +10% de Esquiva permanentes; ataques à distância nunca erram.',
    passiveEffect: 'triple-arrow',
  },

  // --- HELENA (Grito de Sprint) ---
  'skill-sprint-shout': {
    id: 'skill-sprint-shout',
    name: 'Grito de Sprint',
    ownerNpcId: 'helena',
    kind: 'active',
    affinity: 'support',
    mpCost: 20,
    cooldownTurns: 3,
    powerMultiplier: 1.0,
    description:
      'Eleva ATK, MAG e SPD em +30% por 3 turnos e adiciona +20 de Pressão da Entrevista.',
    animTrack: 'defend',
  },
  'passive-sprint-shout': {
    id: 'passive-sprint-shout',
    name: 'Cadência de Squad',
    ownerNpcId: 'helena',
    kind: 'passive',
    affinity: 'support',
    mpCost: 0,
    cooldownTurns: 0,
    powerMultiplier: 1.0,
    description:
      'Passiva: No início de cada turno do jogador, aumenta SPD efetivo e reduz em 1 turno o cooldown de skills ao acertar crítico.',
    passiveEffect: 'sprint-shout',
  },

  // --- BIA (Overclock Criativo) ---
  'skill-creative-overclock': {
    id: 'skill-creative-overclock',
    name: 'Overclock Criativo',
    ownerNpcId: 'bia',
    kind: 'active',
    affinity: 'ranged',
    mpCost: 26,
    cooldownTurns: 3,
    powerMultiplier: 1.75,
    hitCount: 1,
    description:
      'Lança um feixe prismático que escala com o maior valor entre ATK e MAG e garante crítico se a Pressão da Entrevista estiver acima de 50%.',
    animTrack: 'rangedAttack',
  },
  'passive-creative-overclock': {
    id: 'passive-creative-overclock',
    name: 'Fluxo Inspirado',
    ownerNpcId: 'bia',
    kind: 'passive',
    affinity: 'ranged',
    mpCost: 0,
    cooldownTurns: 0,
    powerMultiplier: 1.0,
    description:
      'Passiva: Ganho de Pressão da Entrevista (Limit Gauge) aumentado em +35% em todas as ações ofensivas.',
    passiveEffect: 'creative-overclock',
  },

  // --- ESPECTRO (Eco do Passado) ---
  'skill-echo-past': {
    id: 'skill-echo-past',
    name: 'Eco do Passado',
    ownerNpcId: 'espectro',
    kind: 'active',
    affinity: 'magic',
    mpCost: 25,
    cooldownTurns: 3,
    powerMultiplier: 1.65,
    hitCount: 1,
    description:
      'Invoca memórias de entrevistas anteriores para causar dano espectral que atravessa escudos e reduz ATK/MAG do Boss por 2 turnos.',
    animTrack: 'magicCast',
  },
  'passive-echo-past': {
    id: 'passive-echo-past',
    name: 'Memória do Legado',
    ownerNpcId: 'espectro',
    kind: 'passive',
    affinity: 'magic',
    mpCost: 0,
    cooldownTurns: 0,
    powerMultiplier: 1.0,
    description:
      'Passiva: Sobrevive a um golpe letal uma vez por combate permanecendo com 1 HP e recuperando 25% do MP.',
    passiveEffect: 'echo-past',
  },

  // --- DONA CIDA (Pausa pro Café) ---
  'skill-coffee-break': {
    id: 'skill-coffee-break',
    name: 'Pausa pro Café',
    ownerNpcId: 'cida',
    kind: 'active',
    affinity: 'support',
    mpCost: 18,
    cooldownTurns: 2,
    powerMultiplier: 1.0,
    description:
      'Serve um café sagrado que restaura 45% do HP máximo, 25 de MP e remove todos os debuffs ativos.',
    animTrack: 'defend',
  },
  'passive-coffee-break': {
    id: 'passive-coffee-break',
    name: 'Aroma Revitalizante',
    ownerNpcId: 'cida',
    kind: 'passive',
    affinity: 'support',
    mpCost: 0,
    cooldownTurns: 0,
    powerMultiplier: 1.0,
    description:
      'Passiva: Regenera 6% do HP máximo e 5 MP automaticamente ao final de cada turno.',
    passiveEffect: 'coffee-break',
  },
};

export const ACTIVE_SKILLS: Skill[] = Object.values(SKILLS).filter((s) => s.kind === 'active');
export const PASSIVE_SKILLS: Skill[] = Object.values(SKILLS).filter((s) => s.kind === 'passive');

export function getNpcSkillPair(npcId: NpcId): { active: Skill; passive: Skill } {
  const active = ACTIVE_SKILLS.find((s) => s.ownerNpcId === npcId);
  const passive = PASSIVE_SKILLS.find((s) => s.ownerNpcId === npcId);
  if (!active || !passive) {
    throw new Error(`Missing skill pair for NPC: ${npcId}`);
  }
  return { active, passive };
}

export function hasDualWieldSkill(skillIds: string[]): boolean {
  return skillIds.includes('passive-dual-wield') || skillIds.includes('skill-dual-wield');
}

/**
 * Define dinamicamente uma das 6 classes com base nas afinidades acumuladas
 * das escolhas do jogador somadas às afinidades dos 3 NPCs sorteados na run.
 */
export function resolveDynamicClass(
  playerAffinities: Record<AffinityType, number>,
  activeNpcIds: NpcId[] = [],
): ClassId {
  const totals: Record<AffinityType, number> = {
    melee: playerAffinities.melee,
    magic: playerAffinities.magic,
    ranged: playerAffinities.ranged,
  };

  for (const npcId of activeNpcIds) {
    const npc = NPCS[npcId];
    if (!npc) continue;
    totals[npc.primaryAffinity] += 2;
    if (npc.secondaryAffinity) {
      totals[npc.secondaryAffinity] += 1;
    }
  }

  const ranked = (['melee', 'magic', 'ranged'] as AffinityType[])
    .map((type) => ({ type, score: totals[type] }))
    .sort((a, b) => b.score - a.score);

  const first = ranked[0];
  const second = ranked[1];

  // Se houver predominância clara (>= 3 pontos acima da segunda), classe pura
  if (first.score - second.score >= 3 || second.score === 0) {
    if (first.type === 'melee') return 'auditor-aco';
    if (first.type === 'magic') return 'headhunter-arcano';
    return 'sniper-talentos';
  }

  // Caso contrário, resolve a classe híbrida exata do par dominante
  const pair = new Set<AffinityType>([first.type, second.type]);
  if (pair.has('melee') && pair.has('magic')) return 'spellblade-corp';
  if (pair.has('melee') && pair.has('ranged')) return 'vanguarda-agil';
  return 'arqueiro-runico';
}
