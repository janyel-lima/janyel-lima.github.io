// ============================================================================
// EVENTOS DE EXPLORAÇÃO MISTERIOSOS ("???"), DOCUMENTOS, BÊNÇÃOS, MALDIÇÕES
// E RECOMPENSAS DE STATUS — SORTEIO BALANCEADO E ALEATÓRIO POR RUN
// ============================================================================

import type {
  AffinityType,
  BlessingOrCurse,
  ExplorationEventCategory,
  InvestigationOption,
  MapZoneId,
  RunMysterySpotAssignment,
  StatBlock,
} from '../types';

// ----------------------------------------------------------------------------
// 1. TABELA EXPANDIDA DE DOCUMENTOS CORPORATIVOS & TÁTICOS (10 DOCS)
// ----------------------------------------------------------------------------
export interface ExplorationDocEntry {
  id: string;
  title: string;
  body: string;
  affinity: AffinityType;
  goldBonus: number;
  statBonus: Partial<StatBlock>;
  statBonusLabel: string;
}

export const EXPLORATION_DOCS: ExplorationDocEntry[] = [
  {
    id: 'doc-classes-orion',
    title: 'Manual de Arquétipos da Orion Corp',
    body: 'Recrutadores evoluem dinamicamente conforme suas afinidades (Melee, Magia e Distância). Combinar duas afinidades desbloqueia classes híbridas como Spellblade Corporativo (M+A), Vanguarda Ágil (M+D) e Arqueiro Rúnico (A+D).',
    affinity: 'melee',
    goldBonus: 25,
    statBonus: { atk: 2 },
    statBonusLabel: '+2 ATK permanente',
  },
  {
    id: 'doc-skills-synergy',
    title: 'Mural de Sinergias & Skills Únicas',
    body: 'Empunhadura Dupla (Norberto Rosa) libera uma 2ª arma na Mão 2; Duas Mãos (Eirik Leemer) dá +25% ATK com a Mão 2 vazia; Dual Cast (Kael) cria ecos mágicos; e Pausa pro Café (Dona Cida) limpa debuffs de Burnout.',
    affinity: 'magic',
    goldBonus: 25,
    statBonus: { mag: 2 },
    statBonusLabel: '+2 MAG permanente',
  },
  {
    id: 'doc-saving-throws',
    title: 'Tratado de Salvaguardas & D20',
    body: 'Todo teste de investigação ou sub-objetivo soma 1d20 + floor(Atributo / 6) contra a Classe de Dificuldade (CD). Equipar itens achados no escritório e acumular Bênçãos eleva suas chances reais antes de rolar o dado!',
    affinity: 'ranged',
    goldBonus: 30,
    statBonus: { spd: 2 },
    statBonusLabel: '+2 SPD permanente',
  },
  {
    id: 'doc-boss-tactics',
    title: 'Relatório Confidencial: Spellsword Fullstack',
    body: 'Janyel alterna entre cortes físicos, magias do Vazio e o Docker Shield (-35% dano). Ele observa seu estilo: defender demais atrai Hotfix Quebra-Guarda; abusar de magias provoca Sifão Arcano. Varie seus turnos!',
    affinity: 'magic',
    goldBonus: 30,
    statBonus: { def: 2, crit: 2 },
    statBonusLabel: '+2 DEF e +2% CRIT permanentes',
  },
  {
    id: 'doc-forge-tiers',
    title: 'Norma de Qualidade: Protótipo vs. MVP vs. Completo',
    body: 'Cada questline possui 3 sub-objetivos. Acertar 1/3 entrega um Protótipo (55% força, peso 0.5); 2/3 gera um MVP funcional (80% força + passiva + skills, peso 0.8); e 3/3 forja o Artefato Lendário Completo (100% força, peso 1.0)!',
    affinity: 'melee',
    goldBonus: 30,
    statBonus: { maxHp: 12 },
    statBonusLabel: '+12 HP Máx. permanente',
  },
  {
    id: 'doc-curses-blessings',
    title: 'Códice de Bênçãos & Maldições do Andar',
    body: 'Eventos misteriosos ("???") podem conceder Bênçãos poderosas em caso de sucesso — ou Maldições corporativas em caso de falha! Se carregar uma Maldição antes do Boss, procure o Amuleto de Hotfix na loja.',
    affinity: 'magic',
    goldBonus: 25,
    statBonus: { maxMp: 12 },
    statBonusLabel: '+12 MP Máx. permanente',
  },
  {
    id: 'doc-orion-history',
    title: 'Crônica do Deploy de 2019',
    body: 'Registros antigos provam que, quando o monolito colapsou numa sexta-feira às 18h, Janyel refatorou o pipeline inteiro em 4 horas com Vue 3, Spring Boot e Docker — e deixou o Espectro de boca aberta.',
    affinity: 'ranged',
    goldBonus: 30,
    statBonus: { crit: 3 },
    statBonusLabel: '+3% CRIT permanente',
  },
  {
    id: 'doc-limit-pressure',
    title: 'Estudo sobre Pressão da Entrevista',
    body: 'Acertar críticos, esquivar e assumir Postura Defensiva enchem sua barra de Pressão. Aos 100%, o Limit Break ignora o Docker Shield do Boss e causa dano massivo baseado no seu maior atributo.',
    affinity: 'melee',
    goldBonus: 25,
    statBonus: { atk: 2, spd: 1 },
    statBonusLabel: '+2 ATK e +1 SPD permanentes',
  },
  {
    id: 'doc-lean-six-sigma',
    title: 'Caderno Green Belt — Eficiência em Combate',
    body: 'Anotações de Lean Six Sigma aplicadas a entrevistas: reduzir desperdício de turnos (como usar buffs cedo ou limpar Burnout antes do dano contínuo) dobra a taxa de aprovação contra candidatos seniores.',
    affinity: 'ranged',
    goldBonus: 30,
    statBonus: { eva: 3 },
    statBonusLabel: '+3% EVA permanente',
  },
  {
    id: 'doc-dual-wield-handbook',
    title: 'Manual Tático de Mão Secundária',
    body: 'Mão 2 aceita focos arcanos, escudos ou uma 2ª arma caso possua Empunhadura Dupla. Já quem possui Duas Mãos (Eirik Leemer) ganha bônus explosivo deixando a Mão 2 livre com montantes ou espadas pesadas.',
    affinity: 'melee',
    goldBonus: 25,
    statBonus: { def: 3 },
    statBonusLabel: '+3 DEF permanente',
  },
];

