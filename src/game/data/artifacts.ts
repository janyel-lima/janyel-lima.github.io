// ============================================================================
// OS 24 ARTEFATOS LENDÁRIOS (3 POR NPC) + MOTOR DE SMART-MATCH
// Slots: mainHand, offHand, armor, accessory, gloves, boots
// ============================================================================

import type {
  AffinityType,
  Artifact,
  ClassId,
  EquipSlot,
  EquipmentLoadout,
  NpcId,
} from '../types';
import { CLASSES } from './classesAndSkills';

export const ARTIFACTS: Record<string, Artifact> = {
  // ==========================================================================
  // 1. KAEL (Mercador Arcano — Magia / Distância)
  // ==========================================================================
  'art-kael-staff': {
    id: 'art-kael-staff',
    name: 'Cajado de Cache Quântico',
    npcId: 'kael',
    slot: 'mainHand',
    affinity: 'magic',
    rarity: 'legendary',
    weaponStyle: 'one-handed',
    statBonuses: { mag: 18, maxMp: 35, crit: 6 },
    passiveTag: 'Reduz o custo de MP das skills arcanas em 15%.',
    exclusiveSkillId: 'skill-dual-cast',
    lore: 'Forjado com cristais de memória da Sala de Servidores da Orion Corp.',
  },
  'art-kael-gloves': {
    id: 'art-kael-gloves',
    name: 'Luvas do Conjurador de APIs',
    npcId: 'kael',
    slot: 'gloves',
    affinity: 'magic',
    rarity: 'legendary',
    statBonuses: { mag: 12, spd: 6, crit: 8 },
    passiveTag: '+10% de chance extra de disparo duplo em magias.',
    exclusiveSkillId: 'passive-dual-cast',
    lore: 'Teclados mecânicos parecem responder antes mesmo do toque dos dedos.',
  },
  'art-kael-boots': {
    id: 'art-kael-boots',
    name: 'Botas de Latência Zero',
    npcId: 'kael',
    slot: 'boots',
    affinity: 'hybrid',
    rarity: 'legendary',
    statBonuses: { spd: 12, eva: 10, maxMp: 20 },
    passiveTag: 'Permite agir antes de contra-ataques mágicos do Boss.',
    lore: 'Roteamento direto no plano astral — 0ms garantido.',
  },

  // ==========================================================================
  // 2. EIRIK LEEMER (Antigo Colega — Melee / Magia)
  // ==========================================================================
  'art-henrique-greatsword': {
    id: 'art-henrique-greatsword',
    name: 'Montante do Código Limpo',
    npcId: 'henrique',
    slot: 'mainHand',
    affinity: 'melee',
    rarity: 'legendary',
    weaponStyle: 'two-handed',
    statBonuses: { atk: 24, maxHp: 35, crit: 8 },
    passiveTag: 'Ignora 20% da DEF em golpes físicos de duas mãos.',
    exclusiveSkillId: 'skill-two-handed',
    lore: 'Uma lâmina pesada gravada com os princípios SOLID em runas de titânio.',
  },
  'art-henrique-armor': {
    id: 'art-henrique-armor',
    name: 'Couraça de Produção Estável',
    npcId: 'henrique',
    slot: 'armor',
    affinity: 'melee',
    rarity: 'legendary',
    statBonuses: { maxHp: 65, def: 16 },
    passiveTag: 'Reduz todo dano físico recebido em 12%.',
    exclusiveSkillId: 'passive-two-handed',
    lore: 'Aguentou três Black Fridays consecutivas sem downtime.',
  },
  'art-henrique-gloves': {
    id: 'art-henrique-gloves',
    name: 'Manoplas de Code Review',
    npcId: 'henrique',
    slot: 'gloves',
    affinity: 'hybrid',
    rarity: 'legendary',
    statBonuses: { atk: 12, def: 8, crit: 6 },
    passiveTag: 'Aumenta o multiplicador crítico em +15%.',
    lore: 'Aprova apenas código impecável e esmaga gambiarra no primeiro turno.',
  },

  // ==========================================================================
  // 3. NORBERTO ROSA (Gerente — Melee / Empunhadura Dupla)
  // ==========================================================================
  'art-valdir-blade': {
    id: 'art-valdir-blade',
    name: 'Sabre de ROI Implacável',
    npcId: 'valdir',
    slot: 'mainHand',
    affinity: 'melee',
    rarity: 'legendary',
    weaponStyle: 'one-handed',
    statBonuses: { atk: 17, spd: 6, crit: 7 },
    passiveTag: 'Acertos físicos geram +5 de Pressão da Entrevista.',
    exclusiveSkillId: 'skill-dual-wield',
    pairArtifactId: 'art-valdir-offhand',
    lore: 'Lâmina executiva calibrada para cortar custos e defesas no mesmo movimento.',
  },
  'art-valdir-offhand': {
    id: 'art-valdir-offhand',
    name: 'Adaga de KPI Sombria',
    npcId: 'valdir',
    slot: 'offHand',
    affinity: 'melee',
    rarity: 'legendary',
    weaponStyle: 'one-handed',
    statBonuses: { atk: 14, crit: 10, spd: 5 },
    passiveTag: 'Em Empunhadura Dupla, adiciona +20% de dano bônus no segundo golpe.',
    exclusiveSkillId: 'passive-dual-wield',
    lore: 'A arma gêmea da Sala Executiva — só empunhada por quem domina métricas em dose dupla.',
  },
  'art-valdir-armor': {
    id: 'art-valdir-armor',
    name: 'Terno Blindado do Conselho',
    npcId: 'valdir',
    slot: 'armor',
    affinity: 'hybrid',
    rarity: 'legendary',
    statBonuses: { maxHp: 55, def: 14, atk: 6 },
    passiveTag: 'Concede resistência contra debuffs corporativos.',
    lore: 'Alfaiataria corporativa tecida com fibra de kevlar e autoridade executiva.',
  },

  // ==========================================================================
  // 4. M'AIQ, O VERDADEIRO / KHAJIIT (Distância / Magia)
  // ==========================================================================
  'art-khajiit-bow': {
    id: 'art-khajiit-bow',
    name: 'Arco Composto de Elsweyr-Tech',
    npcId: 'khajiit',
    slot: 'mainHand',
    affinity: 'ranged',
    rarity: 'legendary',
    weaponStyle: 'bow',
    statBonuses: { atk: 19, crit: 14, spd: 8 },
    passiveTag: 'Disparos múltiplos têm chance de perfurar escudos.',
    exclusiveSkillId: 'skill-triple-arrow',
    lore: 'Feito de fibra de carbono e tinta estelar da impressora 3D do Open Space.',
  },
  'art-khajiit-accessory': {
    id: 'art-khajiit-accessory',
    name: 'Amuleto de Overclock Felino',
    npcId: 'khajiit',
    slot: 'accessory',
    affinity: 'ranged',
    rarity: 'legendary',
    statBonuses: { crit: 12, eva: 12, spd: 7 },
    passiveTag: 'Garante primeiro turno no início do combate contra o Boss.',
    exclusiveSkillId: 'passive-triple-arrow',
    lore: "M'aiq garante: nenhum recrutador pisca mais rápido com isto no pescoço.",
  },
  'art-khajiit-boots': {
    id: 'art-khajiit-boots',
    name: 'Botas Silenciosas de Fibra Óptica',
    npcId: 'khajiit',
    slot: 'boots',
    affinity: 'ranged',
    rarity: 'legendary',
    statBonuses: { spd: 14, eva: 12, atk: 5 },
    passiveTag: 'Esquivar de um ataque concede +12 de Pressão da Entrevista.',
    lore: 'Permitem cruzar o Open Space sem acionar uma única reunião de alinhamento.',
  },

  // ==========================================================================
  // 5. NATHYS SILVA (Tech Lead — Melee / Suporte Tático)
  // ==========================================================================
  'art-helena-sword': {
    id: 'art-helena-sword',
    name: 'Lâmina da Sprint Perfeita',
    npcId: 'helena',
    slot: 'mainHand',
    affinity: 'melee',
    rarity: 'legendary',
    weaponStyle: 'one-handed',
    statBonuses: { atk: 18, spd: 8, maxHp: 20 },
    passiveTag: 'Aumenta o dano em +15% enquanto Grito de Sprint estiver ativo.',
    exclusiveSkillId: 'skill-sprint-shout',
    lore: 'Usada para fatiar backlogs impossíveis em entregas limpas.',
  },
  'art-helena-armor': {
    id: 'art-helena-armor',
    name: 'Jaleco Tático de Liderança',
    npcId: 'helena',
    slot: 'armor',
    affinity: 'hybrid',
    rarity: 'legendary',
    statBonuses: { maxHp: 55, def: 13, spd: 6 },
    passiveTag: 'Buffs aplicados pelo jogador duram +1 turno.',
    exclusiveSkillId: 'passive-sprint-shout',
    lore: 'Símbolo da squad mais veloz que já passou pela Orion Corp.',
  },
  'art-helena-boots': {
    id: 'art-helena-boots',
    name: 'Botas de Burndown Acelerado',
    npcId: 'helena',
    slot: 'boots',
    affinity: 'melee',
    rarity: 'legendary',
    statBonuses: { spd: 13, atk: 7, def: 5 },
    passiveTag: 'Reduz penalidades de lentidão e garante postura ofensiva.',
    lore: 'Cada passo encurta a distância entre o planejamento e o deploy.',
  },

  // ==========================================================================
  // 6. BEATRIZ SANTOS (Designer de Produto — Distância / Criatividade)
  // ==========================================================================
  'art-bia-bow': {
    id: 'art-bia-bow',
    name: 'Arco Prismático de Vetores',
    npcId: 'bia',
    slot: 'mainHand',
    affinity: 'ranged',
    rarity: 'legendary',
    weaponStyle: 'bow',
    statBonuses: { atk: 14, mag: 14, crit: 10 },
    passiveTag: 'Escala simultaneamente com ATK e MAG em ataques criativos.',
    exclusiveSkillId: 'skill-creative-overclock',
    lore: 'Dispara curvas Bézier perfeitas com brilho neon impossível de ignorar.',
  },
  'art-bia-gloves': {
    id: 'art-bia-gloves',
    name: 'Luvas de Prototipagem Relâmpago',
    npcId: 'bia',
    slot: 'gloves',
    affinity: 'ranged',
    rarity: 'legendary',
    statBonuses: { atk: 9, mag: 9, crit: 9, spd: 6 },
    passiveTag: '+20% de preenchimento de Pressão da Entrevista em críticos.',
    exclusiveSkillId: 'passive-creative-overclock',
    lore: 'Transformam rabiscos de guardanapo em golpes críticos devastadores.',
  },
  'art-bia-accessory': {
    id: 'art-bia-accessory',
    name: 'Broche Estelar do Lounge',
    npcId: 'bia',
    slot: 'accessory',
    affinity: 'hybrid',
    rarity: 'legendary',
    statBonuses: { maxMp: 30, mag: 10, eva: 8, crit: 8 },
    passiveTag: 'Começa o combate com 25% de Pressão da Entrevista carregada.',
    lore: 'O acessório favorito da Beatriz Santos — brilha mais forte quando a criatividade fala alto.',
  },

  // ==========================================================================
  // 7. ESPECTRO (Antigo Recrutador — Magia / Legado)
  // ==========================================================================
  'art-espectro-grimoire': {
    id: 'art-espectro-grimoire',
    name: 'Grimório das Entrevistas Perdidas',
    npcId: 'espectro',
    slot: 'offHand',
    affinity: 'magic',
    rarity: 'legendary',
    weaponStyle: 'focus',
    statBonuses: { mag: 19, maxMp: 40, def: 6 },
    passiveTag: 'Magias penetram 25% da resistência arcana do Boss.',
    exclusiveSkillId: 'skill-echo-past',
    lore: 'Contém todas as perguntas que fizeram recrutadores anteriores tremerem.',
  },
  'art-espectro-accessory': {
    id: 'art-espectro-accessory',
    name: 'Crachá Espectral de 2019',
    npcId: 'espectro',
    slot: 'accessory',
    affinity: 'magic',
    rarity: 'legendary',
    statBonuses: { maxHp: 35, maxMp: 30, mag: 12, eva: 7 },
    passiveTag: 'Reforça Memória do Legado restaurando 35% de HP ao evitar derrota.',
    exclusiveSkillId: 'passive-echo-past',
    lore: 'Ainda carrega a assinatura magnética do andar antes da grande refatoração.',
  },
  'art-espectro-gloves': {
    id: 'art-espectro-gloves',
    name: 'Luvas Etéreas do Vazio',
    npcId: 'espectro',
    slot: 'gloves',
    affinity: 'hybrid',
    rarity: 'legendary',
    statBonuses: { mag: 13, atk: 8, crit: 7 },
    passiveTag: 'Concede 15% de drenagem de MP sobre o dano mágico causado.',
    lore: 'Frias ao toque, mas insuperáveis para conter a energia violeta de Janyel.',
  },

  // ==========================================================================
  // 8. DONA CIDA (Guardiã da Cantina — Suporte / Magia)
  // ==========================================================================
  'art-cida-thermos': {
    id: 'art-cida-thermos',
    name: 'Relíquia Térmica do Blend Sagrado',
    npcId: 'cida',
    slot: 'offHand',
    affinity: 'magic',
    rarity: 'legendary',
    weaponStyle: 'focus',
    statBonuses: { maxHp: 50, maxMp: 45, mag: 14 },
    passiveTag: 'Aumenta a cura de habilidades e consumíveis em +30%.',
    exclusiveSkillId: 'skill-coffee-break',
    lore: 'Mantém o café na temperatura divina por toda a eternidade corporativa.',
  },
  'art-cida-armor': {
    id: 'art-cida-armor',
    name: 'Avental Rúnico da Cantina',
    npcId: 'cida',
    slot: 'armor',
    affinity: 'hybrid',
    rarity: 'legendary',
    statBonuses: { maxHp: 75, def: 15, maxMp: 25 },
    passiveTag: 'Imunidade total a Burnout e regeneração extra de HP por turno.',
    exclusiveSkillId: 'passive-coffee-break',
    lore: 'Nenhum estresse de deadline atravessa o tecido abençoado por Dona Cida.',
  },
  'art-cida-boots': {
    id: 'art-cida-boots',
    name: 'Sandálias Confortáveis da Sabedoria',
    npcId: 'cida',
    slot: 'boots',
    affinity: 'hybrid',
    rarity: 'legendary',
    statBonuses: { maxHp: 40, spd: 9, eva: 9, def: 6 },
    passiveTag: 'Recupera 8 MP sempre que o jogador usa Defender ou Pausa pro Café.',
    lore: 'Quem trabalha o dia inteiro em pé sabe o valor de uma base inabalável.',
  },
};

