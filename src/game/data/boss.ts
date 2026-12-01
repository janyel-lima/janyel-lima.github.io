// ============================================================================
// FINAL BOSS: JANYEL LIMA (SPELLSWORD FULLSTACK)
// Escala de dificuldade por artefatos (0..3) + tabela de moves adaptativa
// vinculada às linhas da nyel-combat-sprit (9x6).
// ============================================================================

import type {
  AffinityType,
  BossDifficultyScale,
  BossMove,
  PlayerCombatActionTag,
  StatBlock,
} from '../types';

export const BOSS_BASE_STATS: StatBlock = {
  maxHp: 1450,
  maxMp: 520,
  atk: 58,
  mag: 63,
  def: 36,
  spd: 29,
  crit: 17,
  eva: 10,
};

// ----------------------------------------------------------------------------
// 1. ESCALA DE DIFICULDADE (0, 1, 2 e 3 ARTEFATOS)
// ----------------------------------------------------------------------------
export const BOSS_DIFFICULTY_SCALES: Record<0 | 1 | 2 | 3, BossDifficultyScale> = {
  0: {
    artifactsCount: 0,
    powerMultiplier: 1.0,
    label: '100% Poder Total — Entrevista Impossível',
    warningText:
      'Você entrou sem nenhum artefato. Janyel lutará com 100% de seu domínio técnico e arcano.',
  },
  1: {
    artifactsCount: 1,
    powerMultiplier: 0.85,
    label: '85% Poder — Desafio Extremo',
    warningText:
      'Com 1 artefato, você abriu uma brecha — mas cada erro de turno ainda pode ser fatal.',
  },
  2: {
    artifactsCount: 2,
    powerMultiplier: 0.65,
    label: '65% Poder — Equilíbrio Ideal',
    warningText:
      'Com 2 artefatos, você tem repertório sólido para disputar a entrevista de igual para igual.',
  },
  3: {
    artifactsCount: 3,
    powerMultiplier: 0.55,
    label: '55% Poder — Vantagem Estratégica',
    warningText:
      'Com os 3 artefatos da run, você mapeou completamente a trajetória do candidato — mas ele ainda exigirá estratégia afiada.',
  },
};

export function getContinuousBossPowerMultiplier(artifactWeight: number): number {
  const w = Math.max(0, Math.min(3, artifactWeight));
  const anchors: Array<[number, number]> = [
    [0, 1.0],
    [1, 0.85],
    [2, 0.65],
    [3, 0.55],
  ];
  for (let i = 0; i < anchors.length - 1; i++) {
    const [x0, y0] = anchors[i];
    const [x1, y1] = anchors[i + 1];
    if (w >= x0 && w <= x1) {
      const t = (w - x0) / (x1 - x0);
      return Math.round((y0 + (y1 - y0) * t) * 1000) / 1000;
    }
  }
  return 0.55;
}

export function getBossDifficultyScale(artifactsWeight: number): BossDifficultyScale {
  const clamped = Math.max(0, Math.min(3, Math.floor(artifactsWeight))) as 0 | 1 | 2 | 3;
  const base = BOSS_DIFFICULTY_SCALES[clamped];
  const powerMultiplier = getContinuousBossPowerMultiplier(artifactsWeight);
  const pct = Math.round(powerMultiplier * 100);
  if (Math.abs(artifactsWeight - clamped) < 0.01) {
    return base;
  }
  return {
    ...base,
    powerMultiplier,
    label: `${pct}% Poder — Preparo Parcial (${artifactsWeight.toFixed(1)}/3.0)`,
  };
}

