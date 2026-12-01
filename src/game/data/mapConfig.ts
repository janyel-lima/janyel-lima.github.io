// ============================================================================
// CONFIGURAÇÃO DO MAPA ÚNICO (ORION CORP — mapa.png)
// Todas as coordenadas são normalizadas (0.0 a 1.0) relativas ao mapa renderizado.
// ============================================================================

import type {
  MapDoor,
  MapInteractable,
  MapZone,
  MapZoneId,
  NormalizedRect,
} from '../types';
import { GAME_ASSET_PATHS } from './assets';

export const MAP_CONFIG = {
  imageSrc: GAME_ASSET_PATHS.map,
  /** Aspect ratio aproximado da imagem mapa_e8a7aaf1.png (largura / altura) */
  aspectRatio: 0.72,
  /** Spawn inicial do jogador (logo acima das portas de vidro da entrada) */
  playerSpawn: { x: 0.50, y: 0.87 },
  /** Posição do Final Boss atrás da mesa executiva na Sala do Final Boss */
  bossPosition: { x: 0.29, y: 0.12 },
  /** Velocidade base de caminhada em unidades normalizadas por segundo */
  playerSpeed: 0.175,
  /** Raio de colisão circular/AABB do jogador (em unidades normalizadas) */
  playerHitbox: { halfW: 0.016, halfH: 0.012 },
  /** Posição da Vending Machine Arcana (ativa se Kael NÃO for sorteado na run) */
  vendingMachinePosition: { x: 0.25, y: 0.65 },
} as const;

// ----------------------------------------------------------------------------
// 1. AS 9 ZONAS DA ORION CORP
// ----------------------------------------------------------------------------
export const MAP_ZONES: Record<MapZoneId, MapZone> = {
  reception: {
    id: 'reception',
    name: 'Hall / Recepção',
    subtitle: 'Entrada Principal da Orion Corp',
    bounds: { x: 0.28, y: 0.56, w: 0.44, h: 0.34 },
    unlockedByDefault: true,
  },
  'open-space': {
    id: 'open-space',
    name: 'Open Space & Lounge',
    subtitle: 'Ilhas de Engenharia, Sofás e Impressora',
    bounds: { x: 0.05, y: 0.29, w: 0.90, h: 0.23 },
    unlockedByDefault: true,
    doorId: 'door-open-space',
  },
  'server-room': {
    id: 'server-room',
    name: 'Sala de Servidores',
    subtitle: 'Data Center & Cristais de Mana Corporativa',
    bounds: { x: 0.13, y: 0.75, w: 0.15, h: 0.14 },
    unlockedByDefault: false,
    doorId: 'door-server-room',
  },
  'left-office': {
    id: 'left-office',
    name: 'Escritório Esquerdo',
    subtitle: 'Sala de Revisão Técnica',
    bounds: { x: 0.04, y: 0.54, w: 0.19, h: 0.17 },
    unlockedByDefault: true,
  },
  'small-meeting': {
    id: 'small-meeting',
    name: 'Sala de Reunião Pequena',
    subtitle: 'Alinhamentos Confidenciais',
    bounds: { x: 0.74, y: 0.75, w: 0.21, h: 0.14 },
    unlockedByDefault: false,
    doorId: 'door-small-meeting',
  },
  'express-pantry': {
    id: 'express-pantry',
    name: 'Copa Express',
    subtitle: 'Café Rápido & Suprimentos',
    bounds: { x: 0.79, y: 0.54, w: 0.16, h: 0.17 },
    unlockedByDefault: true,
  },
  'main-canteen': {
    id: 'main-canteen',
    name: 'Cantina Principal',
    subtitle: 'Domínio da Dona Cida & Almoços Lendários',
    bounds: { x: 0.45, y: 0.05, w: 0.18, h: 0.19 },
    unlockedByDefault: false,
    doorId: 'door-main-canteen',
  },
  'executive-room': {
    id: 'executive-room',
    name: 'Sala Executiva',
    subtitle: 'Mesa do Conselho & Diretoria',
    bounds: { x: 0.67, y: 0.04, w: 0.28, h: 0.20 },
    unlockedByDefault: false,
    doorId: 'door-executive-room',
  },
  'boss-office': {
    id: 'boss-office',
    name: 'Sala do Final Boss',
    subtitle: 'Entrevista Técnica Definitiva — Janyel Lima',
    bounds: { x: 0.16, y: 0.05, w: 0.25, h: 0.19 },
    unlockedByDefault: true,
    doorId: 'door-boss-office',
  },
};