export const ARTIFACT_LIST: Artifact[] = Object.values(ARTIFACTS);

export function getNpcArtifacts(npcId: NpcId): Artifact[] {
  return ARTIFACT_LIST.filter((a) => a.npcId === npcId);
}

export interface SmartMatchResult {
  primary: Artifact;
  offHandPair: Artifact | null;
  adaptedForClass: boolean;
  reason: string;
}

function affinityMatchesClass(
  artifactAffinity: AffinityType | 'hybrid',
  classId: ClassId,
): number {
  if (artifactAffinity === 'hybrid') return 2;
  const cls = CLASSES[classId];
  if (cls.primaryAffinity === artifactAffinity) return 4;
  if (cls.secondaryAffinity === artifactAffinity) return 3;
  return 0;
}

/**
 * Gera uma arma gêmea para a Mão 2 quando o jogador possui Empunhadura Dupla
 * e recebe uma arma de uma mão sem par pré-definido.
 */
function synthesizeDualWieldPair(mainWeapon: Artifact, classId: ClassId): Artifact {
  if (mainWeapon.pairArtifactId && ARTIFACTS[mainWeapon.pairArtifactId]) {
    return ARTIFACTS[mainWeapon.pairArtifactId];
  }

  const cls = CLASSES[classId];
  const isMagicLeaning =
    cls.primaryAffinity === 'magic' || cls.secondaryAffinity === 'magic';

  return {
    id: `${mainWeapon.id}-pair`,
    name: `${mainWeapon.name} (Gêmea)`,
    npcId: mainWeapon.npcId,
    slot: 'offHand',
    affinity: mainWeapon.affinity,
    rarity: 'legendary',
    weaponStyle: 'one-handed',
    statBonuses: {
      atk: Math.round((mainWeapon.statBonuses.atk ?? 10) * 0.75),
      mag: isMagicLeaning ? Math.round((mainWeapon.statBonuses.mag ?? 8) * 0.8) : undefined,
      crit: (mainWeapon.statBonuses.crit ?? 4) + 3,
      spd: 4,
    },
    passiveTag: 'Par gerado por Empunhadura Dupla: amplia combo de ataque duplo.',
    lore: `Réplica espelhada forjada especialmente para a Empunhadura Dupla de um ${cls.name}.`,
  };
}

