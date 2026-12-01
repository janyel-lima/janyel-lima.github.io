// ============================================================================
// OS 8 NPCS DO ESCRITÓRIO ORION CORP — DESAFIO AO RECRUTADOR
// Cada run sorteia exatamente 3 dos 8 NPCs (56 combinações possíveis).
// ============================================================================

import type { NPC, NpcId } from '../types';
import { NPC_SPRITE_MAP } from './assets';

export const NPCS: Record<NpcId, NPC> = {
  kael: {
    id: 'kael',
    name: 'Kael',
    roleTitle: 'Mercador de Suprimentos Arcanos',
    archetype: 'Vendedor & Especialista em Dual Cast',
    personality:
      'Carismático, pragmático e sempre pronto para negociar itens raros por créditos corporativos.',
    primaryAffinity: 'magic',
    secondaryAffinity: 'ranged',
    faceIndex: NPC_SPRITE_MAP.kael.faceIndex,
    staticSprite: {
      row: NPC_SPRITE_MAP.kael.staticRow,
      col: NPC_SPRITE_MAP.kael.staticCol,
    },
    spawnZoneId: 'reception',
    spawnPosition: { x: 0.34, y: 0.67 },
    questId: 'quest-kael',
    skillId: 'skill-dual-cast',
    artifactIds: ['art-kael-staff', 'art-kael-gloves', 'art-kael-boots'],
    unlocksDoorId: 'door-server-room',
    isMerchant: true,
    shortGreeting:
      'Ei, {playerName}! Se vai encarar o Janyel lá em cima sem equipamento, vai virar estatística. Dá uma olhada no meu estoque!',
  },
  henrique: {
    id: 'henrique',
    name: 'Eirik Leemer',
    roleTitle: 'Engenheiro Sênior (Antigo Colega)',
    archetype: 'Veterano de Código & Mestre de Duas Mãos',
    personality:
      'Calmo, experiente e direto ao ponto. Trabalhou lado a lado com Janyel em sistemas críticos de produção.',
    primaryAffinity: 'melee',
    secondaryAffinity: 'magic',
    faceIndex: NPC_SPRITE_MAP.henrique.faceIndex,
    staticSprite: {
      row: NPC_SPRITE_MAP.henrique.staticRow,
      col: NPC_SPRITE_MAP.henrique.staticCol,
    },
    spawnZoneId: 'left-office',
    spawnPosition: { x: 0.14, y: 0.68 },
    questId: 'quest-henrique',
    skillId: 'skill-two-handed',
    artifactIds: ['art-henrique-greatsword', 'art-henrique-armor', 'art-henrique-gloves'],
    shortGreeting:
      '{playerName}, então você é quem vai conduzir a entrevista do Janyel hoje? Senta aí — tem um histórico de commits que você precisa ver.',
  },
  valdir: {
    id: 'valdir',
    name: 'Norberto Rosa',
    roleTitle: 'Gerente de Engenharia & Operações',
    archetype: 'Estrategista Corporativo & Mestre da Empunhadura Dupla',
    personality:
      'Exigente, obcecado por métricas, eficiência e entregas sem retrabalho. Respeita quem entrega resultado.',
    primaryAffinity: 'melee',
    secondaryAffinity: 'ranged',
    faceIndex: NPC_SPRITE_MAP.valdir.faceIndex,
    staticSprite: {
      row: NPC_SPRITE_MAP.valdir.staticRow,
      col: NPC_SPRITE_MAP.valdir.staticCol,
    },
    spawnZoneId: 'reception',
    spawnPosition: { x: 0.68, y: 0.67 },
    questId: 'quest-valdir',
    skillId: 'skill-dual-wield',
    artifactIds: ['art-valdir-blade', 'art-valdir-offhand', 'art-valdir-armor'],
    unlocksDoorId: 'door-executive-room',
    shortGreeting:
      'Pontualidade conta pontos, {playerName}. Mas contra o Janyel, você vai precisar de duas lâminas afiadas: visão técnica e KPI na ponta da língua.',
  },
  khajiit: {
    id: 'khajiit',
    name: "M'aiq, o Verdadeiro",
    roleTitle: 'Arquiteto de Hardware & Relíquias',
    archetype: 'Khajiit Engenheiro & Atirador 3-Arrow',
    personality:
      'Enigmático, astuto e fascinado por otimização extrema. Fala na terceira pessoa e guarda verdades curiosas.',
    primaryAffinity: 'ranged',
    secondaryAffinity: 'magic',
    faceIndex: NPC_SPRITE_MAP.khajiit.faceIndex,
    staticSprite: {
      row: NPC_SPRITE_MAP.khajiit.staticRow,
      col: NPC_SPRITE_MAP.khajiit.staticCol,
    },
    spawnZoneId: 'open-space',
    spawnPosition: { x: 0.74, y: 0.45 },
    questId: 'quest-khajiit',
    skillId: 'skill-triple-arrow',
    artifactIds: ['art-khajiit-bow', 'art-khajiit-accessory', 'art-khajiit-boots'],
    shortGreeting:
      "M'aiq sente o cheiro de recrutador corajoso... {playerName} tem moedas, ou prefere trocar um pequeno favor por precisão letal?",
  },
  helena: {
    id: 'helena',
    name: 'Nathys Silva',
    roleTitle: 'Tech Lead & Líder de Produto',
    archetype: 'Comandante de Squad & Grito de Sprint',
    personality:
      'Assertiva, inspiradora e focada em ritmo de execução. Sabe extrair o máximo potencial de qualquer squad.',
    primaryAffinity: 'melee',
    secondaryAffinity: 'ranged',
    faceIndex: NPC_SPRITE_MAP.helena.faceIndex,
    staticSprite: {
      row: NPC_SPRITE_MAP.helena.staticRow,
      col: NPC_SPRITE_MAP.helena.staticCol,
    },
    spawnZoneId: 'open-space',
    spawnPosition: { x: 0.535, y: 0.302 },
    questId: 'quest-helena',
    skillId: 'skill-sprint-shout',
    artifactIds: ['art-helena-sword', 'art-helena-armor', 'art-helena-boots'],
    unlocksDoorId: 'door-executive-room',
    shortGreeting:
      'Se quiser acompanhar o ritmo do Janyel na entrevista, {playerName}, precisa dominar a cadência de uma sprint de verdade.',
  },
  bia: {
    id: 'bia',
    name: 'Beatriz Santos',
    roleTitle: 'Designer de Produto & Amiga do Candidato',
    archetype: 'Criativa Dinâmica & Overclock Criativo',
    personality:
      'Bem-humorada, elétrica e cheia de referências visuais. Conhece o lado criativo e colaborativo do Janyel.',
    primaryAffinity: 'ranged',
    secondaryAffinity: 'magic',
    faceIndex: NPC_SPRITE_MAP.bia.faceIndex,
    staticSprite: {
      row: NPC_SPRITE_MAP.bia.staticRow,
      col: NPC_SPRITE_MAP.bia.staticCol,
    },
    spawnZoneId: 'open-space',
    spawnPosition: { x: 0.22, y: 0.40 },
    questId: 'quest-bia',
    skillId: 'skill-creative-overclock',
    artifactIds: ['art-bia-bow', 'art-bia-gloves', 'art-bia-accessory'],
    unlocksDoorId: 'door-main-canteen',
    shortGreeting:
      'Oiii, {playerName}! Você veio entrevistar o Janyel? Relaxa, ele parece chefão de RPG, mas adora um bom desafio criativo!',
  },
  espectro: {
    id: 'espectro',
    name: 'Espectro',
    roleTitle: 'Fantasma do Antigo Tech Recruiter',
    archetype: 'Alma do Legado & Eco do Passado',
    personality:
      'Solene, sarcástico e assombrado por entrevistas técnicas mal preparadas. Carrega segredos antigos da empresa.',
    primaryAffinity: 'magic',
    secondaryAffinity: 'melee',
    faceIndex: NPC_SPRITE_MAP.espectro.faceIndex,
    staticSprite: {
      row: NPC_SPRITE_MAP.espectro.staticRow,
      col: NPC_SPRITE_MAP.espectro.staticCol,
    },
    spawnZoneId: 'express-pantry',
    spawnPosition: { x: 0.83, y: 0.66 },
    questId: 'quest-espectro',
    skillId: 'skill-echo-past',
    artifactIds: ['art-espectro-grimoire', 'art-espectro-accessory', 'art-espectro-gloves'],
    unlocksDoorId: 'door-small-meeting',
    shortGreeting:
      'Escute bem, {playerName}... Eu já estive no seu lugar. Subestimei o candidato e fiquei preso neste andar para sempre.',
  },
  cida: {
    id: 'cida',
    name: 'Dona Cida',
    roleTitle: 'Guardiã da Cantina & Alquimista do Café',
    archetype: 'Suporte Supremo & Pausa pro Café',
    personality:
      'Acolhedora, perspicaz e respeitada até pela diretoria. Ninguém enfrenta uma reunião difícil sem o café dela.',
    primaryAffinity: 'magic',
    secondaryAffinity: 'ranged',
    faceIndex: NPC_SPRITE_MAP.cida.faceIndex,
    staticSprite: {
      row: NPC_SPRITE_MAP.cida.staticRow,
      col: NPC_SPRITE_MAP.cida.staticCol,
    },
    spawnZoneId: 'open-space',
    spawnPosition: { x: 0.62, y: 0.30 },
    questId: 'quest-cida',
    skillId: 'skill-coffee-break',
    artifactIds: ['art-cida-thermos', 'art-cida-armor', 'art-cida-boots'],
    unlocksDoorId: 'door-main-canteen',
    shortGreeting:
      'Oi, meu bem! {playerName}, né? Antes de subir para aquela sala gelada do Janyel, vem cá que a gente precisa reforçar esse estômago com café de verdade.',
  },
};

export const ALL_NPC_IDS: NpcId[] = [
  'kael',
  'henrique',
  'valdir',
  'khajiit',
  'helena',
  'bia',
  'espectro',
  'cida',
];

export const NPC_LIST: NPC[] = ALL_NPC_IDS.map((id) => NPCS[id]);

/**
 * Sorteia exatamente 3 NPCs distintos dentre os 8 disponíveis (56 combinações).
 * Aceita uma função RNG opcional para determinismo em testes e seeds de run.
 */
export function rollRunNpcs(rng: () => number = Math.random): [NpcId, NpcId, NpcId] {
  const pool = [...ALL_NPC_IDS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return [pool[0], pool[1], pool[2]];
}