// ----------------------------------------------------------------------------
// 2. PORTAS & GATES DE PROGRESSÃO
// ----------------------------------------------------------------------------
export const MAP_DOORS: MapDoor[] = [
  {
    id: 'door-open-space',
    name: 'Acesso ao Open Space',
    position: { x: 0.28, y: 0.53 },
    triggerRect: { x: 0.25, y: 0.51, w: 0.06, h: 0.05 },
    blockerRect: { x: 0.255, y: 0.525, w: 0.05, h: 0.02 },
    targetZoneId: 'open-space',
    lockedByDefault: false,
    lockedMessage: 'Acesso liberado ao Open Space.',
  },
  {
    id: 'door-server-room',
    name: 'Porta da Sala de Servidores',
    position: { x: 0.29, y: 0.82 },
    triggerRect: { x: 0.27, y: 0.79, w: 0.05, h: 0.06 },
    blockerRect: { x: 0.282, y: 0.795, w: 0.018, h: 0.055 },
    targetZoneId: 'server-room',
    lockedByDefault: true,
    requiredQuestNpcId: 'kael',
    lockedMessage:
      'Trancada por biometria arcana. Apenas um especialista em suprimentos mágicos (Kael) possui o token de acesso.',
  },
  {
    id: 'door-small-meeting',
    name: 'Porta da Sala de Reunião Pequena',
    position: { x: 0.72, y: 0.83 },
    triggerRect: { x: 0.70, y: 0.80, w: 0.05, h: 0.06 },
    blockerRect: { x: 0.715, y: 0.805, w: 0.018, h: 0.055 },
    targetZoneId: 'small-meeting',
    lockedByDefault: true,
    requiredQuestNpcId: 'espectro',
    lockedMessage:
      'A maçaneta está gelada e trancada por dentro. Somente uma pista do passado da Orion Corp pode destravá-la.',
  },
  {
    id: 'door-main-canteen',
    name: 'Porta da Cantina Principal',
    position: { x: 0.61, y: 0.27 },
    triggerRect: { x: 0.585, y: 0.245, w: 0.055, h: 0.05 },
    blockerRect: { x: 0.59, y: 0.26, w: 0.045, h: 0.022 },
    targetZoneId: 'main-canteen',
    lockedByDefault: true,
    requiredQuestNpcId: 'cida',
    lockedMessage:
      'A Cantina Principal está fechada para preparo do café especial. Fale com quem manda na cozinha ou no time de cultura.',
  },
  {
    id: 'door-executive-room',
    name: 'Porta da Sala Executiva',
    position: { x: 0.74, y: 0.27 },
    triggerRect: { x: 0.715, y: 0.245, w: 0.06, h: 0.05 },
    blockerRect: { x: 0.72, y: 0.26, w: 0.05, h: 0.022 },
    targetZoneId: 'executive-room',
    lockedByDefault: true,
    requiredQuestNpcId: 'valdir',
    lockedMessage:
      'Sala Executiva restrita à liderança. Obtenha autorização de gestão (Sr. Valdir ou Helena) para entrar.',
  },
  {
    id: 'door-boss-office',
    name: 'Porta da Sala do Candidato (Final Boss)',
    position: { x: 0.33, y: 0.27 },
    triggerRect: { x: 0.305, y: 0.245, w: 0.06, h: 0.05 },
    blockerRect: { x: 0.31, y: 0.26, w: 0.05, h: 0.022 },
    targetZoneId: 'boss-office',
    lockedByDefault: false, // O jogador pode encarar o Boss com 0, 1, 2 ou 3 artefatos!
    lockedMessage: 'Janyel Lima aguarda você atrás da mesa para a entrevista técnica final.',
  },
];