/**
 * Adapta uma arma incompatível com a classe caso todos os demais slots do NPC já estejam ocupados.
 */
function adaptWeaponToClass(artifact: Artifact, classId: ClassId): { item: Artifact; adapted: boolean } {
  if (artifact.slot !== 'mainHand') {
    return { item: artifact, adapted: false };
  }
  const cls = CLASSES[classId];
  if (affinityMatchesClass(artifact.affinity, classId) >= 3) {
    return { item: artifact, adapted: false };
  }

  const primaryStat = Math.max(artifact.statBonuses.atk ?? 0, artifact.statBonuses.mag ?? 0, 16);
  const adaptedBonuses = { ...artifact.statBonuses };

  if (cls.primaryAffinity === 'magic') {
    adaptedBonuses.mag = primaryStat;
    adaptedBonuses.maxMp = (adaptedBonuses.maxMp ?? 0) + 20;
    return {
      adapted: true,
      item: {
        ...artifact,
        name: `${artifact.name} [Foco Arcano]`,
        affinity: 'magic',
        weaponStyle: 'one-handed',
        statBonuses: adaptedBonuses,
      },
    };
  }

  if (cls.primaryAffinity === 'ranged') {
    adaptedBonuses.atk = primaryStat;
    adaptedBonuses.crit = (adaptedBonuses.crit ?? 6) + 6;
    return {
      adapted: true,
      item: {
        ...artifact,
        name: `${artifact.name} [Calibre Ranged]`,
        affinity: 'ranged',
        weaponStyle: 'bow',
        statBonuses: adaptedBonuses,
      },
    };
  }

  adaptedBonuses.atk = primaryStat;
  adaptedBonuses.maxHp = (adaptedBonuses.maxHp ?? 0) + 20;
  return {
    adapted: true,
    item: {
      ...artifact,
      name: `${artifact.name} [Forja Melee]`,
      affinity: 'melee',
      weaponStyle: 'one-handed',
      statBonuses: adaptedBonuses,
    },
  };
}