export const EXPLORATION_DOC_MAP: Record<string, ExplorationDocEntry> = Object.fromEntries(
  EXPLORATION_DOCS.map((doc) => [doc.id, doc]),
);

// ----------------------------------------------------------------------------
// 2. BÊNÇÃOS (SUCESSO EM EVENTO MISTERIOSO) — 10 BÊNÇÃOS COM STATUS & PASSIVAS
// ----------------------------------------------------------------------------
export const BLESSINGS: BlessingOrCurse[] = [
  {
    id: 'bless-cafe-divino',
    name: 'Bênção do Espresso Sagrado',
    kind: 'blessing',
    description: '+25 HP Máx., +4 SPD e recupera +10 HP ao final de cada turno em combate.',
    flavorText: 'Um aroma quente e inexplicável desperta seus reflexos corporativos.',
    statModifiers: { maxHp: 25, spd: 4 },
    passiveId: 'bless-coffee-regen',
  },
  {
    id: 'bless-fluxo-arcano',
    name: 'Bênção do Fluxo de Cache',
    kind: 'blessing',
    description: '+6 MAG, +25 MP Máx. e recupera +6 MP automaticamente a cada turno.',
    flavorText: 'Runas de baixa latência orbitam seus pulsos com brilho ciano.',
    statModifiers: { mag: 6, maxMp: 25 },
    passiveId: 'bless-arcane-flow',
  },
  {
    id: 'bless-visao-critica',
    name: 'Bênção do Olhar de Tech Recruiter',
    kind: 'blessing',
    description: '+5 ATK, +8% CRIT e +15% de dano bônus em todos os acertos críticos.',
    flavorText: 'Você passa a enxergar brechas na argumentação adversária em câmera lenta.',
    statModifiers: { atk: 5, crit: 8 },
    passiveId: 'bless-crit-surge',
  },
  {
    id: 'bless-barreira-deploy',
    name: 'Bênção do Pipeline Blindado',
    kind: 'blessing',
    description: '+6 DEF, +20 HP Máx. e reduz em 25% o primeiro golpe recebido do Boss.',
    flavorText: 'Um firewall translúcido se ancora ao seu crachá da Orion Corp.',
    statModifiers: { def: 6, maxHp: 20 },
    passiveId: 'bless-first-strike-shield',
  },
  {
    id: 'bless-pressao-executiva',
    name: 'Bênção da Autoridade de Banca',
    kind: 'blessing',
    description: '+4 ATK, +4 MAG e +6% de Pressão da Entrevista extra em toda ação ofensiva.',
    flavorText: 'Sua postura impõe respeito imediato antes mesmo da primeira pergunta.',
    statModifiers: { atk: 4, mag: 4 },
    passiveId: 'bless-limit-catalyst',
  },
  {
    id: 'bless-mente-inabalavel',
    name: 'Bênção do Foco Zen',
    kind: 'blessing',
    description: '+5 DEF, +6% EVA e resistência natural (50% menos dano) contra Burnout.',
    flavorText: 'Silêncio absoluto em meio ao caos das notificações do Slack.',
    statModifiers: { def: 5, eva: 6 },
    passiveId: 'bless-iron-focus',
  },
  {
    id: 'bless-maestria-hibrida',
    name: 'Bênção do Fullstack Intuitivo',
    kind: 'blessing',
    description: '+6 ATK, +6 MAG e +3 SPD permanentes para toda a run.',
    flavorText: 'Front-end, back-end e recrutamento convergem numa sintonia rara.',
    statModifiers: { atk: 6, mag: 6, spd: 3 },
  },
  {
    id: 'bless-passo-fantasma',
    name: 'Bênção dos Passos sem Reunião',
    kind: 'blessing',
    description: '+7 SPD e +9% EVA permanentes — quase impossível de encurralar.',
    flavorText: 'Você aprendeu a desviar de calls desnecessárias com graça sobrenatural.',
    statModifiers: { spd: 7, eva: 9 },
  },
  {
    id: 'bless-vitalidade-sprint',
    name: 'Bênção da Sprint Sustentável',
    kind: 'blessing',
    description: '+45 HP Máx. e +20 MP Máx. permanentes para suportar batalhas longas.',
    flavorText: 'Energia estável sem depender de hora extra na sexta-feira.',
    statModifiers: { maxHp: 45, maxMp: 20 },
  },
  {
    id: 'bless-golpe-preciso',
    name: 'Bênção da Pergunta Cirúrgica',
    kind: 'blessing',
    description: '+8 ATK e +6% CRIT permanentes — golpes básicos ficam temíveis.',
    flavorText: 'Cada questão técnica acerta exatamente onde o oponente não esperava.',
    statModifiers: { atk: 8, crit: 6 },
  },
];