// ----------------------------------------------------------------------------
// 3. RETÂNGULOS DE COLISÃO AABB (PAREDES, MÓVEIS E OBSTÁCULOS DO mapa.png)
// ----------------------------------------------------------------------------
export const MAP_COLLIDERS: NormalizedRect[] = [
  // Limites externos do edifício
  { x: 0.0, y: 0.0, w: 1.0, h: 0.045, label: 'Parede Norte Externa' },
  { x: 0.0, y: 0.90, w: 1.0, h: 0.10, label: 'Parede Sul / Portas de Vidro' },
  { x: 0.0, y: 0.0, w: 0.032, h: 1.0, label: 'Parede Oeste Externa' },
  { x: 0.96, y: 0.0, w: 0.04, h: 1.0, label: 'Parede Leste Externa' },

  // Recortes externos no canto superior esquerdo e inferior esquerdo
  { x: 0.0, y: 0.0, w: 0.155, h: 0.24, label: 'Área Externa Superior Esquerda' },
  { x: 0.0, y: 0.725, w: 0.125, h: 0.275, label: 'Área Externa Inferior Esquerda' },

  // --- HALL / RECEPÇÃO ---
  { x: 0.31, y: 0.515, w: 0.41, h: 0.045, label: 'Parede Divisória Recepção/Open Space' },
  { x: 0.385, y: 0.55, w: 0.255, h: 0.11, label: 'Balcão ORION CORP' },
  { x: 0.365, y: 0.76, w: 0.06, h: 0.095, label: 'Sofá Esquerdo Recepção' },
  { x: 0.60, y: 0.76, w: 0.06, h: 0.095, label: 'Sofá Direito Recepção' },
  { x: 0.46, y: 0.785, w: 0.10, h: 0.045, label: 'Mesa de Centro Recepção' },

  // --- PAREDES INTERNAS INFERIORES ---
  // Divisória Escritório Esquerdo / Open Space
  { x: 0.03, y: 0.515, w: 0.22, h: 0.025, label: 'Parede Norte Escritório Esquerdo' },
  // Parede Leste Escritório Esquerdo (com vão de porta em y: 0.61..0.67)
  { x: 0.235, y: 0.53, w: 0.02, h: 0.075, label: 'Parede Leste Escritório Esq (Topo)' },
  { x: 0.235, y: 0.675, w: 0.02, h: 0.065, label: 'Parede Leste Escritório Esq (Base)' },
  // Parede Sul Escritório Esquerdo / Norte Sala de Servidores
  { x: 0.03, y: 0.72, w: 0.265, h: 0.03, label: 'Divisória Escritório/Servidores' },
  // Parede Leste Sala de Servidores (com vão de porta em y: 0.795..0.85)
  { x: 0.285, y: 0.745, w: 0.018, h: 0.05, label: 'Parede Leste Servidores (Topo)' },
  { x: 0.285, y: 0.85, w: 0.018, h: 0.055, label: 'Parede Leste Servidores (Base)' },
  // Racks de servidor dentro da Sala de Servidores
  { x: 0.195, y: 0.77, w: 0.08, h: 0.05, label: 'Racks de Servidores' },
  // Mesa do Escritório Esquerdo
  { x: 0.10, y: 0.605, w: 0.095, h: 0.06, label: 'Mesa Escritório Esquerdo' },
  { x: 0.09, y: 0.545, w: 0.12, h: 0.04, label: 'Estante Escritório Esquerdo' },

  // Divisória Copa Express / Open Space & Sala de Reunião Pequena
  { x: 0.775, y: 0.515, w: 0.185, h: 0.03, label: 'Parede Norte Copa Express' },
  { x: 0.77, y: 0.54, w: 0.02, h: 0.065, label: 'Parede Oeste Copa Express (Topo)' },
  { x: 0.77, y: 0.675, w: 0.02, h: 0.065, label: 'Parede Oeste Copa Express (Base)' },
  { x: 0.86, y: 0.60, w: 0.09, h: 0.06, label: 'Bancada de Café Copa Express' },
  { x: 0.72, y: 0.72, w: 0.24, h: 0.03, label: 'Divisória Copa/Reunião Pequena' },
  { x: 0.715, y: 0.745, w: 0.018, h: 0.06, label: 'Parede Oeste Reunião Pequena (Topo)' },
  { x: 0.715, y: 0.86, w: 0.018, h: 0.045, label: 'Parede Oeste Reunião Pequena (Base)' },
  { x: 0.80, y: 0.815, w: 0.095, h: 0.065, label: 'Mesa Redonda Reunião Pequena' },

  // --- OPEN SPACE (4 ILHAS + LOUNGE + IMPRESSORA) ---
  // Sofás do Lounge à Esquerda
  { x: 0.045, y: 0.365, w: 0.048, h: 0.10, label: 'Sofá Lounge Oeste' },
  { x: 0.10, y: 0.335, w: 0.11, h: 0.042, label: 'Sofá Lounge Norte' },
  { x: 0.11, y: 0.39, w: 0.065, h: 0.062, label: 'Mesa de Centro Lounge' },
  { x: 0.10, y: 0.465, w: 0.09, h: 0.035, label: 'Sofá Lounge Sul' },
  // 4 Ilhas de Computadores
  { x: 0.285, y: 0.322, w: 0.15, h: 0.065, label: 'Ilha de Computadores Noroeste' },
  { x: 0.285, y: 0.41, w: 0.15, h: 0.065, label: 'Ilha de Computadores Sudoeste' },
  { x: 0.505, y: 0.322, w: 0.195, h: 0.065, label: 'Ilha de Computadores Nordeste' },
  { x: 0.505, y: 0.41, w: 0.195, h: 0.065, label: 'Ilha de Computadores Sudeste' },
  // Divisórias centrais entre ilhas
  { x: 0.462, y: 0.315, w: 0.028, h: 0.075, label: 'Divisória Central Norte' },
  { x: 0.462, y: 0.41, w: 0.028, h: 0.085, label: 'Divisória Central Sul' },
  // Estantes e Impressora à Direita
  { x: 0.775, y: 0.29, w: 0.18, h: 0.045, label: 'Estantes Direita Open Space' },
  { x: 0.775, y: 0.395, w: 0.06, h: 0.11, label: 'Balcão Lateral Direito' },
  { x: 0.905, y: 0.425, w: 0.05, h: 0.075, label: 'Impressora Multifuncional' },

  // --- PAREDES SUPERIORES (BOSS / CANTINA / EXECUTIVA) ---
  // Divisória Sul do bloco superior com vãos para as 3 portas:
  // Boss (x: 0.31..0.36), Cantina (x: 0.59..0.635), Executiva (x: 0.72..0.77)
  { x: 0.03, y: 0.252, w: 0.28, h: 0.032, label: 'Parede Sul Boss (Esquerda)' },
  { x: 0.36, y: 0.252, w: 0.23, h: 0.032, label: 'Parede Sul Boss/Cantina' },
  { x: 0.635, y: 0.252, w: 0.085, h: 0.032, label: 'Parede Sul Cantina/Executiva' },
  { x: 0.77, y: 0.252, w: 0.19, h: 0.032, label: 'Parede Sul Executiva (Direita)' },

  // Paredes Verticais separando Boss | Cantina | Executiva
  { x: 0.415, y: 0.04, w: 0.03, h: 0.22, label: 'Divisória Boss / Cantina' },
  { x: 0.635, y: 0.04, w: 0.03, h: 0.22, label: 'Divisória Cantina / Executiva' },

  // --- MÓVEIS DAS SALAS SUPERIORES ---
  // Sala do Final Boss (Mesa executiva + estante)
  { x: 0.21, y: 0.05, w: 0.17, h: 0.045, label: 'Estante Sala do Boss' },
  { x: 0.232, y: 0.125, w: 0.122, h: 0.055, label: 'Mesa do Final Boss' },
  // Cantina Principal (Bancada + mesa central)
  { x: 0.445, y: 0.05, w: 0.185, h: 0.065, label: 'Bancada e Geladeira Cantina' },
  { x: 0.505, y: 0.135, w: 0.082, h: 0.088, label: 'Mesa Central Cantina' },
  // Sala Executiva (Mesa de reunião longa)
  { x: 0.755, y: 0.10, w: 0.115, h: 0.125, label: 'Mesa do Conselho Executivo' },
];