export function getScaledBossStats(artifactsWeight: number): StatBlock {
  const scale = getContinuousBossPowerMultiplier(artifactsWeight);
  const hpMpScale = Math.max(0.55, scale);
  const offenseScale = Math.max(0.58, scale);
  return {
    maxHp: Math.round(BOSS_BASE_STATS.maxHp * hpMpScale),
    maxMp: Math.round(BOSS_BASE_STATS.maxMp * hpMpScale),
    atk: Math.round(BOSS_BASE_STATS.atk * offenseScale),
    mag: Math.round(BOSS_BASE_STATS.mag * offenseScale),
    def: Math.round(BOSS_BASE_STATS.def * Math.max(0.64, scale)),
    spd: Math.round(BOSS_BASE_STATS.spd * Math.max(0.75, scale)),
    crit: Math.round(BOSS_BASE_STATS.crit * Math.max(0.72, scale)),
    eva: Math.round(BOSS_BASE_STATS.eva * Math.max(0.65, scale)),
  };
}

// ----------------------------------------------------------------------------
// 2. TABELA DE MOVES DO BOSS (VARIÂNCIA ALTA + RESPOSTAS SEMI-ADAPTATIVAS)
// ----------------------------------------------------------------------------
export const BOSS_MOVES: BossMove[] = [
  {
    id: 'boss-blade-refactor',
    name: 'Corte de Refatoração',
    kind: 'melee',
    powerMultiplier: 1.15,
    mpCost: 0,
    hitCount: 1,
    damageVariance: [0.85, 1.22],
    expression: 1, // Sorriso Confiante
    animTrack: 'meleeAttack', // Linha 2: Esgrima Arcana roxa
    quote: 'Seu roteiro de entrevista tem código morto. Deixa eu limpar isso!',
  },
  {
    id: 'boss-fullstack-flurry',
    name: 'Combo Fullstack (Front + Back)',
    kind: 'melee',
    powerMultiplier: 0.78,
    mpCost: 28,
    hitCount: 2,
    damageVariance: [0.84, 1.24],
    expression: 11, // Focado/Determinado
    animTrack: 'meleeAttack', // Linha 2
    quote: 'Vue 3 no primeiro corte, Java Spring Boot no segundo!',
  },
  {
    id: 'boss-void-query',
    name: 'Query do Vazio',
    kind: 'magic',
    powerMultiplier: 1.38,
    mpCost: 34,
    hitCount: 1,
    damageVariance: [0.86, 1.24],
    expression: 0, // Neutro/Analítico
    animTrack: 'magicCast', // Linha 3: Espada Mágica e Magias do Vazio
    quote: 'SELECT * FROM suas_defesas WHERE vulnerabilidade = TRUE.',
  },
  {
    id: 'boss-guard-breaker',
    name: 'Hotfix Quebra-Guarda',
    kind: 'melee',
    powerMultiplier: 1.28,
    mpCost: 32,
    hitCount: 1,
    damageVariance: [0.9, 1.2],
    pierceDefend: true,
    expression: 9, // Modo Boss
    animTrack: 'meleeAttack',
    quote: 'Acha que ficar na defensiva segura um deploy crítico? Minha lâmina atravessa sua guarda!',
    statusEffect: {
      type: 'technical-debt',
      duration: 2,
      potency: 20, // reduz DEF do jogador em 20%
    },
  },
  {
    id: 'boss-mana-siphon',
    name: 'Auditoria de Memória (Sifão Arcano)',
    kind: 'magic',
    powerMultiplier: 1.08,
    mpCost: 24,
    hitCount: 1,
    damageVariance: [0.86, 1.18],
    drainPlayerMp: 24,
    restoreBossMp: 38,
    expression: 4, // Pensativo
    animTrack: 'rangedAttack',
    quote: 'Detectei vazamento na sua reserva arcana. Vou realocar esse MP para a minha pilha!',
  },
  {
    id: 'boss-scope-creep',
    name: 'Contra-Pergunta de Arquitetura',
    kind: 'debuff',
    powerMultiplier: 0.94,
    mpCost: 28,
    hitCount: 1,
    damageVariance: [0.84, 1.18],
    expression: 3, // Questionando/Indignado
    animTrack: 'rangedAttack', // Linha 3
    quote: 'E qual é o plano de escalabilidade e observabilidade da vaga mesmo?',
    statusEffect: {
      type: 'scope-creep',
      duration: 2,
      potency: 22, // reduz ATK/MAG do jogador em 22%
    },
  },
  {
    id: 'boss-burnout-aura',
    name: 'Pressão de Deadline',
    kind: 'debuff',
    powerMultiplier: 0.98,
    mpCost: 34,
    hitCount: 1,
    damageVariance: [0.86, 1.2],
    expression: 2, // Cético/Irritado
    animTrack: 'magicCast', // Linha 3
    quote: 'Seis anos de experiência em produção não se avaliam com pergunta genérica.',
    statusEffect: {
      type: 'burnout',
      duration: 2,
      potency: 24, // dano contínuo por turno
    },
  },
  {
    id: 'boss-docker-barrier',
    name: 'Container Blindado (Docker Shield)',
    kind: 'buff',
    powerMultiplier: 0,
    mpCost: 26,
    hitCount: 1,
    selfBuffAtkMagPct: 12,
    expression: 4, // Pensativo
    animTrack: 'defend', // Linha 0 C5..C8
    quote: 'Isolando o ambiente em container imutável. Tente atravessar isso agora.',
    statusEffect: {
      type: 'shield',
      duration: 2,
      potency: 35, // reduz dano recebido pelo Boss em 35%
    },
  },
  {
    id: 'boss-arcane-overclock',
    name: 'Refatoração de Emergência',
    kind: 'buff',
    powerMultiplier: 0,
    mpCost: 42,
    hitCount: 1,
    healBossHpPct: 0.08,
    selfBuffAtkMagPct: 18,
    expression: 11, // Focado/Determinado
    animTrack: 'magicCast',
    quote: 'Ajustando arquitetura em tempo real — otimizei meu núcleo e amplifiquei meu ritmo!',
  },
  {
    id: 'boss-limit-singularity',
    name: 'LIMIT BREAK: Deploy em Sexta-Feira às 18h',
    kind: 'limit-break',
    powerMultiplier: 2.05,
    mpCost: 0,
    hitCount: 3,
    damageVariance: [0.9, 1.15],
    pierceDefend: true,
    expression: 8, // Fúria/Limit Break
    animTrack: 'limitBreak', // Linha 3 C5..C8 (esferas e auras violetas)
    quote: 'Chega de aquecimento! Vou subir em produção AGORA e testar seus reflexos ao limite!',
    statusEffect: {
      type: 'technical-debt',
      duration: 2,
      potency: 18,
    },
  },
];

