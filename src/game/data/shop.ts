// ============================================================================
// LOJA DINÂMICA & ROTATIVA DA ORION CORP (KAEL OU VENDING MACHINE ARCANA)
// Catálogo expandido (42 itens) separado por categorias + rotação a cada run!
// Economia coerente em Créditos Corporativos (45 G – 440 G).
// ============================================================================

import type { NpcId, ShopCategoryTab, ShopItem } from '../types';

export interface ShopCategoryMeta {
  id: ShopCategoryTab | 'all';
  label: string;
}

export const SHOP_CATEGORY_TABS: ShopCategoryMeta[] = [
  { id: 'all', label: 'Todos' },
  { id: 'consumables', label: 'Consumíveis' },
  { id: 'buffs', label: 'Táticos' },
  { id: 'weapons', label: 'Armas' },
  { id: 'armor_accessories', label: 'Armaduras & Acess.' },
  { id: 'relics', label: 'Relíquias & Exclusivos' },
];

export const SHOP_ITEMS: ShopItem[] = [
  // ==========================================================================
  // 1. CONSUMÍVEIS FIXOS (SEMPRE PRESENTES NA LOJA)
  // ==========================================================================
  {
    id: 'item-cafe-expresso',
    name: 'Café Coado da Recepção',
    category: 'consumable',
    shopTab: 'consumables',
    price: 45,
    maxStock: 6,
    description: 'Consumível Comum. Restaura 95 HP instantaneamente para aguentar entrevistas longas.',
    effect: { healHp: 95 },
  },
  {
    id: 'item-elixir-foco',
    name: 'Energético Zero Açúcar',
    category: 'consumable',
    shopTab: 'consumables',
    price: 55,
    maxStock: 5,
    description: 'Consumível Comum. Restaura 60 MP para manter suas skills ativas em sequência.',
    effect: { healMp: 60 },
  },
  {
    id: 'item-antidoto-burnout',
    name: 'Soro Anti-Burnout',
    category: 'consumable',
    shopTab: 'consumables',
    price: 60,
    maxStock: 4,
    description: 'Consumível Comum. Remove debuffs de combate (Burnout, Scope Creep, Dívida Técnica) e cura 55 HP.',
    effect: { healHp: 55, cureDebuffs: true },
  },
  {
    id: 'item-amuleto-hotfix-purificador',
    name: 'Amuleto de Hotfix (Purificador)',
    category: 'consumable',
    shopTab: 'consumables',
    price: 110,
    maxStock: 3,
    description: 'Purificador Arcano. Remove 1 Maldição ativa da run instantaneamente ao comprar/usar e restaura 50 HP.',
    effect: { purifyCurse: true, healHp: 50, cureDebuffs: true },
  },
  {
    id: 'item-pao-de-queijo',
    name: 'Pão de Queijo Encantado',
    category: 'consumable',
    shopTab: 'consumables',
    price: 115,
    maxStock: 4,
    description: 'Consumível Mágico. Restaura 150 HP e 40 MP com conforto mineiro instantâneo.',
    effect: { healHp: 150, healMp: 40 },
  },
  {
    id: 'item-elixir-espresso-raro',
    name: 'Elixir Espresso Duplo',
    category: 'consumable',
    shopTab: 'consumables',
    price: 230,
    maxStock: 2,
    description: 'Consumível Raro. Restaura 230 HP, 95 MP e remove todos os debuffs.',
    effect: { healHp: 230, healMp: 95, cureDebuffs: true },
  },

  // --- CONSUMÍVEIS ROTATIVOS (SORTEADOS A CADA NOVA RUN) ---
  {
    id: 'item-cha-camomila-runico',
    name: 'Chá de Camomila Rúnico',
    category: 'consumable',
    shopTab: 'consumables',
    rotatingPool: true,
    price: 75,
    maxStock: 4,
    description: '[Rotação da Run] Restaura 110 HP, remove debuffs e limpa o estresse de turno.',
    effect: { healHp: 110, cureDebuffs: true },
  },
  {
    id: 'item-cold-brew-arcano',
    name: 'Cold Brew de Baixa Latência',
    category: 'consumable',
    shopTab: 'consumables',
    rotatingPool: true,
    price: 105,
    maxStock: 3,
    description: '[Rotação da Run] Restaura 95 MP e acelera seus reflexos (+20% ATK por 2 turnos).',
    effect: { healMp: 95, tempAtkPct: 20, durationTurns: 2 },
  },
  {
    id: 'item-wrap-proteico-squad',
    name: 'Wrap Proteico da Squad',
    category: 'consumable',
    shopTab: 'consumables',
    rotatingPool: true,
    price: 140,
    maxStock: 3,
    description: '[Rotação da Run] Restaura 180 HP e eleva DEF em +20% por 2 turnos.',
    effect: { healHp: 180, tempDefPct: 20, durationTurns: 2 },
  },
  {
    id: 'item-capsula-restore-backup',
    name: 'Cápsula de Snapshot Completo',
    category: 'consumable',
    shopTab: 'consumables',
    rotatingPool: true,
    price: 260,
    maxStock: 1,
    description: '[Rotação da Run] Restaura 260 HP, 120 MP, limpa debuffs e purifica 1 Maldição.',
    effect: { healHp: 260, healMp: 120, cureDebuffs: true, purifyCurse: true },
  },

  // ==========================================================================
  // 2. ITENS TÁTICOS & BUFFS (FIXOS + ROTATIVOS)
  // ==========================================================================
  {
    id: 'item-tonico-pressao',
    name: 'Bomba de Memory Leak',
    category: 'buff',
    shopTab: 'buffs',
    price: 135,
    maxStock: 3,
    description: 'Tático Mágico. Aumenta a Pressão da Entrevista (Limit Gauge) em +45%.',
    effect: { limitGain: 45 },
  },
  {
    id: 'item-manual-entrevista',
    name: 'Poção de Refatoração',
    category: 'buff',
    shopTab: 'buffs',
    price: 150,
    maxStock: 3,
    description: 'Tático Mágico. Eleva ATK e MAG em +25% por 3 turnos de combate.',
    effect: { tempAtkPct: 25, tempMagPct: 25, durationTurns: 3 },
  },
  {
    id: 'item-pergaminho-firewall',
    name: 'Pergaminho de Firewall Corporativo',
    category: 'buff',
    shopTab: 'buffs',
    rotatingPool: true,
    price: 125,
    maxStock: 3,
    description: '[Rotação da Run] Eleva DEF em +35% por 3 turnos e cura 45 HP.',
    effect: { tempDefPct: 35, healHp: 45, durationTurns: 3 },
  },
  {
    id: 'item-adrenalina-pitch',
    name: 'Tônico de Pitch Relâmpago',
    category: 'buff',
    shopTab: 'buffs',
    rotatingPool: true,
    price: 165,
    maxStock: 2,
    description: '[Rotação da Run] Concede +30% ATK, +30% MAG e +25% Pressão por 2 turnos.',
    effect: { tempAtkPct: 30, tempMagPct: 30, limitGain: 25, durationTurns: 2 },
  },
  {
    id: 'item-selo-overclock-arcano',
    name: 'Selo de Overclock Arcano',
    category: 'buff',
    shopTab: 'buffs',
    rotatingPool: true,
    price: 145,
    maxStock: 2,
    description: '[Rotação da Run] +35% MAG por 3 turnos e recupera 45 MP imediatamente.',
    effect: { tempMagPct: 35, healMp: 45, durationTurns: 3 },
  },

  // ==========================================================================
  // 3. ARMAS (MÃO 1 & MÃO 2 — FIXAS + ROTATIVAS POR RUN)
  // ==========================================================================
  {
    id: 'item-caneta-tatica-comum',
    name: 'Caneta-Lâmina Corporativa',
    category: 'gear',
    shopTab: 'weapons',
    price: 160,
    maxStock: 1,
    gearSlot: 'mainHand',
    gearWeaponStyle: 'one-handed',
    gearBonuses: { atk: 10, mag: 8 },
    description: 'Arma Comum (Mão 1 · 1 Mão). +10 ATK, +8 MAG — opção sólida logo no início da run.',
    effect: {},
  },
  {
    id: 'item-prancheta-escudo-comum',
    name: 'Prancheta de Carbono',
    category: 'gear',
    shopTab: 'weapons',
    price: 150,
    maxStock: 1,
    gearSlot: 'offHand',
    gearWeaponStyle: 'focus',
    gearBonuses: { def: 8, maxMp: 15 },
    description: 'Foco/Escudo Comum (Mão 2). +8 DEF, +15 MP para cobrir a mão secundária.',
    effect: {},
  },
  {
    id: 'item-foco-secundario-magico',
    name: 'Grimório Auxiliar de Microsserviços',
    category: 'gear',
    shopTab: 'weapons',
    price: 390,
    maxStock: 1,
    gearSlot: 'offHand',
    gearWeaponStyle: 'focus',
    gearBonuses: { mag: 18, def: 10, maxMp: 35 },
    description: 'Foco Mágico (Mão 2). +18 MAG, +10 DEF, +35 MP.',
    effect: {},
  },
  {
    id: 'item-montante-jira-rot',
    name: 'Montante de Backlog Pesado',
    category: 'gear',
    shopTab: 'weapons',
    rotatingPool: true,
    price: 355,
    maxStock: 1,
    gearSlot: 'mainHand',
    gearWeaponStyle: 'two-handed',
    gearBonuses: { atk: 22, maxHp: 30, crit: 7 },
    description: '[Rotação · Mão 1 · 2 Mãos] +22 ATK, +30 HP, +7% CRIT. Sinergia brutal com Duas Mãos!',
    effect: {},
  },
  {
    id: 'item-arco-fibra-rot',
    name: 'Arco Composto de KPI',
    category: 'gear',
    shopTab: 'weapons',
    rotatingPool: true,
    price: 345,
    maxStock: 1,
    gearSlot: 'mainHand',
    gearWeaponStyle: 'bow',
    gearBonuses: { atk: 17, crit: 13, spd: 7 },
    description: '[Rotação · Mão 1 · Arco] +17 ATK, +13% CRIT, +7 SPD para Snipers e Arqueiros Rúnicos.',
    effect: {},
  },
  {
    id: 'item-cajado-rest-rot',
    name: 'Cajado RESTful de Cristal',
    category: 'gear',
    shopTab: 'weapons',
    rotatingPool: true,
    price: 365,
    maxStock: 1,
    gearSlot: 'mainHand',
    gearWeaponStyle: 'one-handed',
    gearBonuses: { mag: 19, maxMp: 35, crit: 6 },
    description: '[Rotação · Mão 1 · 1 Mão] +19 MAG, +35 MP, +6% CRIT para conjuradores.',
    effect: {},
  },
  {
    id: 'item-adaga-hotfix-rot',
    name: 'Adaga Gêmea de Hotfix',
    category: 'gear',
    shopTab: 'weapons',
    rotatingPool: true,
    price: 310,
    maxStock: 1,
    gearSlot: 'offHand',
    gearWeaponStyle: 'one-handed',
    gearBonuses: { atk: 14, crit: 9, spd: 6 },
    description: '[Rotação · Mão 2 · 1 Mão] +14 ATK, +9% CRIT, +6 SPD. Requer Empunhadura Dupla para equipar.',
    effect: {},
  },
  {
    id: 'item-katana-clean-code-rot',
    name: 'Katana de Clean Architecture',
    category: 'gear',
    shopTab: 'weapons',
    rotatingPool: true,
    price: 380,
    maxStock: 1,
    gearSlot: 'mainHand',
    gearWeaponStyle: 'one-handed',
    gearBonuses: { atk: 16, mag: 12, spd: 6, crit: 8 },
    description: '[Rotação · Mão 1 · 1 Mão] +16 ATK, +12 MAG, +6 SPD, +8% CRIT — ideal para Spellblade.',
    effect: {},
  },

  // ==========================================================================
  // 4. ARMADURAS, LUVAS, BOTAS & ACESSÓRIOS (FIXOS + ROTATIVOS)
  // ==========================================================================
  {
    id: 'item-blazer-reforcado',
    name: 'Blazer Corporativo Reforçado',
    category: 'gear',
    shopTab: 'armor_accessories',
    price: 195,
    maxStock: 1,
    gearSlot: 'armor',
    gearBonuses: { maxHp: 40, def: 9 },
    description: 'Armadura Comum. +40 HP, +9 DEF para resistir à pressão inicial.',
    effect: {},
  },
  {
    id: 'item-luvas-digitacao-comum',
    name: 'Luvas de Digitação Rápida',
    category: 'gear',
    shopTab: 'armor_accessories',
    price: 145,
    maxStock: 1,
    gearSlot: 'gloves',
    gearBonuses: { crit: 7, atk: 5, mag: 5 },
    description: 'Luvas Comuns. +7% CRIT, +5 ATK, +5 MAG.',
    effect: {},
  },
  {
    id: 'item-sapato-social-agil',
    name: 'Sapato Social de Fibra Leve',
    category: 'gear',
    shopTab: 'armor_accessories',
    price: 140,
    maxStock: 1,
    gearSlot: 'boots',
    gearBonuses: { spd: 7, eva: 6 },
    description: 'Botas Comuns. +7 SPD, +6% EVA para melhorar iniciativa na entrevista.',
    effect: {},
  },
  {
    id: 'item-oculos-analiticos',
    name: 'Óculos de Leitura de Currículo',
    category: 'gear',
    shopTab: 'armor_accessories',
    price: 175,
    maxStock: 1,
    gearSlot: 'accessory',
    gearBonuses: { crit: 8, mag: 7, atk: 6 },
    description: 'Acessório Comum. +8% CRIT, +7 MAG, +6 ATK.',
    effect: {},
  },
  {
    id: 'item-luvas-arcanas-runicas',
    name: 'Manoplas de Code Review Arcano',
    category: 'gear',
    shopTab: 'armor_accessories',
    price: 340,
    maxStock: 1,
    gearSlot: 'gloves',
    gearBonuses: { atk: 12, mag: 14, crit: 12 },
    description: 'Luvas Mágicas. +12 ATK, +14 MAG, +12% CRIT para builds avançadas.',
    effect: {},
  },
  {
    id: 'item-botas-teleporte-agil',
    name: 'Botas de Deploy Instantâneo',
    category: 'gear',
    shopTab: 'armor_accessories',
    price: 320,
    maxStock: 1,
    gearSlot: 'boots',
    gearBonuses: { spd: 14, eva: 12, maxHp: 25 },
    description: 'Botas Mágicas. +14 SPD, +12% EVA, +25 HP.',
    effect: {},
  },
  {
    id: 'item-sobretudo-kubernetes-rot',
    name: 'Sobretudo Orquestrador Kubernetes',
    category: 'gear',
    shopTab: 'armor_accessories',
    rotatingPool: true,
    price: 420,
    maxStock: 1,
    gearSlot: 'armor',
    gearBonuses: { maxHp: 75, def: 16, maxMp: 25 },
    description: '[Rotação · Armadura Mágica] +75 HP, +16 DEF, +25 MP — fortaleza corporativa.',
    effect: {},
  },
  {
    id: 'item-anel-headhunter-rot',
    name: 'Anel do Headhunter Lendário',
    category: 'gear',
    shopTab: 'armor_accessories',
    rotatingPool: true,
    price: 370,
    maxStock: 1,
    gearSlot: 'accessory',
    gearBonuses: { atk: 11, mag: 11, crit: 12, eva: 7 },
    description: '[Rotação · Acessório Mágico] +11 ATK, +11 MAG, +12% CRIT, +7% EVA.',
    effect: {},
  },
  {
    id: 'item-manto-zero-downtime-rot',
    name: 'Jaqueta Zero-Downtime',
    category: 'gear',
    shopTab: 'armor_accessories',
    rotatingPool: true,
    price: 360,
    maxStock: 1,
    gearSlot: 'armor',
    gearBonuses: { maxHp: 55, def: 13, spd: 8, eva: 7 },
    description: '[Rotação · Armadura Ágil] +55 HP, +13 DEF, +8 SPD, +7% EVA.',
    effect: {},
  },
  {
    id: 'item-bracelete-compilacao-rot',
    name: 'Bracelete de Compilação Instantânea',
    category: 'gear',
    shopTab: 'armor_accessories',
    rotatingPool: true,
    price: 315,
    maxStock: 1,
    gearSlot: 'gloves',
    gearBonuses: { spd: 9, crit: 11, atk: 10 },
    description: '[Rotação · Luvas Mágicas] +9 SPD, +11% CRIT, +10 ATK.',
    effect: {},
  },

  // ==========================================================================
  // 5. RELÍQUIAS & EXCLUSIVOS DOS NPCS DA RUN
  // ==========================================================================
  {
    id: 'item-pergaminho-rollback',
    name: 'Pergaminho de Rollback',
    category: 'relic',
    shopTab: 'relics',
    price: 270,
    maxStock: 1,
    description: 'Relíquia Rara. Garante 1 ressurreição automática contra golpe fatal ou cura 160 HP.',
    effect: { healHp: 160, revive: true },
  },
  {
    id: 'item-orbe-pressao-maxima-rot',
    name: 'Orbe de Entrevista Relâmpago',
    category: 'relic',
    shopTab: 'relics',
    rotatingPool: true,
    price: 245,
    maxStock: 1,
    description: '[Rotação · Relíquia] Carrega +75% de Pressão da Entrevista e restaura 50 MP.',
    effect: { limitGain: 75, healMp: 50 },
  },
  {
    id: 'item-kael-cristal-mana',
    name: 'Cristal de Cache Puro',
    category: 'consumable',
    shopTab: 'relics',
    price: 130,
    maxStock: 3,
    requiredNpcId: 'kael',
    description: '[Exclusivo Kael · Mágico] Restaura 100% do MP e concede +20% MAG por 2 turnos.',
    effect: { healMp: 200, tempMagPct: 20, durationTurns: 2 },
  },
  {
    id: 'item-henrique-pergaminho-solid',
    name: 'Pergaminho S.O.L.I.D. Avançado',
    category: 'buff',
    shopTab: 'relics',
    price: 145,
    maxStock: 2,
    requiredNpcId: 'henrique',
    description: '[Exclusivo Henrique · Mágico] Concede +35% ATK e +20% DEF por 3 turnos.',
    effect: { tempAtkPct: 35, tempDefPct: 20, durationTurns: 3 },
  },
  {
    id: 'item-valdir-planilha-kpi',
    name: 'Planilha de KPI Blindada',
    category: 'buff',
    shopTab: 'relics',
    price: 155,
    maxStock: 2,
    requiredNpcId: 'valdir',
    description: '[Exclusivo Sr. Valdir · Mágico] Eleva DEF em +40% por 3 turnos e adiciona +30% de Pressão.',
    effect: { tempDefPct: 40, limitGain: 30, durationTurns: 3 },
  },
  {
    id: 'item-khajiit-po-estelar',
    name: 'Moeda do Khajiit',
    category: 'relic',
    shopTab: 'relics',
    price: 250,
    maxStock: 2,
    requiredNpcId: 'khajiit',
    description: "[Exclusivo J'Zargo-Tech · Raro] +30% ATK, +30% MAG e +40% de Pressão por 2 turnos.",
    effect: { tempAtkPct: 30, tempMagPct: 30, limitGain: 40, durationTurns: 2 },
  },
  {
    id: 'item-helena-energetico-sprint',
    name: 'Energético de Fechamento de Sprint',
    category: 'consumable',
    shopTab: 'relics',
    price: 125,
    maxStock: 3,
    requiredNpcId: 'helena',
    description: '[Exclusivo Helena · Mágico] Restaura 120 HP, 40 MP e +25% ATK por 2 turnos.',
    effect: { healHp: 120, healMp: 40, tempAtkPct: 25, durationTurns: 2 },
  },
  {
    id: 'item-bia-tablet-inspiracao',
    name: 'Sketch de Inspiração Neon',
    category: 'relic',
    shopTab: 'relics',
    price: 225,
    maxStock: 2,
    requiredNpcId: 'bia',
    description: '[Exclusivo Bia · Raro] Enche +65% da barra de Pressão da Entrevista e cura debuffs.',
    effect: { limitGain: 65, cureDebuffs: true },
  },
  {
    id: 'item-espectro-amuleto-segunda-chance',
    name: 'Selo da Segunda Entrevista',
    category: 'relic',
    shopTab: 'relics',
    price: 260,
    maxStock: 1,
    requiredNpcId: 'espectro',
    description: '[Exclusivo Espectro · Raro] Relíquia de ressurreição automática (revive) ou cura 160 HP.',
    effect: { healHp: 160, revive: true },
  },
  {
    id: 'item-cida-combo-cantina',
    name: 'Combo Lendário: Café & Pão de Queijo',
    category: 'consumable',
    shopTab: 'relics',
    price: 120,
    maxStock: 3,
    requiredNpcId: 'cida',
    description: '[Exclusivo Dona Cida · Mágico] Restaura 180 HP, 70 MP e limpa todos os debuffs.',
    effect: { healHp: 180, healMp: 70, cureDebuffs: true },
  },
];