// ----------------------------------------------------------------------------
// 3. MALDIÇÕES (FALHA EM EVENTO MISTERIOSO) — 8 MALDIÇÕES PURIFICÁVEIS NA LOJA
// ----------------------------------------------------------------------------
export const CURSES: BlessingOrCurse[] = [
  {
    id: 'curse-reuniao-infinita',
    name: 'Maldição da Daily Sem Fim',
    kind: 'curse',
    description: '-4 SPD, -5% EVA e reduz em 4% o ganho de Pressão da Entrevista por ataque.',
    flavorText: 'Um eco distante murmura "só mais 5 minutinhos de alinhamento..." na sua mente.',
    statModifiers: { spd: -4, eva: -5 },
    passiveId: 'curse-endless-meeting',
  },
  {
    id: 'curse-vazamento-mp',
    name: 'Maldição do Memory Leak',
    kind: 'curse',
    description: '-18 MP Máx., -4 MAG e drena 4 MP extras ao final de cada turno em combate.',
    flavorText: 'Um processo zumbi consome silenciosamente sua reserva arcana.',
    statModifiers: { maxMp: -18, mag: -4 },
    passiveId: 'curse-mp-leak',
  },
  {
    id: 'curse-deploy-fragil',
    name: 'Maldição do Hotfix Sem Teste',
    kind: 'curse',
    description: '-5 DEF, -20 HP Máx. e aumenta em +10% o dano sofrido em golpes do Boss.',
    flavorText: 'Sua armadura corporativa apresenta rachaduras instáveis em produção.',
    statModifiers: { def: -5, maxHp: -20 },
    passiveId: 'curse-fragile-deploy',
  },
  {
    id: 'curse-nevoa-impostor',
    name: 'Maldição da Névoa da Dúvida',
    kind: 'curse',
    description: '-5 ATK, -6% CRIT e reduz em 10% o dano das suas habilidades ativas.',
    flavorText: 'Uma voz cética questiona se você leu mesmo todos os requisitos da vaga.',
    statModifiers: { atk: -5, crit: -6 },
    passiveId: 'curse-impostor-fog',
  },
  {
    id: 'curse-eco-burnout',
    name: 'Maldição do Ticket Fantasma',
    kind: 'curse',
    description: '-15 HP Máx., -3 DEF e causa 8 de dano residual no final de cada turno em combate.',
    flavorText: 'Notificações vermelhas fantasmagóricas piscam no canto da sua visão.',
    statModifiers: { maxHp: -15, def: -3 },
    passiveId: 'curse-burnout-echo',
  },
  {
    id: 'curse-cafe-frio',
    name: 'Maldição do Café Requentado',
    kind: 'curse',
    description: '-4 ATK, -4 MAG e -3 SPD até ser purificada com um Amuleto de Hotfix.',
    flavorText: 'Um amargor letárgico desacelera seus reflexos pelo escritório.',
    statModifiers: { atk: -4, mag: -4, spd: -3 },
  },
  {
    id: 'curse-planilha-corrompida',
    name: 'Maldição da Planilha #REF!',
    kind: 'curse',
    description: '-6 MAG e -6% CRIT — seus cálculos táticos saem fora de escala.',
    flavorText: 'Fórmulas quebradas embaralham suas anotações de entrevista.',
    statModifiers: { mag: -6, crit: -6 },
  },
  {
    id: 'curse-estatica-rack',
    name: 'Maldição da Estática de Servidor',
    kind: 'curse',
    description: '-25 HP Máx. e -5% EVA devido à descarga arcana mal isolada.',
    flavorText: 'Fagulhas roxas crepitam no seu crachá toda vez que você se move.',
    statModifiers: { maxHp: -25, eva: -5 },
  },
];