export const BOSS_LIMIT_MOVE = BOSS_MOVES.find((m) => m.kind === 'limit-break')!;

export interface BossAiContext {
  bossHpRatio: number; // 0..1
  bossMp: number;
  bossLimitGauge: number; // 0..100
  bossHasShield: boolean;
  playerHpRatio: number; // 0..1
  playerIsBuffed: boolean;
  turnNumber: number;
  lastMoveId?: string;
  // Telemetria semi-adaptativa contra o recrutador (opcionais para retrocompatibilidade)
  playerDefending?: boolean;
  consecutiveDefends?: number;
  playerMpRatio?: number;
  playerPrimaryStyle?: AffinityType;
  playerRecentActions?: PlayerCombatActionTag[];
  bossHasPowerBuff?: boolean;
}

/**
 * IA Semi-Adaptativa do Final Boss (Janyel Lima):
 * - Limit Gauge >= 100 dispara obrigatoriamente o Limit Break.
 * - Observa padrões do recrutador (defesa repetida, spam de magia/skills, buffs, estilo da classe)
 *   e reage com contragolpes táticos (Quebra-Guarda, Sifão Arcano, Docker Shield, Overclock, Burst).
 * - Na Fase 2 (<= 45% HP), aumenta pressão ofensiva e usa Refatoração de Emergência se estiver sem buff.
 * - Evita repetir o mesmo movimento duas vezes seguidas para manter imprevisibilidade.
 */
