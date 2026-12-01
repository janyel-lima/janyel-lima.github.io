// ============================================================================
// FINAL BOSS: JANYEL LIMA (SPELLSWORD FULLSTACK)
// Escala de dificuldade por artefatos (0..3) + tabela de moves adaptativa
// vinculada às linhas da nyel-combat-sprit (9x6).
// ============================================================================

import type {
  BossDifficultyScale,
  BossMove,
  StatBlock,
} from '../types';

export const BOSS_BASE_STATS: StatBlock = {
  maxHp: 920,
  maxMp: 300,
  atk: 54,
  mag: 58,
  def: 34,
  spd: 28,
  crit: 18,
  eva: 12,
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
      'Com os 3 artefatos da run, você mapeou completamente a trajetória do candidato e domina o ritmo.',
  },
};

export function getBossDifficultyScale(artifactsCollectedCount: number): BossDifficultyScale {
  const clamped = Math.max(0, Math.min(3, Math.floor(artifactsCollectedCount))) as 0 | 1 | 2 | 3;
  return BOSS_DIFFICULTY_SCALES[clamped];
}

export function getScaledBossStats(artifactsCollectedCount: number): StatBlock {
  const scale = getBossDifficultyScale(artifactsCollectedCount).powerMultiplier;
  return {
    maxHp: Math.round(BOSS_BASE_STATS.maxHp * scale),
    maxMp: Math.round(BOSS_BASE_STATS.maxMp * scale),
    atk: Math.round(BOSS_BASE_STATS.atk * scale),
    mag: Math.round(BOSS_BASE_STATS.mag * scale),
    def: Math.round(BOSS_BASE_STATS.def * Math.max(0.65, scale)),
    spd: Math.round(BOSS_BASE_STATS.spd * Math.max(0.75, scale)),
    crit: Math.round(BOSS_BASE_STATS.crit * Math.max(0.7, scale)),
    eva: Math.round(BOSS_BASE_STATS.eva * Math.max(0.65, scale)),
  };
}

// ----------------------------------------------------------------------------
// 2. TABELA DE MOVES DO BOSS (LINHAS 2 E 3 DE boss_combat_sprite.png)
// ----------------------------------------------------------------------------
export const BOSS_MOVES: BossMove[] = [
  {
    id: 'boss-blade-refactor',
    name: 'Corte de Refatoração',
    kind: 'melee',
    powerMultiplier: 1.05,
    mpCost: 0,
    hitCount: 1,
    expression: 1, // Sorriso Confiante
    animTrack: 'meleeAttack', // Linha 2: Esgrima Arcana roxa
    quote: 'Seu roteiro de entrevista tem código morto. Deixa eu limpar isso!',
  },
  {
    id: 'boss-fullstack-flurry',
    name: 'Combo Fullstack (Front + Back)',
    kind: 'melee',
    powerMultiplier: 0.72,
    mpCost: 22,
    hitCount: 2,
    expression: 11, // Focado/Determinado
    animTrack: 'meleeAttack', // Linha 2
    quote: 'Vue 3 no primeiro corte, Java Spring Boot no segundo!',
  },
  {
    id: 'boss-void-query',
    name: 'Query do Vazio',
    kind: 'magic',
    powerMultiplier: 1.25,
    mpCost: 26,
    hitCount: 1,
    expression: 0, // Neutro/Analítico
    animTrack: 'magicCast', // Linha 3: Espada Mágica e Magias do Vazio
    quote: 'SELECT * FROM suas_defesas WHERE vulnerabilidade = TRUE.',
  },
  {
    id: 'boss-scope-creep',
    name: 'Contra-Pergunta de Arquitetura',
    kind: 'debuff',
    powerMultiplier: 0.85,
    mpCost: 24,
    hitCount: 1,
    expression: 3, // Questionando/Indignado
    animTrack: 'rangedAttack', // Linha 3
    quote: 'E qual é o plano de escalabilidade e observabilidade da vaga mesmo?',
    statusEffect: {
      type: 'scope-creep',
      duration: 2,
      potency: 20, // reduz ATK/MAG do jogador em 20%
    },
  },
  {
    id: 'boss-burnout-aura',
    name: 'Pressão de Deadline',
    kind: 'debuff',
    powerMultiplier: 0.9,
    mpCost: 28,
    hitCount: 1,
    expression: 2, // Cético/Irritado
    animTrack: 'magicCast', // Linha 3
    quote: 'Seis anos de experiência em produção não se avaliam com pergunta genérica.',
    statusEffect: {
      type: 'burnout',
      duration: 2,
      potency: 18, // dano contínuo leve por turno
    },
  },
  {
    id: 'boss-docker-barrier',
    name: 'Container Blindado (Docker Shield)',
    kind: 'buff',
    powerMultiplier: 0,
    mpCost: 20,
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
    id: 'boss-limit-singularity',
    name: 'LIMIT BREAK: Deploy em Sexta-Feira às 18h',
    kind: 'limit-break',
    powerMultiplier: 1.95,
    mpCost: 0,
    hitCount: 3,
    expression: 8, // Fúria/Limit Break
    animTrack: 'limitBreak', // Linha 3 C5..C8 (esferas e auras violetas)
    quote: 'Chega de aquecimento! Vou subir em produção AGORA e testar seus reflexos ao limite!',
    statusEffect: {
      type: 'technical-debt',
      duration: 2,
      potency: 15,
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
}

/**
 * Seleciona de forma adaptativa o próximo golpe do Boss:
 * - Limit Gauge >= 100 dispara obrigatoriamente o Limit Break.
 * - Abaixo de 55% HP sem escudo, aumenta peso do Docker Shield e combos.
 * - Se jogador estiver bufado, prioriza Contra-Pergunta de Arquitetura (debuff).
 * - Evita repetir o mesmo movimento duas vezes seguidas quando há alternativas.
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

  const weighted = normalMoves.map((move) => {
    let weight = 10;

    if (move.id === ctx.lastMoveId) {
      weight *= 0.25;
    }

    if (move.id === 'boss-docker-barrier') {
      if (ctx.bossHasShield) {
        weight = 0.5;
      } else if (ctx.bossHpRatio < 0.6) {
        weight += 16;
      } else if (ctx.turnNumber <= 1) {
        weight = 2;
      }
    }

    if (move.kind === 'debuff' && ctx.playerIsBuffed) {
      weight += 12;
    }

    if (move.id === 'boss-fullstack-flurry' && ctx.bossHpRatio < 0.5) {
      weight += 14;
    }

    if (move.id === 'boss-void-query' && ctx.playerHpRatio < 0.35) {
      weight += 10;
    }

    return { move, weight };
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