export const BLESSING_MAP: Record<string, BlessingOrCurse> = Object.fromEntries(
  BLESSINGS.map((b) => [b.id, b]),
);

export const CURSE_MAP: Record<string, BlessingOrCurse> = Object.fromEntries(
  CURSES.map((c) => [c.id, c]),
);

// ----------------------------------------------------------------------------
// 4. EVENTOS DE RECOMPENSA DIRETA DE STATUS (6 VARIAÇÕES)
// ----------------------------------------------------------------------------
export interface StatBoostTemplate {
  id: string;
  label: string;
  description: string;
  bonuses: Partial<StatBlock>;
  goldBonus: number;
}

export const STAT_BOOST_EVENTS: StatBoostTemplate[] = [
  {
    id: 'stat-atk-surge',
    label: 'Treino de Negociação Firme (+5 ATK, +30 G)',
    description: 'Você encontrou anotações de negociação salarial que fortalecem permanentemente seu impacto físico.',
    bonuses: { atk: 5 },
    goldBonus: 30,
  },
  {
    id: 'stat-mag-surge',
    label: 'Fragmento de Arquitetura Pura (+5 MAG, +15 MP Máx.)',
    description: 'Um diagrama brilhante expande sua compreensão arcana de sistemas distribuídos.',
    bonuses: { mag: 5, maxMp: 15 },
    goldBonus: 25,
  },
  {
    id: 'stat-spd-surge',
    label: 'Atalho de Produtividade (+5 SPD, +5% EVA)',
    description: 'Você descobriu macros secretos da Orion Corp que aceleram drasticamente suas reações.',
    bonuses: { spd: 5, eva: 5 },
    goldBonus: 25,
  },
  {
    id: 'stat-hp-surge',
    label: 'Kit Ergonômico Premium (+35 HP Máx., +4 DEF)',
    description: 'Um ajuste de postura e equipamento reserva elevam sua resistência para a entrevista final.',
    bonuses: { maxHp: 35, def: 4 },
    goldBonus: 20,
  },
  {
    id: 'stat-crit-surge',
    label: 'Lente de Detecção de Gaps (+8% CRIT, +3 ATK)',
    description: 'Um filtro analítico refinado aguça sua precisão para acertar golpes críticos.',
    bonuses: { crit: 8, atk: 3 },
    goldBonus: 25,
  },
  {
    id: 'stat-hybrid-surge',
    label: 'Bônus de Performance Multidisciplinar (+3 ATK, +3 MAG, +3 DEF, +40 G)',
    description: 'Um envelope lacrado da diretoria contém créditos e técnicas híbridas de avaliação.',
    bonuses: { atk: 3, mag: 3, def: 3 },
    goldBonus: 40,
  },
];