export function selectAdaptiveBossMove(
  ctx: BossAiContext,
  rng: () => number = Math.random,
): BossMove {
  if (ctx.bossLimitGauge >= 100) {
    return BOSS_LIMIT_MOVE;
  }

  const normalMoves = BOSS_MOVES.filter(
    (m) => m.kind !== 'limit-break' && m.mpCost <= ctx.bossMp,
  );

  if (normalMoves.length === 0) {
    return BOSS_MOVES[0];
  }

  const recent = ctx.playerRecentActions ?? [];
  const lastThree = recent.slice(-3);
  const magicCount = lastThree.filter((a) => a === 'skill-magic').length;
  const physicalCount = lastThree.filter((a) => a === 'attack' || a === 'skill-physical').length;
  const defendCount = lastThree.filter((a) => a === 'defend').length;
  const itemCount = lastThree.filter((a) => a === 'item').length;
  const isPhaseTwo = ctx.bossHpRatio <= 0.45;

  const weighted = normalMoves.map((move) => {
    let weight = 10;

    if (move.id === ctx.lastMoveId) {
      weight *= 0.2;
    }

    // 1) Anti-Turtle: se jogador defendeu agora ou está defensivo, quebra a guarda ou se buffa!
    if (move.id === 'boss-guard-breaker') {
      if (ctx.playerDefending) weight += 24;
      if ((ctx.consecutiveDefends ?? 0) >= 2 || defendCount >= 2) weight += 18;
      if (ctx.playerHpRatio < 0.4) weight += 8;
    }

    // 2) Anti-Caster: se jogador usa muita magia ou classe arcana com MP alto, drena MP!
    if (move.id === 'boss-mana-siphon') {
      if (magicCount >= 1) weight += 16;
      if (ctx.playerPrimaryStyle === 'magic') weight += 10;
      if ((ctx.playerMpRatio ?? 0.5) >= 0.45) weight += 8;
      if (ctx.bossMp < 120) weight += 16;
    }

    // 3) Docker Shield: reage a pressão física pesada ou HP abaixo de 65%
    if (move.id === 'boss-docker-barrier') {
      if (ctx.bossHasShield) {
        weight = 0.4;
      } else {
        if (ctx.bossHpRatio < 0.65) weight += 14;
        if (physicalCount >= 2 || ctx.playerPrimaryStyle === 'melee') weight += 12;
        if (ctx.turnNumber <= 1) weight = 3;
      }
    }

    // 4) Refatoração de Emergência (cura 10% + buff +22% ATK/MAG): fase 2 ou punição contra passividade
    if (move.id === 'boss-arcane-overclock') {
      if (ctx.bossHasPowerBuff || ctx.bossHpRatio > 0.78) {
        weight = 1;
      } else {
        if (isPhaseTwo) weight += 18;
        if (ctx.playerDefending || itemCount >= 1) weight += 12;
      }
    }

    // 5) Debuffs contra jogador bufado ou heals frequentes
    if (move.kind === 'debuff') {
      if (ctx.playerIsBuffed) weight += 15;
      if (move.id === 'boss-burnout-aura' && itemCount >= 1) weight += 10;
      if (move.id === 'boss-scope-creep' && (magicCount >= 1 || physicalCount >= 2)) weight += 8;
    }

    // 6) Pressão ofensiva em Fase 2 e finalização de jogador com HP baixo
    if (move.id === 'boss-fullstack-flurry') {
      if (isPhaseTwo) weight += 15;
      if (ctx.playerPrimaryStyle === 'ranged') weight += 8;
    }

    if (move.id === 'boss-void-query') {
      if (ctx.playerHpRatio < 0.38) weight += 16;
      if (isPhaseTwo) weight += 10;
    }

    return { move, weight: Math.max(0.2, weight) };
  });

  const totalWeight = weighted.reduce((acc, item) => acc + item.weight, 0);
  let roll = rng() * totalWeight;

  for (const item of weighted) {
    roll -= item.weight;
    if (roll <= 0) {
      return item.move;
    }
  }

  return weighted[weighted.length - 1].move;
}