/**
 * Motor de Smart-Match:
 * 1) Avalia os 3 artefatos lendários do NPC;
 * 2) Prioriza slots vagos no equipamento do jogador e afinidade compatível com a classe;
 * 3) Se o jogador possuir Empunhadura Dupla e receber arma de 1 mão (ou estiver no pool do Norberto Rosa),
 *    entrega automaticamente o par de armas na Mão 2;
 * 4) Garante que o artefato nunca destoe da classe ativa.
 */
export function smartMatchArtifactReward(
  npcId: NpcId,
  classId: ClassId,
  currentEquipment: EquipmentLoadout,
  hasDualWield: boolean,
  alreadyOwnedIds: string[] = [],
): SmartMatchResult {
  const pool = getNpcArtifacts(npcId);
  if (pool.length === 0) {
    throw new Error(`No artifacts configured for NPC ${npcId}`);
  }

  const scored = pool.map((artifact) => {
    let score = 0;
    const isSlotEmpty = currentEquipment[artifact.slot as EquipSlot] === null;
    const isAlreadyOwned = alreadyOwnedIds.includes(artifact.id);

    // Forte prioridade para preencher slots vazios
    if (isSlotEmpty) score += 10;
    if (isAlreadyOwned) score -= 20;

    // Afinidade com a classe
    score += affinityMatchesClass(artifact.affinity, classId) * 3;

    // Se possui Empunhadura Dupla, valoriza armas one-handed ou offHand se livres
    if (hasDualWield) {
      if (artifact.slot === 'mainHand' && artifact.weaponStyle === 'one-handed' && isSlotEmpty) {
        score += 6;
      }
      if (artifact.slot === 'offHand' && isSlotEmpty) {
        score += 4;
      }
    } else if (artifact.slot === 'offHand' && artifact.weaponStyle === 'one-handed') {
      // Sem Empunhadura Dupla, offHand de arma física tem prioridade menor que foco mágico/armadura
      score -= 6;
    }

    return { artifact, score, isSlotEmpty };
  });

  scored.sort((a, b) => b.score - a.score);
  const best = scored[0].artifact;

  const { item: primary, adapted } = adaptWeaponToClass(best, classId);

  let offHandPair: Artifact | null = null;
  if (
    hasDualWield &&
    primary.slot === 'mainHand' &&
    primary.weaponStyle === 'one-handed' &&
    currentEquipment.offHand === null
  ) {
    offHandPair = synthesizeDualWieldPair(primary, classId);
  }

  const reason = offHandPair
    ? `Smart-Match selecionou ${primary.name} + par ${offHandPair.name} aproveitando sua Empunhadura Dupla.`
    : adapted
      ? `Smart-Match adaptou ${primary.name} para potencializar sua classe ${CLASSES[classId].name}.`
      : `Smart-Match escolheu ${primary.name} para preencher o slot ${primary.slot} em sinergia com ${CLASSES[classId].name}.`;

  return {
    primary,
    offHandPair,
    adaptedForClass: adapted,
    reason,
  };
}

