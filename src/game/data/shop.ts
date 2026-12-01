// ============================================================================
// LOJA DINÂMICA DA ORION CORP (KAEL OU VENDING MACHINE ARCANA)
// Estoque base + itens mágicos/consumíveis condicionais aos 3 NPCs da run.
// ============================================================================

import type { NpcId, ShopItem } from '../types';

export const SHOP_ITEMS: ShopItem[] = [
  // ==========================================================================
  // ESTOQUE BASE (SEMPRE DISPONÍVEL NO KAEL E NA VENDING MACHINE ARCANA)
  // ==========================================================================
  {
    id: 'item-cafe-expresso',
    name: 'Café Expresso Duplo',
    category: 'consumable',
    price: 35,
    maxStock: 6,
    description: 'Restaura 90 HP instantaneamente. O combustível oficial de entrevistas longas.',
    effect: { healHp: 90 },
  },
  {
    id: 'item-elixir-foco',
    name: 'Elixir de Foco Técnico',
    category: 'consumable',
    price: 40,
    maxStock: 5,
    description: 'Restaura 55 MP para manter suas skills ativas em sequência.',
    effect: { healMp: 55 },
  },
  {
    id: 'item-antidoto-burnout',
    name: 'Soro Anti-Burnout',
    category: 'consumable',
    price: 55,
    maxStock: 4,
    description: 'Remove todos os debuffs (Burnout, Scope Creep, Dívida Técnica) e cura 50 HP.',
    effect: { healHp: 50, cureDebuffs: true },
  },
  {
    id: 'item-tonico-pressao',
    name: 'Tônico de Pressão Corporativa',
    category: 'buff',
    price: 65,
    maxStock: 3,
    description: 'Aumenta a barra de Pressão da Entrevista (Limit Gauge) em +45%.',
    effect: { limitGain: 45 },
  },
  {
    id: 'item-manual-entrevista',
    name: 'Manual de Perguntas Afiadas',
    category: 'buff',
    price: 75,
    maxStock: 3,
    description: 'Eleva ATK e MAG em +25% por 3 turnos de combate.',
    effect: { tempAtkPct: 25, tempMagPct: 25, durationTurns: 3 },
  },
  {
    id: 'item-blazer-reforcado',
    name: 'Blazer Corporativo Reforçado',
    category: 'gear',
    price: 110,
    maxStock: 1,
    gearSlot: 'armor',
    gearBonuses: { maxHp: 35, def: 8 },
    description: 'Equipamento comum de Armadura (+35 HP, +8 DEF) para cobrir slots vazios.',
    effect: {},
  },
  {
    id: 'item-oculos-analiticos',
    name: 'Óculos de Leitura de Currículo',
    category: 'gear',
    price: 95,
    maxStock: 1,
    gearSlot: 'accessory',
    gearBonuses: { crit: 8, mag: 6, atk: 5 },
    description: 'Acessório comum (+8% Crit, +6 MAG, +5 ATK) compatível com qualquer build.',
    effect: {},
  },
  {
    id: 'item-sapato-social-agil',
    name: 'Sapato Social de Fibra Leve',
    category: 'gear',
    price: 90,
    maxStock: 1,
    gearSlot: 'boots',
    gearBonuses: { spd: 7, eva: 6 },
    description: 'Botas comuns (+7 SPD, +6% EVA) para melhorar iniciativa na entrevista.',
    effect: {},
  },

  // ==========================================================================
  // ITENS CONDICIONAIS POR NPC PRESENTE NA RUN (1 EXCLUSIVO POR NPC)
  // ==========================================================================
  {
    id: 'item-kael-cristal-mana',
    name: 'Cristal de Cache Puro',
    category: 'consumable',
    price: 85,
    maxStock: 3,
    requiredNpcId: 'kael',
    description: '[Exclusivo Kael] Restaura 100% do MP e concede +20% MAG por 2 turnos.',
    effect: { healMp: 200, tempMagPct: 20, durationTurns: 2 },
  },
  {
    id: 'item-henrique-pergaminho-solid',
    name: 'Pergaminho de Refatoração',
    category: 'buff',
    price: 90,
    maxStock: 2,
    requiredNpcId: 'henrique',
    description: '[Exclusivo Henrique] Concede +35% ATK e +20% DEF por 3 turnos.',
    effect: { tempAtkPct: 35, tempDefPct: 20, durationTurns: 3 },
  },
  {
    id: 'item-valdir-planilha-kpi',
    name: 'Planilha de KPI Blindada',
    category: 'buff',
    price: 95,
    maxStock: 2,
    requiredNpcId: 'valdir',
    description: '[Exclusivo Sr. Valdir] Eleva DEF em +40% por 3 turnos e adiciona +30 de Pressão.',
    effect: { tempDefPct: 40, limitGain: 30, durationTurns: 3 },
  },
  {
    id: 'item-khajiit-po-estelar',
    name: 'Pó de Lua & Silício',
    category: 'relic',
    price: 105,
    maxStock: 2,
    requiredNpcId: 'khajiit',
    description: "[Exclusivo J'Zargo-Tech] +30% ATK, +30% MAG e +35 de Pressão por 2 turnos.",
    effect: { tempAtkPct: 30, tempMagPct: 30, limitGain: 35, durationTurns: 2 },
  },
  {
    id: 'item-helena-energetico-sprint',
    name: 'Energético de Fechamento de Sprint',
    category: 'consumable',
    price: 80,
    maxStock: 3,
    requiredNpcId: 'helena',
    description: '[Exclusivo Helena] Restaura 120 HP, 40 MP e +25% ATK por 2 turnos.',
    effect: { healHp: 120, healMp: 40, tempAtkPct: 25, durationTurns: 2 },
  },
  {
    id: 'item-bia-tablet-inspiracao',
    name: 'Sketch de Inspiração Neon',
    category: 'relic',
    price: 85,
    maxStock: 2,
    requiredNpcId: 'bia',
    description: '[Exclusivo Bia] Enche +65% da barra de Pressão da Entrevista e cura debuffs.',
    effect: { limitGain: 65, cureDebuffs: true },
  },
  {
    id: 'item-espectro-amuleto-segunda-chance',
    name: 'Selo da Segunda Entrevista',
    category: 'relic',
    price: 130,
    maxStock: 1,
    requiredNpcId: 'espectro',
    description: '[Exclusivo Espectro] Relíquia de ressurreição automática (revive com 50% HP) ou cura 160 HP.',
    effect: { healHp: 160, revive: true },
  },
  {
    id: 'item-cida-combo-cantina',
    name: 'Combo Lendário: Café & Bolo',
    category: 'consumable',
    price: 75,
    maxStock: 3,
    requiredNpcId: 'cida',
    description: '[Exclusivo Dona Cida] Restaura 180 HP, 70 MP e limpa todos os debuffs.',
    effect: { healHp: 180, healMp: 70, cureDebuffs: true },
  },
];

export const SHOP_ITEM_MAP: Record<string, ShopItem> = Object.fromEntries(
  SHOP_ITEMS.map((item) => [item.id, item]),
);

/**
 * Retorna o catálogo dinâmico da loja filtrando itens base + itens exclusivos dos 3 NPCs ativos.
 * Quando Kael está na run, oferece 10% de desconto de mercador; caso contrário, usa preço cheio na Vending Machine.
 */
export function getDynamicShopCatalog(activeNpcIds: NpcId[]): ShopItem[] {
  const activeSet = new Set<NpcId>(activeNpcIds);
  const hasKaelDiscount = activeSet.has('kael');

  return SHOP_ITEMS.filter(
    (item) => !item.requiredNpcId || activeSet.has(item.requiredNpcId),
  ).map((item) => ({
    ...item,
    price: hasKaelDiscount ? Math.max(15, Math.round(item.price * 0.9)) : item.price,
  }));
}

export function createInitialShopStock(activeNpcIds: NpcId[]): Record<string, number> {
  const catalog = getDynamicShopCatalog(activeNpcIds);
  const stock: Record<string, number> = {};
  for (const item of catalog) {
    stock[item.id] = item.maxStock;
  }
  return stock;
}
