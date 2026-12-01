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
import { MYSTERY_SPOT_TEMPLATES } from './explorationEvents';

export const MAP_CONFIG = {
  imageSrc: GAME_ASSET_PATHS.map,
  /** Aspect ratio real da imagem mapa_e8a7aaf1.png (1057 / 1488) */
  aspectRatio: 0.71,
  /** Spawn inicial do jogador (logo acima das portas de vidro da entrada) */
  playerSpawn: { x: 0.50, y: 0.865 },
  /** Posição do Final Boss atrás da mesa executiva na Sala do Final Boss */
  bossPosition: { x: 0.29, y: 0.12 },
  /** Velocidade base de caminhada em unidades normalizadas por segundo */
  playerSpeed: 0.175,
  /** Hitbox compacta nos pés do personagem para corredores suaves entre mesas */
  playerHitbox: { halfW: 0.010, halfH: 0.008 },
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
    bounds: { x: 0.04, y: 0.28, w: 0.92, h: 0.24 },
    unlockedByDefault: true,
    doorId: 'door-open-space',
  },
  'server-room': {
    id: 'server-room',
    name: 'Sala de Servidores',
    subtitle: 'Data Center & Cristais de Mana Corporativa',
    bounds: { x: 0.125, y: 0.74, w: 0.165, h: 0.16 },
    unlockedByDefault: false,
    doorId: 'door-server-room',
  },
  'left-office': {
    id: 'left-office',
    name: 'Escritório Esquerdo',
    subtitle: 'Sala de Revisão Técnica',
    bounds: { x: 0.035, y: 0.535, w: 0.21, h: 0.185 },
    unlockedByDefault: true,
  },
  'small-meeting': {
    id: 'small-meeting',
    name: 'Sala de Reunião Pequena',
    subtitle: 'Alinhamentos Confidenciais',
    bounds: { x: 0.725, y: 0.74, w: 0.235, h: 0.16 },
    unlockedByDefault: false,
    doorId: 'door-small-meeting',
  },
  'express-pantry': {
    id: 'express-pantry',
    name: 'Copa Express',
    subtitle: 'Café Rápido & Suprimentos',
    bounds: { x: 0.78, y: 0.54, w: 0.18, h: 0.18 },
    unlockedByDefault: true,
  },
  'main-canteen': {
    id: 'main-canteen',
    name: 'Cantina Principal',
    subtitle: 'Domínio da Dona Cida & Almoços Lendários',
    bounds: { x: 0.44, y: 0.045, w: 0.195, h: 0.205 },
    unlockedByDefault: false,
    doorId: 'door-main-canteen',
  },
  'executive-room': {
    id: 'executive-room',
    name: 'Sala Executiva',
    subtitle: 'Mesa do Conselho & Diretoria',
    bounds: { x: 0.665, y: 0.045, w: 0.295, h: 0.205 },
    unlockedByDefault: false,
    doorId: 'door-executive-room',
  },
  'boss-office': {
    id: 'boss-office',
    name: 'Sala do Final Boss',
    subtitle: 'Entrevista Técnica Definitiva — Janyel Lima',
    bounds: { x: 0.11, y: 0.045, w: 0.305, h: 0.205 },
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
    position: { x: 0.28, y: 0.545 },
    triggerRect: { x: 0.255, y: 0.52, w: 0.05, h: 0.05 },
    blockerRect: { x: 0.256, y: 0.535, w: 0.048, h: 0.02 },
    targetZoneId: 'open-space',
    lockedByDefault: false,
    lockedMessage: 'Acesso liberado ao Open Space.',
  },
  {
    id: 'door-server-room',
    name: 'Porta da Sala de Servidores',
    position: { x: 0.293, y: 0.825 },
    triggerRect: { x: 0.272, y: 0.798, w: 0.048, h: 0.058 },
    blockerRect: { x: 0.284, y: 0.798, w: 0.018, h: 0.058 },
    targetZoneId: 'server-room',
    lockedByDefault: true,
    requiredQuestNpcId: 'kael',
    lockedMessage:
      'Trancada por biometria arcana. Apenas um especialista em suprimentos mágicos (Kael) possui o token de acesso.',
  },
  {
    id: 'door-small-meeting',
    name: 'Porta da Sala de Reunião Pequena',
    position: { x: 0.722, y: 0.833 },
    triggerRect: { x: 0.70, y: 0.805, w: 0.048, h: 0.058 },
    blockerRect: { x: 0.713, y: 0.805, w: 0.018, h: 0.058 },
    targetZoneId: 'small-meeting',
    lockedByDefault: true,
    requiredQuestNpcId: 'espectro',
    lockedMessage:
      'A maçaneta está gelada e trancada por dentro. Somente uma pista do passado da Orion Corp pode destravá-la.',
  },
  {
    id: 'door-main-canteen',
    name: 'Porta da Cantina Principal',
    position: { x: 0.614, y: 0.268 },
    triggerRect: { x: 0.59, y: 0.244, w: 0.05, h: 0.048 },
    blockerRect: { x: 0.594, y: 0.254, w: 0.041, h: 0.028 },
    targetZoneId: 'main-canteen',
    lockedByDefault: true,
    requiredQuestNpcId: 'cida',
    lockedMessage:
      'A Cantina Principal está fechada para preparo do café especial. Fale com quem manda na cozinha ou no time de cultura.',
  },
  {
    id: 'door-executive-room',
    name: 'Porta da Sala Executiva',
    position: { x: 0.746, y: 0.268 },
    triggerRect: { x: 0.72, y: 0.244, w: 0.054, h: 0.048 },
    blockerRect: { x: 0.723, y: 0.254, w: 0.048, h: 0.028 },
    targetZoneId: 'executive-room',
    lockedByDefault: true,
    requiredQuestNpcId: 'valdir',
    lockedMessage:
      'Sala Executiva restrita à liderança. Obtenha autorização de gestão (Norberto Rosa ou Nathys Silva) para entrar.',
  },
  {
    id: 'door-boss-office',
    name: 'Porta da Sala do Candidato (Final Boss)',
    position: { x: 0.335, y: 0.268 },
    triggerRect: { x: 0.31, y: 0.244, w: 0.052, h: 0.048 },
    blockerRect: { x: 0.312, y: 0.254, w: 0.046, h: 0.028 },
    targetZoneId: 'boss-office',
    lockedByDefault: false, // O jogador pode encarar o Boss com 0, 1, 2 ou 3 artefatos!
    lockedMessage: 'Janyel Lima aguarda você atrás da mesa para a entrevista técnica final.',
  },
];