// ----------------------------------------------------------------------------
// 3. POOL EXPANDIDO DE EQUIPAMENTOS DE EXPLORAÇÃO (20 ITENS EM TODOS OS 6 SLOTS)
// ----------------------------------------------------------------------------
export const EXPLORATION_LOOT_POOL: Artifact[] = [
  // --- MÃO 1 (mainHand) ---
  {
    id: 'loot-teclado-mecanico-rgb',
    name: 'Teclado Mecânico Switch Violeta',
    npcId: 'kael',
    slot: 'mainHand',
    affinity: 'melee',
    rarity: 'magic',
    weaponStyle: 'one-handed',
    statBonuses: { atk: 12, spd: 4, crit: 5 },
    lore: 'Esquecido em uma gaveta da Orion Corp — cada tecla dispara golpes precisos.',
    difficultyWeight: 0,
  },
  {
    id: 'loot-caneta-estilografica-runica',
    name: 'Caneta Tinteiro de Fluxo Arcano',
    npcId: 'kael',
    slot: 'mainHand',
    affinity: 'magic',
    rarity: 'magic',
    weaponStyle: 'one-handed',
    statBonuses: { mag: 14, maxMp: 20, crit: 4 },
    lore: 'Tinta encantada capaz de redigir cláusulas técnicas que ampliam o poder arcano.',
    difficultyWeight: 0,
  },
  {
    id: 'loot-apontador-laser-sniper',
    name: 'Apresentador Laser de Precisão',
    npcId: 'khajiit',
    slot: 'mainHand',
    affinity: 'ranged',
    rarity: 'magic',
    weaponStyle: 'bow',
    statBonuses: { atk: 11, crit: 10, spd: 5 },
    lore: 'Usado em reuniões executivas para mirar exatamente nas falhas do slide adversário.',
    difficultyWeight: 0,
  },
  {
    id: 'loot-regua-titanio-duas-maos',
    name: 'Régua de Arquitetura em Titânio',
    npcId: 'henrique',
    slot: 'mainHand',
    affinity: 'melee',
    rarity: 'magic',
    weaponStyle: 'two-handed',
    statBonuses: { atk: 18, maxHp: 22, def: 4 },
    lore: 'Pesada e inflexível — recompensa quem combate no estilo Duas Mãos.',
    difficultyWeight: 0,
  },
  {
    id: 'loot-cetro-router-5ghz',
    name: 'Bastão Roteador Dual-Band',
    npcId: 'espectro',
    slot: 'mainHand',
    affinity: 'magic',
    rarity: 'magic',
    weaponStyle: 'one-handed',
    statBonuses: { mag: 15, spd: 5, maxMp: 18 },
    lore: 'Canaliza feitiços sem perda de pacote mesmo em salas blindadas.',
    difficultyWeight: 0,
  },
  {
    id: 'loot-besta-postit-tatico',
    name: 'Lançador de Post-its Balístico',
    npcId: 'bia',
    slot: 'mainHand',
    affinity: 'ranged',
    rarity: 'magic',
    weaponStyle: 'bow',
    statBonuses: { atk: 13, mag: 7, crit: 8 },
    lore: 'Dispara lembretes afiados a distância com acurácia de designer sênior.',
    difficultyWeight: 0,
  },

  // --- MÃO 2 (offHand) ---
  {
    id: 'loot-caderno-postit-tatico',
    name: 'Fichário Kanban Blindado',
    npcId: 'helena',
    slot: 'offHand',
    affinity: 'hybrid',
    rarity: 'common',
    weaponStyle: 'focus',
    statBonuses: { def: 8, maxHp: 22, spd: 3 },
    lore: 'Capa dura reforçada com notas de retrospectiva que absorvem impacto técnico.',
    difficultyWeight: 0,
  },
  {
    id: 'loot-adaga-estilete-sprint',
    name: 'Estilete de Corte de Escopo',
    npcId: 'valdir',
    slot: 'offHand',
    affinity: 'melee',
    rarity: 'magic',
    weaponStyle: 'one-handed',
    statBonuses: { atk: 11, crit: 7, spd: 4 },
    lore: 'Lâmina secundária leve para quem domina Empunhadura Dupla em negociações.',
    difficultyWeight: 0,
  },
  {
    id: 'loot-caneca-termica-orion',
    name: 'Caneca Térmica da Diretoria',
    npcId: 'cida',
    slot: 'offHand',
    affinity: 'magic',
    rarity: 'magic',
    weaponStyle: 'focus',
    statBonuses: { mag: 10, maxMp: 26, def: 4 },
    lore: 'Conserva o foco quente mesmo nas entrevistas mais longas da tarde.',
    difficultyWeight: 0,
  },
  {
    id: 'loot-tablet-auditoria-v2',
    name: 'Tablet de Métricas Holográficas',
    npcId: 'valdir',
    slot: 'offHand',
    affinity: 'hybrid',
    rarity: 'magic',
    weaponStyle: 'focus',
    statBonuses: { def: 9, mag: 8, crit: 6 },
    lore: 'Exibe gráficos em tempo real que antecipam os argumentos do oponente.',
    difficultyWeight: 0,
  },

  // --- ARMADURA (armor) ---
  {
    id: 'loot-blazer-antistatico',
    name: 'Blazer Antiestático de Auditoria',
    npcId: 'valdir',
    slot: 'armor',
    affinity: 'hybrid',
    rarity: 'magic',
    statBonuses: { def: 12, maxHp: 32, eva: 4 },
    lore: 'Tecido inteligente que repele pressão de última hora e estática de racks.',
    difficultyWeight: 0,
  },
  {
    id: 'loot-moletom-hackathon',
    name: 'Moletom Edição Hackathon',
    npcId: 'bia',
    slot: 'armor',
    affinity: 'magic',
    rarity: 'common',
    statBonuses: { def: 7, maxMp: 28, mag: 6 },
    lore: 'Confortável e impregnado de inspiração criativa de madrugadas de código.',
    difficultyWeight: 0,
  },
  {
    id: 'loot-colete-devops-kevlar',
    name: 'Colete DevOps de Alta Disponibilidade',
    npcId: 'helena',
    slot: 'armor',
    affinity: 'melee',
    rarity: 'magic',
    statBonuses: { maxHp: 46, def: 11, atk: 5 },
    lore: 'Projetado para aguentar incidentes críticos com 99,99% de uptime.',
    difficultyWeight: 0,
  },

  // --- ACESSÓRIO (accessory) ---
  {
    id: 'loot-cracha-visitante-vip',
    name: 'Crachá Magnético Nível Sênior',
    npcId: 'henrique',
    slot: 'accessory',
    affinity: 'hybrid',
    rarity: 'magic',
    statBonuses: { atk: 5, mag: 5, crit: 6, spd: 4 },
    lore: 'Abre atalhos mentais e impõe respeito instantâneo em bancas avaliadoras.',
    difficultyWeight: 0,
  },
  {
    id: 'loot-headset-cancelamento',
    name: 'Headset de Cancelamento Arcano',
    npcId: 'espectro',
    slot: 'accessory',
    affinity: 'magic',
    rarity: 'magic',
    statBonuses: { mag: 9, def: 5, maxMp: 20 },
    lore: 'Filtra distrações do open space e ecoa perguntas certas no momento exato.',
    difficultyWeight: 0,
  },
  {
    id: 'loot-relogio-pomodoro-runico',
    name: 'Relógio Pomodoro Rúnico',
    npcId: 'helena',
    slot: 'accessory',
    affinity: 'ranged',
    rarity: 'magic',
    statBonuses: { spd: 7, crit: 8, eva: 5 },
    lore: 'Marca ciclos perfeitos de 25 minutos, mantendo seu ritmo implacável.',
    difficultyWeight: 0,
  },

  // --- LUVAS (gloves) ---
  {
    id: 'loot-luvas-ergonomicas',
    name: 'Luvas Ergonômicas de Digitação',
    npcId: 'henrique',
    slot: 'gloves',
    affinity: 'melee',
    rarity: 'common',
    statBonuses: { atk: 7, crit: 6, spd: 3 },
    lore: 'Aumentam a cadência de ações sem sacrificar a firmeza do aperto de mão.',
    difficultyWeight: 0,
  },
  {
    id: 'loot-luvas-mesa-digitalizadora',
    name: 'Luvas de Mesa Digitalizadora Neon',
    npcId: 'bia',
    slot: 'gloves',
    affinity: 'magic',
    rarity: 'magic',
    statBonuses: { mag: 10, crit: 7, maxMp: 14 },
    lore: 'Reduzem atrito em gestos arcanos e traços vetoriais de alta precisão.',
    difficultyWeight: 0,
  },

  // --- BOTAS (boots) ---
  {
    id: 'loot-tenis-corredor-agil',
    name: 'Tênis de Sprint no Corredor',
    npcId: 'khajiit',
    slot: 'boots',
    affinity: 'ranged',
    rarity: 'magic',
    statBonuses: { spd: 9, eva: 8, maxHp: 14 },
    lore: 'Solado silencioso perfeito para cruzar o escritório e esquivar de pegadinhas.',
    difficultyWeight: 0,
  },
  {
    id: 'loot-mocassim-diretoria',
    name: 'Mocassim Executivo Amortecido',
    npcId: 'cida',
    slot: 'boots',
    affinity: 'hybrid',
    rarity: 'magic',
    statBonuses: { def: 7, spd: 7, maxHp: 22, eva: 5 },
    lore: 'Conforto aprovado por Dona Cida para encarar bancas sem perder a base.',
    difficultyWeight: 0,
  },
];