// ----------------------------------------------------------------------------
// 5. OS 14 PONTOS MISTERIOSOS ("???") ANCORADOS EM ESTRUTURAS REAIS DO MAPA
// Sempre apresentam 3 opções de investigação (ATK, MAG, SPD) para o teste D20!
// ----------------------------------------------------------------------------
export interface MysterySpotTemplate {
  id: string;
  zoneId: MapZoneId;
  position: { x: number; y: number };
  radius: number;
  structureLabel: string;
  introText: string;
  options: [InvestigationOption, InvestigationOption, InvestigationOption];
  failFlavor: string;
  inOpenZone: boolean;
}

export const MYSTERY_SPOT_TEMPLATES: MysterySpotTemplate[] = [
  {
    id: 'spot-mystery-reception-sofa-w',
    zoneId: 'reception',
    position: { x: 0.34, y: 0.785 },
    radius: 0.048,
    structureLabel: 'Sofá Esquerdo da Recepção',
    introText:
      'Algo brilha entre as almofadas do Sofá Esquerdo da Recepção, protegido por uma trava silenciosa. Como você investiga "???"?',
    options: [
      { id: 'atk', statKey: 'atk', label: 'Ergue a estrutura do sofá na força bruta (Teste ATK)', dc: 12 },
      { id: 'mag', statKey: 'mag', label: 'Sonda a assinatura arcana sob o estofado (Teste MAG)', dc: 12 },
      { id: 'spd', statKey: 'spd', label: 'Desliza a mão com destreza antes que a trava feche (Teste SPD)', dc: 12 },
    ],
    failFlavor: 'A trava corporativa estalou e recolheu o compartimento antes que você conseguisse extrair algo útil.',
    inOpenZone: true,
  },
  {
    id: 'spot-mystery-reception-counter',
    zoneId: 'reception',
    position: { x: 0.51, y: 0.68 },
    radius: 0.048,
    structureLabel: 'Balcão ORION CORP',
    introText:
      'Há um compartimento oculto sob o Balcão ORION CORP vibrando com energia sutil. Escolha sua abordagem de investigação:',
    options: [
      { id: 'atk', statKey: 'atk', label: 'Força a gaveta magnética do balcão (Teste ATK)', dc: 12 },
      { id: 'mag', statKey: 'mag', label: 'Decifra o selo rúnico do painel da recepção (Teste MAG)', dc: 12 },
      { id: 'spd', statKey: 'spd', label: 'Aciona o mecanismo oculto num movimento rápido (Teste SPD)', dc: 12 },
    ],
    failFlavor: 'O painel da recepção travou em modo de auditoria e bloqueou o acesso ao compartimento.',
    inOpenZone: true,
  },
  {
    id: 'spot-mystery-reception-sofa-e',
    zoneId: 'reception',
    position: { x: 0.68, y: 0.79 },
    radius: 0.048,
    structureLabel: 'Sofá Direito da Recepção',
    introText:
      'Encostada no Sofá Direito da Recepção há uma pasta lacrada emitindo uma aura indecifrável ("???"). Como proceder?',
    options: [
      { id: 'atk', statKey: 'atk', label: 'Rompe o lacre reforçado com firmeza (Teste ATK)', dc: 12 },
      { id: 'mag', statKey: 'mag', label: 'Neutraliza a runa de proteção do fecho (Teste MAG)', dc: 12 },
      { id: 'spd', statKey: 'spd', label: 'Destrava o fecho lateral com precisão ágil (Teste SPD)', dc: 12 },
    ],
    failFlavor: 'O lacre rompeu de forma errada e o conteúdo se desfez em faíscas de estática.',
    inOpenZone: true,
  },
  {
    id: 'spot-mystery-left-office-shelf',
    zoneId: 'left-office',
    position: { x: 0.21, y: 0.68 },
    radius: 0.048,
    structureLabel: 'Estante do Escritório Esquerdo',
    introText:
      'No fundo da Estante do Escritório Esquerdo há uma caixa enigmática marcada apenas com "???". Como você a examina?',
    options: [
      { id: 'atk', statKey: 'atk', label: 'Puxa a prateleira travada usando força física (Teste ATK)', dc: 13 },
      { id: 'mag', statKey: 'mag', label: 'Rastreia o selo encantado no fundo da estante (Teste MAG)', dc: 13 },
      { id: 'spd', statKey: 'spd', label: 'Retira o objeto antes que a pilha de pastas desabe (Teste SPD)', dc: 13 },
    ],
    failFlavor: 'Uma pilha de relatórios antigos desabou sobre a prateleira, impedindo você de recuperar o que estava ali.',
    inOpenZone: true,
  },
  {
    id: 'spot-mystery-lounge-tv',
    zoneId: 'open-space',
    position: { x: 0.16, y: 0.328 },
    radius: 0.048,
    structureLabel: 'Painel de TV & Estante do Lounge',
    introText:
      'Atrás do Painel de TV e Estante do Lounge existe um nicho secreto emitindo pulsos luminosos ("???"). Como agir?',
    options: [
      { id: 'atk', statKey: 'atk', label: 'Desloca o suporte metálico da TV com firmeza (Teste ATK)', dc: 13 },
      { id: 'mag', statKey: 'mag', label: 'Sincroniza sua energia com a interface do painel (Teste MAG)', dc: 13 },
      { id: 'spd', statKey: 'spd', label: 'Captura o objeto pelo vão lateral com agilidade (Teste SPD)', dc: 13 },
    ],
    failFlavor: 'O monitor reiniciou com tela azul e fechou o compartimento oculto imediatamente.',
    inOpenZone: true,
  },
  {
    id: 'spot-mystery-lounge-sofa-s',
    zoneId: 'open-space',
    position: { x: 0.215, y: 0.478 },
    radius: 0.048,
    structureLabel: 'Sofá Sul do Lounge',
    introText:
      'Ao pé do Sofá Sul do Lounge repousa um estojo anônimo envolto em fita violeta ("???"). Escolha seu método:',
    options: [
      { id: 'atk', statKey: 'atk', label: 'Estoura o fecho oxidado num único movimento (Teste ATK)', dc: 12 },
      { id: 'mag', statKey: 'mag', label: 'Dissolve a fita arcana com controle mental (Teste MAG)', dc: 12 },
      { id: 'spd', statKey: 'spd', label: 'Desamarra o nó complexo em velocidade recorde (Teste SPD)', dc: 12 },
    ],
    failFlavor: 'A fita violeta se contraiu e selou o estojo definitivamente.',
    inOpenZone: true,
  },
  {
    id: 'spot-mystery-desk-nw',
    zoneId: 'open-space',
    position: { x: 0.358, y: 0.306 },
    radius: 0.048,
    structureLabel: 'Ilha de Computadores Noroeste',
    introText:
      'Embutido na lateral da Ilha de Computadores Noroeste há um módulo desconhecido ("???") zumbindo baixo. Como investigar?',
    options: [
      { id: 'atk', statKey: 'atk', label: 'Destaca o painel lateral da estação com vigor (Teste ATK)', dc: 13 },
      { id: 'mag', statKey: 'mag', label: 'Executa um diagnóstico arcano na porta serial (Teste MAG)', dc: 13 },
      { id: 'spd', statKey: 'spd', label: 'Intercepta o pacote de dados antes do timeout (Teste SPD)', dc: 13 },
    ],
    failFlavor: 'O módulo entrou em suspensão de segurança antes que você terminasse a inspeção.',
    inOpenZone: true,
  },
  {
    id: 'spot-mystery-desk-sw',
    zoneId: 'open-space',
    position: { x: 0.358, y: 0.486 },
    radius: 0.048,
    structureLabel: 'Ilha de Computadores Sudoeste',
    introText:
      'Sob o tampo da Ilha de Computadores Sudoeste há um gaveteiro enigmático ("???") trancado por código dinâmico.',
    options: [
      { id: 'atk', statKey: 'atk', label: 'Força a trava mecânica do gaveteiro (Teste ATK)', dc: 13 },
      { id: 'mag', statKey: 'mag', label: 'Deduz o padrão lógico do código rúnico (Teste MAG)', dc: 13 },
      { id: 'spd', statKey: 'spd', label: 'Digita a sequência antes do bloqueio automático (Teste SPD)', dc: 13 },
    ],
    failFlavor: 'O teclado numérico apitou em vermelho e travou o gaveteiro por tempo indeterminado.',
    inOpenZone: true,
  },
  {
    id: 'spot-mystery-desk-ne',
    zoneId: 'open-space',
    position: { x: 0.6, y: 0.306 },
    radius: 0.048,
    structureLabel: 'Ilha de Computadores Nordeste',
    introText:
      'Preso à calha da Ilha de Computadores Nordeste há um artefato anônimo ("???") envolto em névoa ciano.',
    options: [
      { id: 'atk', statKey: 'atk', label: 'Arranca a presilha metálica com precisão bruta (Teste ATK)', dc: 13 },
      { id: 'mag', statKey: 'mag', label: 'Estabiliza a névoa ciano com foco arcano (Teste MAG)', dc: 13 },
      { id: 'spd', statKey: 'spd', label: 'Saca o objeto num reflexo cirúrgico (Teste SPD)', dc: 13 },
    ],
    failFlavor: 'A névoa ciano se dissipou bruscamente, deixando apenas o rastro vazio na mesa.',
    inOpenZone: true,
  },
  {
    id: 'spot-mystery-desk-se',
    zoneId: 'open-space',
    position: { x: 0.6, y: 0.486 },
    radius: 0.048,
    structureLabel: 'Ilha de Computadores Sudeste',
    introText:
      'Junto ao gabinete da Ilha de Computadores Sudeste você nota uma presença incomum marcada por "???".',
    options: [
      { id: 'atk', statKey: 'atk', label: 'Abre a tampa lateral do gabinete à força (Teste ATK)', dc: 13 },
      { id: 'mag', statKey: 'mag', label: 'Interpreta os LEDs pulsantes em código arcano (Teste MAG)', dc: 13 },
      { id: 'spd', statKey: 'spd', label: 'Captura o registro antes do reboot automático (Teste SPD)', dc: 13 },
    ],
    failFlavor: 'O gabinete reiniciou e apagou o cache temporário onde o segredo estava guardado.',
    inOpenZone: true,
  },
  {
    id: 'spot-mystery-files-east',
    zoneId: 'open-space',
    position: { x: 0.848, y: 0.352 },
    radius: 0.048,
    structureLabel: 'Estante de Arquivos Leste',
    introText:
      'Entre os fichários da Estante de Arquivos Leste existe um dossiê sem título ("???") irradiando calor e magia.',
    options: [
      { id: 'atk', statKey: 'atk', label: 'Destranca a gaveta de aço na marra (Teste ATK)', dc: 13 },
      { id: 'mag', statKey: 'mag', label: 'Desfaz a criptografia arcana da etiqueta (Teste MAG)', dc: 13 },
      { id: 'spd', statKey: 'spd', label: 'Folheia e extrai o núcleo antes do alarme disparar (Teste SPD)', dc: 13 },
    ],
    failFlavor: 'A gaveta de aço deslizou de volta e trancou-se com um clique seco.',
    inOpenZone: true,
  },
  {
    id: 'spot-mystery-copa-fridge',
    zoneId: 'express-pantry',
    position: { x: 0.838, y: 0.625 },
    radius: 0.048,
    structureLabel: 'Geladeira & Bancada da Copa Express',
    introText:
      'Na lateral da Geladeira e Bancada da Copa Express há um pacote misterioso ("???") vibrando sob a cafeteira.',
    options: [
      { id: 'atk', statKey: 'atk', label: 'Desgruda o lacre congelado usando força (Teste ATK)', dc: 12 },
      { id: 'mag', statKey: 'mag', label: 'Aquece o selo com pulso arcano controlado (Teste MAG)', dc: 12 },
      { id: 'spd', statKey: 'spd', label: 'Desliza o pacote para fora sem derrubar nada (Teste SPD)', dc: 12 },
    ],
    failFlavor: 'O pacote escorregou para trás da geladeira industrial — impossível alcançar agora.',
    inOpenZone: true,
  },
  {
    id: 'spot-mystery-executive-credenza',
    zoneId: 'executive-room',
    position: { x: 0.905, y: 0.145 },
    radius: 0.052,
    structureLabel: 'Credenza da Sala Executiva',
    introText:
      'Dentro da Credenza da Sala Executiva repousa um relicário sem identificação ("???") reservado à diretoria.',
    options: [
      { id: 'atk', statKey: 'atk', label: 'Força a fechadura executiva com determinação (Teste ATK)', dc: 14 },
      { id: 'mag', statKey: 'mag', label: 'Desativa a runa biométrica da diretoria (Teste MAG)', dc: 14 },
      { id: 'spd', statKey: 'spd', label: 'Manipula os pinos internos com precisão cirúrgica (Teste SPD)', dc: 14 },
    ],
    failFlavor: 'A fechadura executiva ativou o bloqueio silencioso da diretoria.',
    inOpenZone: false,
  },
  {
    id: 'spot-mystery-canteen-counter',
    zoneId: 'main-canteen',
    position: { x: 0.602, y: 0.135 },
    radius: 0.052,
    structureLabel: 'Bancada da Cantina Principal',
    introText:
      'Sob o balcão da Bancada da Cantina Principal existe um frasco selado e envolto em pano ("???"). Como investigá-lo?',
    options: [
      { id: 'atk', statKey: 'atk', label: 'Abre a tampa hermética na força das mãos (Teste ATK)', dc: 13 },
      { id: 'mag', statKey: 'mag', label: 'Analisa a essência mística antes de abrir (Teste MAG)', dc: 13 },
      { id: 'spd', statKey: 'spd', label: 'Destampa rapidamente antes que a essência evapore (Teste SPD)', dc: 13 },
    ],
    failFlavor: 'A tampa emperrou de vez e o conteúdo perdeu a energia antes que você pudesse usá-lo.',
    inOpenZone: false,
  },
];