// ----------------------------------------------------------------------------
// 3. RETÂNGULOS DE COLISÃO AABB ALINHADOS PIXEL A PIXEL COM mapa_e8a7aaf1.png
// ----------------------------------------------------------------------------
export const MAP_COLLIDERS: NormalizedRect[] = [
  // --- PERÍMETRO EXTERNO DO EDIFÍCIO ---
  { x: 0.0, y: 0.0, w: 1.0, h: 0.044, label: 'Parede Norte Externa' },
  { x: 0.0, y: 0.884, w: 1.0, h: 0.116, label: 'Parede Sul / Portas de Vidro' },
  { x: 0.0, y: 0.0, w: 0.036, h: 1.0, label: 'Parede Oeste Externa' },
  { x: 0.958, y: 0.0, w: 0.042, h: 1.0, label: 'Parede Leste Externa' },

  // --- RECORTES EXTERNOS EM ESCADA (CANTO SUPERIOR ESQUERDO E INFERIOR ESQUERDO) ---
  { x: 0.0, y: 0.0, w: 0.156, h: 0.098, label: 'Recorte Externo Superior Esq (Topo)' },
  { x: 0.0, y: 0.098, w: 0.128, h: 0.104, label: 'Recorte Externo Superior Esq (Meio)' },
  { x: 0.0, y: 0.202, w: 0.152, h: 0.052, label: 'Parede Escalonada Boss Esq' },
  { x: 0.0, y: 0.720, w: 0.128, h: 0.280, label: 'Área Externa Inferior Esquerda' },

  // --- HALL / RECEPÇÃO (PAREDE MADEIRA ORION CORP + BALCÃO + SOFÁS) ---
  // Parede inteira com letreiro ORION CORP e arandelas (vãos de porta livres em x: 0.256..0.305 e x: 0.722..0.770)
  { x: 0.306, y: 0.512, w: 0.415, h: 0.120, label: 'Parede Principal Recepção ORION CORP' },
  { x: 0.384, y: 0.628, w: 0.258, h: 0.034, label: 'Balcão ORION CORP' },
  { x: 0.366, y: 0.758, w: 0.058, h: 0.090, label: 'Sofá Esquerdo Recepção' },
  { x: 0.602, y: 0.758, w: 0.058, h: 0.090, label: 'Sofá Direito Recepção' },
  { x: 0.460, y: 0.786, w: 0.102, h: 0.044, label: 'Mesa de Centro Recepção' },

  // --- ESCRITÓRIO ESQUERDO (x: 0.036..0.244, y: 0.512..0.720) ---
  // Parede norte + arandela + estante superior + planta direita (impede pisar na parede/arandela)
  { x: 0.036, y: 0.512, w: 0.208, h: 0.076, label: 'Parede Norte, Arandela e Estante Escritório Esquerdo' },
  // Parede Leste com vão de porta em y: 0.606..0.672
  { x: 0.238, y: 0.535, w: 0.018, h: 0.071, label: 'Parede Leste Escritório Esq (Topo)' },
  { x: 0.238, y: 0.672, w: 0.018, h: 0.068, label: 'Parede Leste Escritório Esq (Base)' },
  // Móveis internos do Escritório Esquerdo (sem fresta entre armário e mesa!)
  { x: 0.036, y: 0.584, w: 0.062, h: 0.098, label: 'Armário Lateral Escritório Esquerdo' },
  { x: 0.096, y: 0.600, w: 0.104, h: 0.064, label: 'Mesa e Cadeira Escritório Esquerdo' },
  { x: 0.082, y: 0.692, w: 0.108, h: 0.026, label: 'Estante Inferior Escritório Esquerdo' },

  // --- SALA DE SERVIDORES (x: 0.128..0.285, y: 0.720..0.896) ---
  { x: 0.036, y: 0.720, w: 0.266, h: 0.032, label: 'Divisória Escritório/Servidores' },
  // Parede Leste com vão de porta em y: 0.798..0.856 (bloco da porta fica em 0.284..0.302)
  { x: 0.284, y: 0.746, w: 0.018, h: 0.052, label: 'Parede Leste Servidores (Topo)' },
  { x: 0.284, y: 0.856, w: 0.018, h: 0.046, label: 'Parede Leste Servidores (Base)' },
  // Racks de servidor dentro da Sala de Servidores
  { x: 0.132, y: 0.752, w: 0.146, h: 0.060, label: 'Racks de Servidores Norte' },
  { x: 0.132, y: 0.812, w: 0.054, h: 0.054, label: 'Terminal Rack Oeste' },

  // --- COPA EXPRESS (x: 0.772..0.958, y: 0.512..0.720) ---
  // Parede norte cinza + painel de madeira + planta + prateleira superior (piso real começa em y: 0.604)
  { x: 0.772, y: 0.512, w: 0.188, h: 0.092, label: 'Parede Norte, Painel e Nicho Copa Express' },
  // Parede Oeste com vão de porta em y: 0.605..0.672
  { x: 0.770, y: 0.556, w: 0.018, h: 0.049, label: 'Parede Oeste Copa Express (Topo)' },
  { x: 0.770, y: 0.672, w: 0.018, h: 0.068, label: 'Parede Oeste Copa Express (Base)' },
  // Geladeira e bancada da Copa Express
  { x: 0.860, y: 0.594, w: 0.098, h: 0.066, label: 'Geladeira e Bancada Copa Express' },

  // --- SALA DE REUNIÃO PEQUENA (x: 0.714..0.958, y: 0.720..0.884) ---
  { x: 0.714, y: 0.708, w: 0.246, h: 0.064, label: 'Divisória Copa/Reunião Pequena' },
  // Parede Oeste com vão de porta em y: 0.805..0.863
  { x: 0.713, y: 0.758, w: 0.018, h: 0.047, label: 'Parede Oeste Reunião Pequena (Topo)' },
  { x: 0.713, y: 0.863, w: 0.018, h: 0.039, label: 'Parede Oeste Reunião Pequena (Base)' },
  // Móveis da Sala de Reunião Pequena
  { x: 0.778, y: 0.768, w: 0.145, h: 0.032, label: 'Aparador Reunião Pequena' },
  { x: 0.802, y: 0.822, w: 0.094, h: 0.058, label: 'Mesa Redonda Reunião Pequena' },

  // --- OPEN SPACE: PAINEL DE TV/ESTANTE NORTE + LOUNGE + 4 ILHAS + IMPRESSORA ---
  // Estante de madeira, TV e planta à esquerda da porta do Boss (impede pisar na planta/parede)
  { x: 0.036, y: 0.282, w: 0.278, h: 0.036, label: 'Painel TV, Estante Norte e Planta Lounge' },
  // Sofás do Lounge à Esquerda
  { x: 0.045, y: 0.365, w: 0.046, h: 0.096, label: 'Sofá Lounge Oeste' },
  { x: 0.102, y: 0.338, w: 0.106, h: 0.038, label: 'Sofá Lounge Norte' },
  { x: 0.112, y: 0.394, w: 0.062, h: 0.058, label: 'Mesa de Centro Lounge' },
  { x: 0.102, y: 0.466, w: 0.088, h: 0.032, label: 'Sofá Lounge Sul' },
  // 4 Ilhas de Computadores (corredor horizontal y: 0.378..0.418 livre e corredores verticais livres!)
  { x: 0.286, y: 0.326, w: 0.145, h: 0.052, label: 'Ilha de Computadores Noroeste' },
  { x: 0.286, y: 0.418, w: 0.145, h: 0.052, label: 'Ilha de Computadores Sudoeste' },
  { x: 0.512, y: 0.326, w: 0.184, h: 0.052, label: 'Ilha de Computadores Nordeste' },
  { x: 0.512, y: 0.418, w: 0.184, h: 0.052, label: 'Ilha de Computadores Sudeste' },
  // Divisórias centrais com plantas (corredores verticais x: 0.431..0.464 e 0.486..0.512 livres!)
  { x: 0.464, y: 0.318, w: 0.022, h: 0.068, label: 'Divisória Central Norte' },
  { x: 0.464, y: 0.414, w: 0.022, h: 0.072, label: 'Divisória Central Sul' },
  // Estantes, Arquivos e Impressora à Direita (corredor x: 0.832..0.868 e acesso sul à impressora totalmente livres!)
  { x: 0.774, y: 0.286, w: 0.182, h: 0.044, label: 'Estantes Direita Open Space' },
  { x: 0.868, y: 0.336, w: 0.084, h: 0.044, label: 'Arquivos Direita Open Space' },
  { x: 0.776, y: 0.402, w: 0.056, h: 0.104, label: 'Balcão Lateral Direito' },
  { x: 0.908, y: 0.422, w: 0.048, h: 0.076, label: 'Impressora Multifuncional' },

  // --- PAREDES SUPERIORES (BOSS / CANTINA / EXECUTIVA) ---
  // Divisória Sul do bloco superior cobrindo todo o rodapé cinza (y: 0.246..0.290) com vãos exatos das 3 portas:
  // Boss (x: 0.312..0.358), Cantina (x: 0.594..0.635), Executiva (x: 0.723..0.771)
  { x: 0.036, y: 0.246, w: 0.276, h: 0.044, label: 'Parede Sul Boss (Esquerda)' },
  { x: 0.358, y: 0.246, w: 0.236, h: 0.044, label: 'Parede Sul Boss/Cantina' },
  { x: 0.635, y: 0.246, w: 0.088, h: 0.044, label: 'Parede Sul Cantina/Executiva' },
  { x: 0.771, y: 0.246, w: 0.189, h: 0.044, label: 'Parede Sul Executiva (Direita)' },

  // Paredes Verticais separando Boss | Cantina | Executiva
  { x: 0.415, y: 0.036, w: 0.028, h: 0.222, label: 'Divisória Boss / Cantina' },
  { x: 0.636, y: 0.036, w: 0.028, h: 0.222, label: 'Divisória Cantina / Executiva' },

  // --- MÓVEIS E PAREDES NORTE DAS SALAS SUPERIORES ---
  // Sala do Final Boss (Parede Norte + Estante + Mesa Executiva + Poltronas laterais)
  { x: 0.156, y: 0.044, w: 0.259, h: 0.040, label: 'Parede Norte e Arandelas Sala do Boss' },
  { x: 0.210, y: 0.048, w: 0.170, h: 0.044, label: 'Estante Sala do Boss' },
  { x: 0.232, y: 0.124, w: 0.122, h: 0.056, label: 'Mesa do Final Boss' },
  { x: 0.226, y: 0.204, w: 0.046, h: 0.026, label: 'Poltrona Esquerda Boss' },
  { x: 0.326, y: 0.204, w: 0.046, h: 0.026, label: 'Poltrona Direita Boss' },
  // Cantina Principal (Bancada + Bebedouro + Mesa Central)
  { x: 0.444, y: 0.046, w: 0.188, h: 0.068, label: 'Bancada e Geladeira Cantina' },
  { x: 0.445, y: 0.124, w: 0.028, h: 0.072, label: 'Bebedouro e Lixeira Cantina' },
  { x: 0.502, y: 0.136, w: 0.086, h: 0.086, label: 'Mesa Central Cantina' },
  // Sala Executiva (Parede Norte + Credenza TV + Mesa Longa)
  { x: 0.664, y: 0.044, w: 0.294, h: 0.034, label: 'Parede Norte e Arandelas Sala Executiva' },
  { x: 0.744, y: 0.044, w: 0.136, h: 0.038, label: 'Credenza TV Sala Executiva' },
  { x: 0.752, y: 0.100, w: 0.120, h: 0.124, label: 'Mesa do Conselho Executivo' },
];