// ----------------------------------------------------------------------------
// 4. OBJETOS INTERATIVOS DE QUEST, VENDING MACHINE E MESA DO BOSS
// ----------------------------------------------------------------------------
export const MAP_INTERACTABLES: MapInteractable[] = [
  {
    id: 'obj-vending-machine',
    name: 'Vending Machine Arcana',
    kind: 'vending-machine',
    zoneId: 'reception',
    position: { ...MAP_CONFIG.vendingMachinePosition },
    radius: 0.048,
    absentNpcId: 'kael', // Aparece somente quando Kael NÃO está sorteado na run
    promptLabel: 'Acessar Vending Machine Arcana',
    description:
      'Máquina automatizada de suprimentos mágicos da Orion Corp. Aceita Créditos Corporativos em troca de poções e elixires.',
  },
  {
    id: 'obj-boss-desk',
    name: 'Mesa de Entrevista — Janyel Lima',
    kind: 'boss-desk',
    zoneId: 'boss-office',
    position: { x: 0.29, y: 0.20 },
    radius: 0.06,
    promptLabel: 'Iniciar Entrevista Técnica Final',
    description:
      'Janyel aguarda com um bloco de notas rúnico e um café preto impecável. O desafio definitivo começa aqui.',
  },
  {
    id: 'obj-server-crystals',
    name: 'Rack de Cristais de Cache',
    kind: 'quest-item',
    zoneId: 'server-room',
    position: { x: 0.22, y: 0.84 },
    radius: 0.055,
    requiredNpcId: 'kael',
    promptLabel: 'Coletar Cristais de Mana da Rede',
    description:
      'Cristais roxos pulsando dentro do rack principal de servidores — exatamente o que Kael precisa para recalibrar seu catálogo.',
  },
  {
    id: 'obj-legacy-repo',
    name: 'Terminal do Repositório Legado',
    kind: 'quest-item',
    zoneId: 'open-space',
    position: { x: 0.36, y: 0.395 },
    radius: 0.05,
    requiredNpcId: 'henrique',
    promptLabel: 'Inspecionar Commit Histórico de Janyel',
    description:
      'Um monitor esquecido no Open Space exibindo um Pull Request de 1.800 linhas sem um único bug em produção.',
  },
  {
    id: 'obj-kpi-dossier',
    name: 'Dossiê de Métricas do Conselho',
    kind: 'quest-item',
    zoneId: 'executive-room',
    position: { x: 0.81, y: 0.23 },
    radius: 0.055,
    requiredNpcId: 'valdir',
    promptLabel: 'Auditar Relatório de ROI & Arquitetura',
    description:
      'Relatório executivo comprovando redução de 42% em latência e entregas Lean Six Sigma lideradas pelo candidato.',
  },
  {
    id: 'obj-khajiit-relic',
    name: 'Impressora Rúnica 3D',
    kind: 'quest-item',
    zoneId: 'open-space',
    position: { x: 0.88, y: 0.46 },
    radius: 0.055,
    requiredNpcId: 'khajiit',
    promptLabel: 'Recuperar Cartucho de Tinta Estelar',
    description:
      'Um componente raro contrabandeado para a impressora do fundo do Open Space. J’Zargo-Tech paga caro em artefatos por isso.',
  },
  {
    id: 'obj-sprint-board',
    name: 'Quadro de Sprint da Diretoria',
    kind: 'quest-item',
    zoneId: 'executive-room',
    position: { x: 0.72, y: 0.14 },
    radius: 0.055,
    requiredNpcId: 'helena',
    promptLabel: 'Analisar Velocidade das Sprints',
    description:
      'Gráficos de burndown impecáveis da equipe que Helena liderou ao lado de Janyel.',
  },
  {
    id: 'obj-bia-sketchbook',
    name: 'Caderno de Ideias do Lounge',
    kind: 'quest-item',
    zoneId: 'open-space',
    position: { x: 0.14, y: 0.45 },
    radius: 0.055,
    requiredNpcId: 'bia',
    promptLabel: 'Resgatar Protótipo Esquecido no Sofá',
    description:
      'Um tablet com wireframes criativos e anotações de café deixado por Bia no lounge.',
  },
  {
    id: 'obj-ghost-badge',
    name: 'Crachá Antigo da Orion Corp',
    kind: 'quest-item',
    zoneId: 'small-meeting',
    position: { x: 0.85, y: 0.79 },
    radius: 0.055,
    requiredNpcId: 'espectro',
    promptLabel: 'Examinar Relíquia Espectral na Mesa',
    description:
      'Um crachá de 2019 que irradia aura azulada. Contém a memória do último recrutador que subestimou o candidato.',
  },
  {
    id: 'obj-special-coffee',
    name: 'Garrafa Térmica de Café Sagrado',
    kind: 'quest-item',
    zoneId: 'main-canteen',
    position: { x: 0.54, y: 0.12 },
    radius: 0.055,
    requiredNpcId: 'cida',
    promptLabel: 'Pegar Blend Especial da Dona Cida',
    description:
      'Café moído na hora com aroma capaz de restaurar qualquer alma corporativa à beira do burnout.',
  },
];

// ----------------------------------------------------------------------------
// 5. UTILITÁRIOS DE ZONA E COLISÃO AABB
// ----------------------------------------------------------------------------
export function isPointInRect(x: number, y: number, rect: NormalizedRect): boolean {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function rectsOverlap(a: NormalizedRect, b: NormalizedRect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function resolveMapZone(x: number, y: number): MapZoneId {
  for (const zone of Object.values(MAP_ZONES)) {
    if (isPointInRect(x, y, zone.bounds)) {
      return zone.id;
    }
  }
  return 'reception';
}