export const MYSTERY_SPOT_MAP: Record<string, MysterySpotTemplate> = Object.fromEntries(
  MYSTERY_SPOT_TEMPLATES.map((s) => [s.id, s]),
);

// ----------------------------------------------------------------------------
// 6. SORTEIO BALANCEADO & ALEATÓRIO POR RUN
// Garante em TODA run um mix equilibrado entre Docs, Loots, Bênçãos/Maldições e Status!
// ----------------------------------------------------------------------------
function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Seleciona 10 pontos misteriosos ("???") por run (8 em zonas abertas + até 2 em salas destraváveis)
 * e atribui categorias balanceadas e aleatórias:
 * - 3 Docs (da tabela de 10)
 * - 3 Loots (da tabela de 20 equipamentos)
 * - 3 Bênçãos/Maldições (passar = Bênção, falhar = Maldição!)
 * - 1 Recompensa Direta de Status (+ATK/MAG/SPD/HP/CRIT/Híbrido)
 */
export function rollRunExplorationAssignments(
  rng: () => number = Math.random,
): Record<string, RunMysterySpotAssignment> {
  const openSpots = shuffleWithRng(
    MYSTERY_SPOT_TEMPLATES.filter((s) => s.inOpenZone),
    rng,
  );
  const lockedSpots = shuffleWithRng(
    MYSTERY_SPOT_TEMPLATES.filter((s) => !s.inOpenZone),
    rng,
  );

  // 8 pontos sempre acessíveis + os 2 bônus de salas destraváveis = 10 eventos por run
  const chosenSpots = [...openSpots.slice(0, 8), ...lockedSpots.slice(0, 2)];

  const balancedCategories: ExplorationEventCategory[] = shuffleWithRng(
    [
      'doc',
      'doc',
      'doc',
      'loot',
      'loot',
      'loot',
      'blessing_curse',
      'blessing_curse',
      'blessing_curse',
      'stat_boost',
    ],
    rng,
  );

  const docPool = shuffleWithRng(EXPLORATION_DOCS, rng);
  const blessingPool = shuffleWithRng(BLESSINGS, rng);
  const cursePool = shuffleWithRng(CURSES, rng);
  const statPool = shuffleWithRng(STAT_BOOST_EVENTS, rng);

  let docIdx = 0;
  let blessIdx = 0;
  let statIdx = 0;

  const assignments: Record<string, RunMysterySpotAssignment> = {};

  for (let i = 0; i < chosenSpots.length; i++) {
    const spot = chosenSpots[i];
    const category = balancedCategories[i] ?? 'loot';
    const dcOffset = Math.floor(rng() * 3) - 1; // -1, 0 ou +1 para variação sutil

    if (category === 'doc') {
      const doc = docPool[docIdx % docPool.length];
      docIdx += 1;
      assignments[spot.id] = {
        spotId: spot.id,
        category: 'doc',
        docId: doc.id,
        dcOffset,
      };
    } else if (category === 'blessing_curse') {
      const blessing = blessingPool[blessIdx % blessingPool.length];
      const curse = cursePool[blessIdx % cursePool.length];
      blessIdx += 1;
      assignments[spot.id] = {
        spotId: spot.id,
        category: 'blessing_curse',
        blessingId: blessing.id,
        curseId: curse.id,
        dcOffset,
      };
    } else if (category === 'stat_boost') {
      const boost = statPool[statIdx % statPool.length];
      statIdx += 1;
      assignments[spot.id] = {
        spotId: spot.id,
        category: 'stat_boost',
        statBoost: {
          label: boost.label,
          bonuses: { ...boost.bonuses },
          goldBonus: boost.goldBonus,
        },
        dcOffset,
      };
    } else {
      assignments[spot.id] = {
        spotId: spot.id,
        category: 'loot',
        dcOffset,
      };
    }
  }

  return assignments;
}