// ----------------------------------------------------------------------------
// 4. OBJETOS INTERATIVOS: QUESTS (3 ETAPAS/NPC), VENDING MACHINE, BOSS & "???"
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
    position: { x: 0.295, y: 0.20 },
    radius: 0.065,
    promptLabel: 'Iniciar Entrevista Técnica Final',
    description:
      'Janyel aguarda com um bloco de notas rúnico e um café preto impecável. O desafio definitivo começa aqui.',
  },

  // --- KAEL (3 SUB-OBJETIVOS: Recepção -> Sala de Servidores -> Open Space Leste) ---
  {
    id: 'obj-kael-step1',
    name: 'Terminal de Manifesto do Balcão',
    kind: 'quest-item',
    zoneId: 'reception',
    position: { x: 0.64, y: 0.68 },
    radius: 0.052,
    requiredNpcId: 'kael',
    structureLabel: 'Balcão ORION CORP',
    promptLabel: 'Etapa 1/3: Rastrear Manifesto de Cristais',
    description: 'Terminal da recepção com o registro de entrada dos cristais de cache da Orion Corp.',
  },
  {
    id: 'obj-server-crystals',
    name: 'Rack de Cristais de Cache',
    kind: 'quest-item',
    zoneId: 'server-room',
    position: { x: 0.22, y: 0.84 },
    radius: 0.055,
    requiredNpcId: 'kael',
    structureLabel: 'Racks de Servidores',
    promptLabel: 'Etapa 2/3: Coletar Cristais de Mana da Rede',
    description:
      'Cristais roxos pulsando dentro do rack principal de servidores — exatamente o que Kael precisa para recalibrar seu catálogo.',
  },
  {
    id: 'obj-kael-step3',
    name: 'Estação de Calibragem Arcana',
    kind: 'quest-item',
    zoneId: 'open-space',
    position: { x: 0.745, y: 0.352 },
    radius: 0.052,
    requiredNpcId: 'kael',
    structureLabel: 'Ilha de Rede Leste',
    promptLabel: 'Etapa 3/3: Sintonizar Frequência dos Cristais',
    description: 'Ponto de rede do Open Space capaz de estabilizar a carga arcana dos cristais sem superaquecer.',
  },

  // --- EIRIK LEEMER (3 SUB-OBJETIVOS: Escritório Esq -> Ilha NW/SW -> Ilha NE/SE) ---
  {
    id: 'obj-henrique-step1',
    name: 'Estante de Arquitetura Legada',
    kind: 'quest-item',
    zoneId: 'left-office',
    position: { x: 0.216, y: 0.618 },
    radius: 0.05,
    requiredNpcId: 'henrique',
    structureLabel: 'Estante do Escritório Esquerdo',
    promptLabel: 'Etapa 1/3: Levantar Documentação do Monolito',
    description: 'Pastas técnicas arquivadas por Eirik Leemer detalhando a migração arquitetural do sistema antigo.',
  },
  {
    id: 'obj-legacy-repo',
    name: 'Terminal do Repositório Legado',
    kind: 'quest-item',
    zoneId: 'open-space',
    position: { x: 0.36, y: 0.395 },
    radius: 0.05,
    requiredNpcId: 'henrique',
    structureLabel: 'Ilha de Computadores Oeste',
    promptLabel: 'Etapa 2/3: Inspecionar Commit Histórico de Janyel',
    description:
      'Um monitor esquecido no Open Space exibindo um Pull Request de 1.800 linhas sem um único bug em produção.',
  },
  {
    id: 'obj-henrique-step3',
    name: 'Estação de Benchmark & Stress Test',
    kind: 'quest-item',
    zoneId: 'open-space',
    position: { x: 0.6, y: 0.395 },
    radius: 0.05,
    requiredNpcId: 'henrique',
    structureLabel: 'Ilha de Computadores Leste',
    promptLabel: 'Etapa 3/3: Validar Pipeline de Produção',
    description: 'Estação de testes de carga que comprova zero regressões após a refatoração de Janyel.',
  },

  // --- NORBERTO ROSA (3 SUB-OBJETIVOS: Balcão Recepção -> Mesa Executiva -> Credenza Executiva) ---
  {
    id: 'obj-valdir-step1',
    name: 'Livro de Auditoria da Recepção',
    kind: 'quest-item',
    zoneId: 'reception',
    position: { x: 0.42, y: 0.68 },
    radius: 0.052,
    requiredNpcId: 'valdir',
    structureLabel: 'Balcão ORION CORP',
    promptLabel: 'Etapa 1/3: Conferir Protocolo de Compliance',
    description: 'Registro de governança corporativa exigido por Norberto Rosa antes da auditoria executiva.',
  },
  {
    id: 'obj-kpi-dossier',
    name: 'Dossiê de Métricas do Conselho',
    kind: 'quest-item',
    zoneId: 'executive-room',
    position: { x: 0.896, y: 0.165 },
    radius: 0.055,
    requiredNpcId: 'valdir',
    structureLabel: 'Mesa do Conselho Executivo',
    promptLabel: 'Etapa 2/3: Auditar Relatório de ROI & Arquitetura',
    description:
      'Relatório executivo comprovando redução de 42% em latência e entregas Lean Six Sigma lideradas pelo candidato.',
  },
  {
    id: 'obj-valdir-step3',
    name: 'Painel de Metas da Diretoria',
    kind: 'quest-item',
    zoneId: 'executive-room',
    position: { x: 0.895, y: 0.088 },
    radius: 0.052,
    requiredNpcId: 'valdir',
    structureLabel: 'Credenza TV Executiva',
    promptLabel: 'Etapa 3/3: Aprovar Parecer Executivo de Vaga',
    description: 'Tela executiva com os KPIs trimestrais que selam o aval gerencial de Norberto Rosa.',
  },

  // --- M'AIQ, O VERDADEIRO / KHAJIIT (3 SUB-OBJETIVOS: Arquivos -> Impressora 3D -> Copa Express) ---
  {
    id: 'obj-khajiit-step1',
    name: 'Caixa de Fibra Óptica Esquecida',
    kind: 'quest-item',
    zoneId: 'open-space',
    position: { x: 0.848, y: 0.388 },
    radius: 0.05,
    requiredNpcId: 'khajiit',
    structureLabel: 'Arquivos do Open Space',
    promptLabel: 'Etapa 1/3: Coletar Cabos de Silício Raro',
    description: "Componentes contrabandeados que M'aiq escondeu junto aos arquivos do Open Space.",
  },
  {
    id: 'obj-khajiit-relic',
    name: 'Impressora Rúnica 3D',
    kind: 'quest-item',
    zoneId: 'open-space',
    position: { x: 0.88, y: 0.46 },
    radius: 0.055,
    requiredNpcId: 'khajiit',
    structureLabel: 'Impressora Multifuncional',
    promptLabel: 'Etapa 2/3: Recuperar Cartucho de Tinta Estelar',
    description:
      "Um componente raro contrabandeado para a impressora do fundo do Open Space. M'aiq, o Verdadeiro paga caro em artefatos por isso.",
  },
  {
    id: 'obj-khajiit-step3',
    name: 'Ponto de Refrigeração da Copa',
    kind: 'quest-item',
    zoneId: 'express-pantry',
    position: { x: 0.825, y: 0.678 },
    radius: 0.052,
    requiredNpcId: 'khajiit',
    structureLabel: 'Bancada da Copa Express',
    promptLabel: 'Etapa 3/3: Resfriar Núcleo do Cartucho',
    description: "Área de resfriamento improvisada na Copa Express para estabilizar a tinta estelar de M'aiq.",
  },

  // --- NATHYS SILVA (3 SUB-OBJETIVOS: Corredor Central -> Quadro de Sprint -> Mesa Executiva NW) ---
  {
    id: 'obj-helena-step1',
    name: 'Totem de Daily da Squad',
    kind: 'quest-item',
    zoneId: 'open-space',
    position: { x: 0.495, y: 0.395 },
    radius: 0.05,
    requiredNpcId: 'helena',
    structureLabel: 'Divisória Central do Open Space',
    promptLabel: 'Etapa 1/3: Alinhar Backlog da Squad',
    description: 'Quadro tático central onde a squad registra bloqueios e metas de entrega.',
  },
  {
    id: 'obj-sprint-board',
    name: 'Quadro de Sprint da Diretoria',
    kind: 'quest-item',
    zoneId: 'executive-room',
    position: { x: 0.72, y: 0.14 },
    radius: 0.055,
    requiredNpcId: 'helena',
    structureLabel: 'Sala Executiva (Parede Oeste)',
    promptLabel: 'Etapa 2/3: Analisar Velocidade das Sprints',
    description:
      'Gráficos de burndown impecáveis da equipe que Nathys Silva liderou ao lado de Janyel.',
  },
  {
    id: 'obj-helena-step3',
    name: 'Terminal de Retrospectiva Executiva',
    kind: 'quest-item',
    zoneId: 'executive-room',
    position: { x: 0.712, y: 0.088 },
    radius: 0.052,
    requiredNpcId: 'helena',
    structureLabel: 'Nicho Norte da Sala Executiva',
    promptLabel: 'Etapa 3/3: Consolidar Plano de Liderança',
    description: 'Resumo das entregas de alto impacto usadas por Nathys Silva para calibrar sua estratégia contra o Boss.',
  },

  // --- BEATRIZ SANTOS (3 SUB-OBJETIVOS: Lounge Sofá -> Lounge TV -> Cantina Principal) ---
  {
    id: 'obj-bia-sketchbook',
    name: 'Caderno de Ideias do Lounge',
    kind: 'quest-item',
    zoneId: 'open-space',
    position: { x: 0.198, y: 0.435 },
    radius: 0.055,
    requiredNpcId: 'bia',
    structureLabel: 'Sofá & Mesa de Centro do Lounge',
    promptLabel: 'Etapa 1/3: Resgatar Protótipo Esquecido no Sofá',
    description:
      'Um tablet com wireframes criativos e anotações de café deixado por Beatriz Santos no lounge.',
  },
  {
    id: 'obj-bia-step2',
    name: 'Display de Design System do Lounge',
    kind: 'quest-item',
    zoneId: 'open-space',
    position: { x: 0.25, y: 0.335 },
    radius: 0.05,
    requiredNpcId: 'bia',
    structureLabel: 'Painel de TV do Lounge',
    promptLabel: 'Etapa 2/3: Calibrar Paleta & Microinterações',
    description: 'Painel interativo onde Beatriz Santos testa contrastes, tipografia e fluidez de animações.',
  },
  {
    id: 'obj-bia-step3',
    name: 'Mesa de Inspiração da Cantina',
    kind: 'quest-item',
    zoneId: 'main-canteen',
    position: { x: 0.485, y: 0.195 },
    radius: 0.052,
    requiredNpcId: 'bia',
    structureLabel: 'Mesa da Cantina Principal',
    promptLabel: 'Etapa 3/3: Recuperar Guardanapo com Esboço Final',
    description: 'A famosa mesa da cantina onde Beatriz Santos e Janyel rabiscaram o layout definitivo do produto.',
  },

  // --- ESPECTRO (3 SUB-OBJETIVOS: Copa Express -> Mesa Reunião Pequena -> Aparador Reunião) ---
  {
    id: 'obj-espectro-step1',
    name: 'Eco Gelado na Copa Express',
    kind: 'quest-item',
    zoneId: 'express-pantry',
    position: { x: 0.832, y: 0.64 },
    radius: 0.052,
    requiredNpcId: 'espectro',
    structureLabel: 'Bancada da Copa Express',
    promptLabel: 'Etapa 1/3: Rastrear Sussurro do Legado',
    description: 'Uma névoa azulada próxima à bancada guarda o primeiro fragmento da entrevista de 2019.',
  },
  {
    id: 'obj-ghost-badge',
    name: 'Crachá Antigo da Orion Corp',
    kind: 'quest-item',
    zoneId: 'small-meeting',
    position: { x: 0.85, y: 0.812 },
    radius: 0.055,
    requiredNpcId: 'espectro',
    structureLabel: 'Mesa Redonda da Sala de Reunião',
    promptLabel: 'Etapa 2/3: Examinar Relíquia Espectral na Mesa',
    description:
      'Um crachá de 2019 que irradia aura azulada. Contém a memória do último recrutador que subestimou o candidato.',
  },
  {
    id: 'obj-espectro-step3',
    name: 'Arquivo Selado do Aparador',
    kind: 'quest-item',
    zoneId: 'small-meeting',
    position: { x: 0.762, y: 0.79 },
    radius: 0.052,
    requiredNpcId: 'espectro',
    structureLabel: 'Aparador da Sala de Reunião',
    promptLabel: 'Etapa 3/3: Transcrever Ata da Entrevista Perdida',
    description: 'Ata esquecida que revela as perguntas que desarmam a guarda arcana de Janyel.',
  },

  // --- DONA CIDA (3 SUB-OBJETIVOS: Copa Express -> Bancada Cantina -> Mesa Cantina) ---
  {
    id: 'obj-cida-step1',
    name: 'Pote de Grãos Especiais da Copa',
    kind: 'quest-item',
    zoneId: 'express-pantry',
    position: { x: 0.905, y: 0.678 },
    radius: 0.052,
    requiredNpcId: 'cida',
    structureLabel: 'Armário da Copa Express',
    promptLabel: 'Etapa 1/3: Separar Grãos Torrados na Hora',
    description: 'Reserva secreta de grãos selecionados que Dona Cida deixa guardada na Copa Express.',
  },
  {
    id: 'obj-special-coffee',
    name: 'Garrafa Térmica de Café Sagrado',
    kind: 'quest-item',
    zoneId: 'main-canteen',
    position: { x: 0.608, y: 0.135 },
    radius: 0.055,
    requiredNpcId: 'cida',
    structureLabel: 'Bancada da Cantina Principal',
    promptLabel: 'Etapa 2/3: Preparar o Blend Especial da Dona Cida',
    description:
      'Café moído na hora com aroma capaz de restaurar qualquer alma corporativa à beira do burnout.',
  },
  {
    id: 'obj-cida-step3',
    name: 'Bandeja de Pão de Queijo Quentinho',
    kind: 'quest-item',
    zoneId: 'main-canteen',
    position: { x: 0.545, y: 0.232 },
    radius: 0.052,
    requiredNpcId: 'cida',
    structureLabel: 'Mesa Central da Cantina',
    promptLabel: 'Etapa 3/3: Servir o Lanche Lendário da Equipe',
    description: 'O toque final que mantém o moral da Orion Corp inabalável antes da entrevista decisiva.',
  },

  // --- 14 PONTOS DE EVENTOS MISTERIOSOS ("???") ANCORADOS EM ESTRUTURAS DO MAPA ---
  ...MYSTERY_SPOT_TEMPLATES.map(
    (spot): MapInteractable => ({
      id: spot.id,
      name: '???',
      kind: 'mystery-event',
      zoneId: spot.zoneId,
      position: { ...spot.position },
      radius: spot.radius,
      structureLabel: spot.structureLabel,
      promptLabel: `Investigar ??? (${spot.structureLabel})`,
      description: '???',
    }),
  ),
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