export function rollRandomExplorationLoot(
  alreadyOwnedIds: string[] = [],
  rng: () => number = Math.random,
): Artifact {
  const ownedSet = new Set(alreadyOwnedIds);
  const candidates = EXPLORATION_LOOT_POOL.filter((item) => !ownedSet.has(item.id));
  const pool = candidates.length > 0 ? candidates : EXPLORATION_LOOT_POOL;
  const idx = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
  const picked = pool[idx];
  return {
    ...picked,
    statBonuses: { ...picked.statBonuses },
  };
}

/**
 * Gera a versão MVP (2/3 sub-objetivos concluídos) de um Artefato Lendário:
 * - 80% dos bônus de status (mínimo 2)
 * - Mantém a passiva exclusiva (passiveTag)
 * - Peso 0.8 na escala do Boss
 */
export function createMvpArtifact(base: Artifact): Artifact {
  const scaledBonuses: Partial<Record<keyof Artifact['statBonuses'], number>> = {};
  for (const [key, val] of Object.entries(base.statBonuses)) {
    if (typeof val === 'number') {
      scaledBonuses[key as keyof Artifact['statBonuses']] = Math.max(2, Math.round(val * 0.8));
    }
  }
  return {
    ...base,
    id: `${base.id}-mvp`,
    name: `${base.name} (MVP)`,
    rarity: 'mvp',
    isMvp: true,
    isPrototype: false,
    difficultyWeight: 0.8,
    statBonuses: scaledBonuses,
    lore: `[Versão MVP — 2/3 etapas concluídas] ${base.lore}`,
  };
}