export const SHOP_ITEM_MAP: Record<string, ShopItem> = Object.fromEntries(
  SHOP_ITEMS.map((item) => [item.id, item]),
);

function createDeterministicRng(seed: number): () => number {
  let state = (seed >>> 0) || 1337;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

function pickRotatingSubset(items: ShopItem[], count: number, rng: () => number): ShopItem[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

function deriveFallbackSeed(activeNpcIds: NpcId[]): number {
  let hash = 2166136261;
  for (const id of activeNpcIds) {
    for (let i = 0; i < id.length; i++) {
      hash ^= id.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
  }
  return hash >>> 0;
}

export function getShopItemTab(item: ShopItem): ShopCategoryTab {
  if (item.shopTab) return item.shopTab;
  if (item.requiredNpcId || item.category === 'relic') return 'relics';
  if (item.category === 'gear') {
    return item.gearSlot === 'mainHand' || item.gearSlot === 'offHand'
      ? 'weapons'
      : 'armor_accessories';
  }
  if (item.category === 'buff') return 'buffs';
  return 'consumables';
}

/**
 * Retorna o catálogo dinâmico e rotativo da loja:
 * - Itens fixos de base (consumíveis, purificador, táticos, equipamentos comuns/mágicos e Rollback)
 * - 3 itens exclusivos dos 3 NPCs ativos
 * - Seleção rotativa atualizada a cada nova run (via runSeed):
 *   2 consumíveis rotativos + 2 táticos rotativos + 2 armas rotativas + 2 armaduras/acessórios rotativos + 1 relíquia rotativa.
 * Quando Kael está na run, oferece 10% de desconto de mercador.
 */
export function getDynamicShopCatalog(activeNpcIds: NpcId[], runSeed?: number): ShopItem[] {
  const activeSet = new Set<NpcId>(activeNpcIds);
  const hasKaelDiscount = activeSet.has('kael');
  const rng = createDeterministicRng(runSeed ?? deriveFallbackSeed(activeNpcIds));

  const fixedBase = SHOP_ITEMS.filter((item) => !item.requiredNpcId && !item.rotatingPool);
  const npcExclusives = SHOP_ITEMS.filter(
    (item) => Boolean(item.requiredNpcId) && activeSet.has(item.requiredNpcId!),
  );

  const rotConsumables = pickRotatingSubset(
    SHOP_ITEMS.filter((i) => i.rotatingPool && i.shopTab === 'consumables'),
    2,
    rng,
  );
  const rotBuffs = pickRotatingSubset(
    SHOP_ITEMS.filter((i) => i.rotatingPool && i.shopTab === 'buffs'),
    2,
    rng,
  );
  const rotWeapons = pickRotatingSubset(
    SHOP_ITEMS.filter((i) => i.rotatingPool && i.shopTab === 'weapons'),
    2,
    rng,
  );
  const rotArmor = pickRotatingSubset(
    SHOP_ITEMS.filter((i) => i.rotatingPool && i.shopTab === 'armor_accessories'),
    2,
    rng,
  );
  const rotRelics = pickRotatingSubset(
    SHOP_ITEMS.filter((i) => i.rotatingPool && i.shopTab === 'relics'),
    1,
    rng,
  );

  const combined = [
    ...fixedBase,
    ...rotConsumables,
    ...rotBuffs,
    ...rotWeapons,
    ...rotArmor,
    ...rotRelics,
    ...npcExclusives,
  ];

  return combined.map((item) => ({
    ...item,
    shopTab: getShopItemTab(item),
    price: hasKaelDiscount ? Math.max(20, Math.round(item.price * 0.9)) : item.price,
  }));
}

export function createInitialShopStock(
  activeNpcIds: NpcId[],
  runSeed?: number,
): Record<string, number> {
  const catalog = getDynamicShopCatalog(activeNpcIds, runSeed);
  const stock: Record<string, number> = {};
  for (const item of catalog) {
    stock[item.id] = item.maxStock;
  }
  return stock;
}
