// ============================================================================
// ROTEIRO COMPLETO — DESAFIO AO RECRUTADOR
// 8 Questlines refinadas com 3 SUB-OBJETIVOS cada (Falha / Protótipo / MVP / Completo),
// interações coerentes do Janyel, escolhas ATK/MAG/SPD e todos os 5 Finais.
// ============================================================================

import type {
  BossExpression,
  DialogueLine,
  EndingType,
  NpcId,
  Quest,
  QuestApproachOption,
} from '../types';

export function interpolateDialogue(text: string, playerName: string): string {
  const safeName = playerName.trim() || 'Recrutador';
  return text.replace(/\{playerName\}/g, safeName);
}

// ----------------------------------------------------------------------------
// 1. DEFINIÇÕES BASE DAS 8 QUESTS (3 SUB-OBJETIVOS SEQUENCIAIS POR QUEST)
//    0/3 = Falha | 1/3 = Protótipo | 2/3 = MVP | 3/3 = Lendário Completo
// ----------------------------------------------------------------------------
export const QUEST_TEMPLATES: Record<NpcId, Quest> = {
  kael: {
    id: 'quest-kael',
    npcId: 'kael',
    title: 'Cristais do Data Center',
    summary:
      'Execute as 3 etapas de Kael: rastreie o manifesto na Recepção, extraia os Cristais na Sala de Servidores e sintonize a frequência no Open Space.',
    status: 'available',
    unlocksDoorId: 'door-server-room',
    bossTriggerStep: 'boss-kael-servers',
    subObjectivesPassed: 0,
    objectives: [
      {
        id: 'obj-kael-1',
        stepIndex: 0,
        description: 'Etapa 1/3: Rastrear o Manifesto de Cristais no balcão da Recepção.',
        interactableId: 'obj-kael-step1',
        targetZoneId: 'reception',
        completed: false,
        result: 'pending',
      },
      {
        id: 'obj-kael-collect',
        stepIndex: 1,
        description: 'Etapa 2/3: Coletar os Cristais de Mana da Rede na Sala de Servidores.',
        interactableId: 'obj-server-crystals',
        targetZoneId: 'server-room',
        completed: false,
        result: 'pending',
      },
      {
        id: 'obj-kael-3',
        stepIndex: 2,
        description: 'Etapa 3/3: Sintonizar a frequência dos cristais na Estação de Rede Leste.',
        interactableId: 'obj-kael-step3',
        targetZoneId: 'open-space',
        completed: false,
        result: 'pending',
      },
    ],
    rewardGold: 270,
    rewardGoldRange: [210, 330],
    rewardSkillId: 'skill-dual-cast',
    rewardArtifactPoolIds: ['art-kael-staff', 'art-kael-gloves', 'art-kael-boots'],
  },
  henrique: {
    id: 'quest-henrique',
    npcId: 'henrique',
    title: 'Auditoria do Commit Lendário',
    summary:
      'Conclua as 3 etapas de auditoria técnica: levante a arquitetura no Escritório Esquerdo, inspecione o Commit Histórico e valide o stress-test no Open Space.',
    status: 'available',
    bossTriggerStep: 'boss-henrique-repo',
    subObjectivesPassed: 0,
    objectives: [
      {
        id: 'obj-henrique-1',
        stepIndex: 0,
        description: 'Etapa 1/3: Levantar a documentação do monolito no Escritório Esquerdo.',
        interactableId: 'obj-henrique-step1',
        targetZoneId: 'left-office',
        completed: false,
        result: 'pending',
      },
      {
        id: 'obj-henrique-repo',
        stepIndex: 1,
        description: 'Etapa 2/3: Inspecionar o Commit Histórico na Ilha Oeste do Open Space.',
        interactableId: 'obj-legacy-repo',
        targetZoneId: 'open-space',
        completed: false,
        result: 'pending',
      },
      {
        id: 'obj-henrique-3',
        stepIndex: 2,
        description: 'Etapa 3/3: Validar o Benchmark & Pipeline na Ilha Leste do Open Space.',
        interactableId: 'obj-henrique-step3',
        targetZoneId: 'open-space',
        completed: false,
        result: 'pending',
      },
    ],
    rewardGold: 290,
    rewardGoldRange: [230, 350],
    rewardSkillId: 'skill-two-handed',
    rewardArtifactPoolIds: [
      'art-henrique-greatsword',
      'art-henrique-armor',
      'art-henrique-gloves',
    ],
  },
  valdir: {
    id: 'quest-valdir',
    npcId: 'valdir',
    title: 'Auditoria de ROI Executivo',
    summary:
      'Complete as 3 etapas executivas: confira o compliance na Recepção, audite o Dossiê de Métricas e aprove o Painel de Metas na Sala Executiva.',
    status: 'available',
    unlocksDoorId: 'door-executive-room',
    bossTriggerStep: 'boss-valdir-kpi',
    subObjectivesPassed: 0,
    objectives: [
      {
        id: 'obj-valdir-1',
        stepIndex: 0,
        description: 'Etapa 1/3: Conferir o Livro de Auditoria no balcão da Recepção.',
        interactableId: 'obj-valdir-step1',
        targetZoneId: 'reception',
        completed: false,
        result: 'pending',
      },
      {
        id: 'obj-valdir-dossier',
        stepIndex: 1,
        description: 'Etapa 2/3: Auditar o Dossiê de Métricas na Mesa da Sala Executiva.',
        interactableId: 'obj-kpi-dossier',
        targetZoneId: 'executive-room',
        completed: false,
        result: 'pending',
      },
      {
        id: 'obj-valdir-3',
        stepIndex: 2,
        description: 'Etapa 3/3: Aprovar o Parecer Executivo na Credenza da Sala Executiva.',
        interactableId: 'obj-valdir-step3',
        targetZoneId: 'executive-room',
        completed: false,
        result: 'pending',
      },
    ],
    rewardGold: 325,
    rewardGoldRange: [250, 400],
    rewardSkillId: 'skill-dual-wield',
    rewardArtifactPoolIds: ['art-valdir-blade', 'art-valdir-offhand', 'art-valdir-armor'],
  },
  khajiit: {
    id: 'quest-khajiit',
    npcId: 'khajiit',
    title: 'O Cartucho de Tinta Estelar',
    summary:
      "Conclua as 3 etapas de M'aiq, o Verdadeiro: colete cabos de silício nos arquivos, recupere o Cartucho na Impressora 3D e resfrie o núcleo na Copa Express.",
    status: 'available',
    bossTriggerStep: 'boss-khajiit-printer',
    subObjectivesPassed: 0,
    objectives: [
      {
        id: 'obj-khajiit-1',
        stepIndex: 0,
        description: 'Etapa 1/3: Coletar Cabos de Silício Raro nos Arquivos do Open Space.',
        interactableId: 'obj-khajiit-step1',
        targetZoneId: 'open-space',
        completed: false,
        result: 'pending',
      },
      {
        id: 'obj-khajiit-relic',
        stepIndex: 1,
        description: 'Etapa 2/3: Recuperar o Cartucho de Tinta Estelar na Impressora 3D.',
        interactableId: 'obj-khajiit-relic',
        targetZoneId: 'open-space',
        completed: false,
        result: 'pending',
      },
      {
        id: 'obj-khajiit-3',
        stepIndex: 2,
        description: 'Etapa 3/3: Resfriar e selar o núcleo do cartucho na Copa Express.',
        interactableId: 'obj-khajiit-step3',
        targetZoneId: 'express-pantry',
        completed: false,
        result: 'pending',
      },
    ],
    rewardGold: 300,
    rewardGoldRange: [180, 440],
    rewardSkillId: 'skill-triple-arrow',
    rewardArtifactPoolIds: ['art-khajiit-bow', 'art-khajiit-accessory', 'art-khajiit-boots'],
  },
  helena: {
    id: 'quest-helena',
    npcId: 'helena',
    title: 'Ritmo da Sprint Perfeita',
    summary:
      'Execute as 3 etapas da sprint de Nathys Silva: alinhe o backlog no Open Space, analise o Quadro de Sprints e consolide a retrospectiva na Sala Executiva.',
    status: 'available',
    unlocksDoorId: 'door-executive-room',
    bossTriggerStep: 'boss-helena-sprint',
    subObjectivesPassed: 0,
    objectives: [
      {
        id: 'obj-helena-1',
        stepIndex: 0,
        description: 'Etapa 1/3: Alinhar o Backlog no Totem Central do Open Space.',
        interactableId: 'obj-helena-step1',
        targetZoneId: 'open-space',
        completed: false,
        result: 'pending',
      },
      {
        id: 'obj-helena-board',
        stepIndex: 1,
        description: 'Etapa 2/3: Analisar a Velocidade das Sprints na Sala Executiva.',
        interactableId: 'obj-sprint-board',
        targetZoneId: 'executive-room',
        completed: false,
        result: 'pending',
      },
      {
        id: 'obj-helena-3',
        stepIndex: 2,
        description: 'Etapa 3/3: Consolidar o Plano de Liderança na Retrospectiva Executiva.',
        interactableId: 'obj-helena-step3',
        targetZoneId: 'executive-room',
        completed: false,
        result: 'pending',
      },
    ],
    rewardGold: 300,
    rewardGoldRange: [240, 360],
    rewardSkillId: 'skill-sprint-shout',
    rewardArtifactPoolIds: ['art-helena-sword', 'art-helena-armor', 'art-helena-boots'],
  },
  bia: {
    id: 'quest-bia',
    npcId: 'bia',
    title: 'O Protótipo do Lounge',
    summary:
      'Complete as 3 etapas criativas de Beatriz Santos: resgate o Caderno no sofá do Lounge, calibre o Design System no painel de TV e recupere o esboço final na Cantina.',
    status: 'available',
    unlocksDoorId: 'door-main-canteen',
    bossTriggerStep: 'boss-bia-lounge',
    subObjectivesPassed: 0,
    objectives: [
      {
        id: 'obj-bia-sketch',
        stepIndex: 0,
        description: 'Etapa 1/3: Resgatar o Caderno de Ideias nos sofás do Lounge.',
        interactableId: 'obj-bia-sketchbook',
        targetZoneId: 'open-space',
        completed: false,
        result: 'pending',
      },
      {
        id: 'obj-bia-2',
        stepIndex: 1,
        description: 'Etapa 2/3: Calibrar paleta e microinterações no Painel de TV do Lounge.',
        interactableId: 'obj-bia-step2',
        targetZoneId: 'open-space',
        completed: false,
        result: 'pending',
      },
      {
        id: 'obj-bia-3',
        stepIndex: 2,
        description: 'Etapa 3/3: Recuperar o Guardanapo com Esboço Final na Cantina Principal.',
        interactableId: 'obj-bia-step3',
        targetZoneId: 'main-canteen',
        completed: false,
        result: 'pending',
      },
    ],
    rewardGold: 240,
    rewardGoldRange: [190, 290],
    rewardSkillId: 'skill-creative-overclock',
    rewardArtifactPoolIds: ['art-bia-bow', 'art-bia-gloves', 'art-bia-accessory'],
  },
  espectro: {
    id: 'quest-espectro',
    npcId: 'espectro',
    title: 'Memória da Entrevista de 2019',
    summary:
      'Siga os 3 ecos do Espectro: rastreie o sussurro na Copa Express, examine o Crachá Antigo e transcreva a Ata Perdida na Sala de Reunião Pequena.',
    status: 'available',
    unlocksDoorId: 'door-small-meeting',
    bossTriggerStep: 'boss-espectro-meeting',
    subObjectivesPassed: 0,
    objectives: [
      {
        id: 'obj-espectro-1',
        stepIndex: 0,
        description: 'Etapa 1/3: Rastrear o Sussurro do Legado na bancada da Copa Express.',
        interactableId: 'obj-espectro-step1',
        targetZoneId: 'express-pantry',
        completed: false,
        result: 'pending',
      },
      {
        id: 'obj-espectro-badge',
        stepIndex: 1,
        description: 'Etapa 2/3: Examinar o Crachá Antigo na Sala de Reunião Pequena.',
        interactableId: 'obj-ghost-badge',
        targetZoneId: 'small-meeting',
        completed: false,
        result: 'pending',
      },
      {
        id: 'obj-espectro-3',
        stepIndex: 2,
        description: 'Etapa 3/3: Transcrever a Ata da Entrevista Perdida no Aparador.',
        interactableId: 'obj-espectro-step3',
        targetZoneId: 'small-meeting',
        completed: false,
        result: 'pending',
      },
    ],
    rewardGold: 275,
    rewardGoldRange: [210, 340],
    rewardSkillId: 'skill-echo-past',
    rewardArtifactPoolIds: [
      'art-espectro-grimoire',
      'art-espectro-accessory',
      'art-espectro-gloves',
    ],
  },
  cida: {
    id: 'quest-cida',
    npcId: 'cida',
    title: 'O Blend Sagrado da Cantina',
    summary:
      'Ajude Dona Cida nas 3 etapas da cozinha: separe os grãos na Copa Express, prepare o Café Sagrado e sirva o pão de queijo lendário na Cantina Principal.',
    status: 'available',
    unlocksDoorId: 'door-main-canteen',
    bossTriggerStep: 'boss-cida-canteen',
    subObjectivesPassed: 0,
    objectives: [
      {
        id: 'obj-cida-1',
        stepIndex: 0,
        description: 'Etapa 1/3: Separar os Grãos Torrados na Hora na Copa Express.',
        interactableId: 'obj-cida-step1',
        targetZoneId: 'express-pantry',
        completed: false,
        result: 'pending',
      },
      {
        id: 'obj-cida-coffee',
        stepIndex: 1,
        description: 'Etapa 2/3: Preparar o Blend Especial na Bancada da Cantina Principal.',
        interactableId: 'obj-special-coffee',
        targetZoneId: 'main-canteen',
        completed: false,
        result: 'pending',
      },
      {
        id: 'obj-cida-3',
        stepIndex: 2,
        description: 'Etapa 3/3: Servir a Bandeja de Pão de Queijo na Mesa da Cantina.',
        interactableId: 'obj-cida-step3',
        targetZoneId: 'main-canteen',
        completed: false,
        result: 'pending',
      },
    ],
    rewardGold: 225,
    rewardGoldRange: [170, 280],
    rewardSkillId: 'skill-coffee-break',
    rewardArtifactPoolIds: ['art-cida-thermos', 'art-cida-armor', 'art-cida-boots'],
  },
};

// ----------------------------------------------------------------------------
// 2. ABERTURA DO JOGO (RECEPÇÃO DA ORION CORP)
// ----------------------------------------------------------------------------
export const OPENING_DIALOGUE: DialogueLine[] = [
  {
    speakerType: 'system',
    speakerName: 'ORION CORP · SISTEMA',
    text: 'Bem-vindo à sede da Orion Corp, {playerName}. Sua missão hoje: conduzir a entrevista técnica definitiva com o candidato Fullstack Sênior Janyel Lima.',
  },
  {
    speakerType: 'boss',
    speakerName: 'Janyel Lima',
    bossExpression: 1,
    text: 'Ora, ora... então você é {playerName}. Já li a descrição da vaga duas vezes enquanto esperava na sala lá de cima.',
  },
  {
    speakerType: 'boss',
    speakerName: 'Janyel Lima',
    bossExpression: 0,
    text: 'Você pode subir direto para a minha sala no canto superior esquerdo agora mesmo — se tiver coragem. Ou pode cumprir as 3 etapas de cada colega presente no andar para forjar Protótipos, MVPs ou Artefatos Lendários.',
  },
  {
    speakerType: 'boss',
    speakerName: 'Janyel Lima',
    bossExpression: 5,
    text: 'E fique atento aos pontos "???" escondidos nos móveis do escritório: podem render documentos, equipamentos e Bênçãos... ou Maldições se a sorte falhar. Nos vemos lá em cima.',
    choices: [
      {
        label: '"Não preciso de rodeios — vou cortar direto ao ponto." (+Melee)',
        affinityBoost: 'melee',
      },
      {
        label: '"Vou analisar sua arquitetura nos mínimos detalhes." (+Magia)',
        affinityBoost: 'magic',
      },
      {
        label: '"Vou mapear cada métrica e acerto seu de longe." (+Distância)',
        affinityBoost: 'ranged',
      },
    ],
  },
  {
    speakerType: 'system',
    speakerName: 'DICA TÁTICA',
    text: 'Use WASD ou Setas (ou clique no mapa) para explorar. Pressione E para falar com os colegas presentes no andar, investigar "???" e avançar nas 3 etapas de cada quest!',
  },
];

// ----------------------------------------------------------------------------
// 2B. ABERTURAS DE RERUN (QUANDO O JOGADOR INICIA NOVA RUN APÓS JÁ TER JOGADO)
// ----------------------------------------------------------------------------
export const OPENING_RERUN_DIALOGUES: Record<'victory' | 'defeat' | 'neutral', DialogueLine[]> = {
  victory: [
    {
      speakerType: 'system',
      speakerName: 'ORION CORP · NOVO CICLO (RERUN)',
      text: 'Novo ciclo de entrevistas iniciado na Orion Corp, {playerName}. Novos 3 colegas foram escalados no andar e o estoque da loja foi renovado.',
    },
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 10,
      text: 'Olha só quem voltou para mais uma rodada na Orion Corp, {playerName}! Na última entrevista você saiu por cima — dessa vez decidi recalibrar minha arquitetura para um novo desafio.',
    },
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 1,
      text: 'O time escalado no escritório mudou, os eventos "???" foram embaralhados e quem já te conhece pelo andar com certeza vai lembrar de você. Qual vai ser sua postura nessa nova run?',
      choices: [
        {
          label: '"Vou testar uma abordagem direta e agressiva desta vez." (+Melee)',
          affinityBoost: 'melee',
        },
        {
          label: '"Quero explorar novas sinergias arcanas contra você." (+Magia)',
          affinityBoost: 'magic',
        },
        {
          label: '"Vou jogar com precisão cirúrgica de longa distância." (+Distância)',
          affinityBoost: 'ranged',
        },
      ],
    },
  ],
  defeat: [
    {
      speakerType: 'system',
      speakerName: 'ORION CORP · NOVO CICLO (RERUN)',
      text: 'Você retornou à Orion Corp para um novo processo seletivo, {playerName}. Novos colegas estão no andar e novas relíquias aguardam descoberta.',
    },
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 1,
      text: 'De volta à sede, {playerName}? Respeito recrutadores que não desistem depois de uma entrevista pesada.',
    },
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 11,
      text: 'Desta vez temos outra escalação no andar, novos itens na loja e novos pontos "???". Monte uma build ainda mais afiada — quero ver como você evoluiu!',
      choices: [
        {
          label: '"Vou quebrar sua defesa no corpo a corpo agora." (+Melee)',
          affinityBoost: 'melee',
        },
        {
          label: '"Estudei sua magia do Vazio — vou responder no mesmo nível." (+Magia)',
          affinityBoost: 'magic',
        },
        {
          label: '"Vou manter distância e punir cada abertura sua." (+Distância)',
          affinityBoost: 'ranged',
        },
      ],
    },
  ],
  neutral: [
    {
      speakerType: 'system',
      speakerName: 'ORION CORP · NOVO CICLO (RERUN)',
      text: 'Mais uma visita à Orion Corp, {playerName}! O andar foi reorganizado com 3 colegas sorteados e novos eventos misteriosos.',
    },
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 1,
      text: 'Já nos esbarramos por aqui antes, {playerName}. Vamos ver qual combinação de colegas e artefatos você consegue articular neste novo ciclo!',
      choices: [
        {
          label: '"Vou apostar em pressão física constante." (+Melee)',
          affinityBoost: 'melee',
        },
        {
          label: '"Vou focar em leitura técnica e poder arcano." (+Magia)',
          affinityBoost: 'magic',
        },
        {
          label: '"Vou vencer na velocidade e nos acertos críticos." (+Distância)',
          affinityBoost: 'ranged',
        },
      ],
    },
  ],
};

// ----------------------------------------------------------------------------
// 2C. RECONHECIMENTO DOS 8 NPCS (NÃO TE CONHECE vs JÁ TE CONHECE EM RUN/RERUN)
// ----------------------------------------------------------------------------
export interface NpcRecognitionPack {
  strangerFirstTime: DialogueLine;
  returningRerun: DialogueLine;
  knownSameRunActive: string;
  knownSameRunDone: string;
}

export const NPC_RECOGNITION_GREETINGS: Record<NpcId, NpcRecognitionPack> = {
  kael: {
    strangerFirstTime: {
      speakerType: 'npc',
      speakerId: 'kael',
      speakerName: 'Kael',
      text: 'Opa, rosto novo na recepção! Prazer, sou o Kael — cuido dos suprimentos arcanos da Orion Corp. Então você é {playerName}, que veio encarar o Janyel hoje?',
    },
    returningRerun: {
      speakerType: 'npc',
      speakerId: 'kael',
      speakerName: 'Kael',
      text: 'Ei, {playerName}! Você de volta na minha área VIP! Que ótimo te rever — já separei o desconto de cliente recorrente e uma missão nova pra gente fechar negócio.',
    },
    knownSameRunActive: 'E aí, {playerName}, já conhece o caminho! Como está indo a busca pelos cristais?',
    knownSameRunDone: 'Parceiro de negócios, {playerName}! Meu estoque continua aberto e sei tudo o que rola com quem está no andar hoje.',
  },
  henrique: {
    strangerFirstTime: {
      speakerType: 'npc',
      speakerId: 'henrique',
      speakerName: 'Eirik Leemer',
      text: 'Com licença... você deve ser {playerName}, né? Ainda não tínhamos nos conhecido. Sou Eirik Leemer, engenheiro sênior aqui do lado — trabalhei direto com o Janyel nos sistemas críticos.',
    },
    returningRerun: {
      speakerType: 'npc',
      speakerId: 'henrique',
      speakerName: 'Eirik Leemer',
      text: '{playerName}, quanto tempo! Bom ver alguém que realmente entende de código voltar ao Escritório Esquerdo. Pronto para mais uma rodada de revisão técnica comigo?',
    },
    knownSameRunActive: 'Opa, {playerName}, já voltando aqui na sala? Se precisar rever alguma etapa da auditoria ou trocar ideia sobre o time, manda ver.',
    knownSameRunDone: 'Bom te ver de novo, {playerName}. Depois daquela auditoria, você já é de casa aqui no escritório.',
  },
  valdir: {
    strangerFirstTime: {
      speakerType: 'npc',
      speakerId: 'valdir',
      speakerName: 'Norberto Rosa',
      text: 'Bom dia. Ainda não tínhamos sido apresentados — sou Norberto Rosa, Gerente de Engenharia e Operações. Você é {playerName}, responsável pela entrevista técnica de hoje?',
    },
    returningRerun: {
      speakerType: 'npc',
      speakerId: 'valdir',
      speakerName: 'Norberto Rosa',
      text: 'Ah, {playerName}! De volta para mais um ciclo de avaliação na Orion Corp. Confesso que aprecio sua persistência — e já sei que você valoriza métricas concretas.',
    },
    knownSameRunActive: 'De volta à minha mesa, {playerName}? Excelente. Vamos checar como está o andamento da nossa auditoria executiva.',
    knownSameRunDone: 'Muito bem, {playerName}. Como já trabalhamos juntos hoje, pode falar abertamente — o que precisa saber sobre o time ou o candidato?',
  },
  khajiit: {
    strangerFirstTime: {
      speakerType: 'npc',
      speakerId: 'khajiit',
      speakerName: "M'aiq, o Verdadeiro",
      text: "Hmph... M'aiq nunca sentiu esse perfume de recrutador antes. Quem pisa no Open Space? Ah, {playerName}! Sou M'aiq, o Verdadeiro — arquiteto de hardware e relíquias raras deste andar.",
    },
    returningRerun: {
      speakerType: 'npc',
      speakerId: 'khajiit',
      speakerName: "M'aiq, o Verdadeiro",
      text: "Aha! Os bigodes de M'aiq nunca mentem — {playerName} retornou para mais uma caçada de artefatos! Um rosto conhecido sempre merece atenção especial.",
    },
    knownSameRunActive: "M'aiq já reconhece os passos de {playerName} de longe! Como anda a caçada pelos componentes estelares?",
    knownSameRunDone: "Amigo {playerName} retorna! M'aiq sempre tem verdades técnicas sobre quem está presente no andar hoje.",
  },
  helena: {
    strangerFirstTime: {
      speakerType: 'npc',
      speakerId: 'helena',
      speakerName: 'Nathys Silva',
      text: 'Oi! Acho que ainda não nos conhecemos pessoalmente — prazer, sou Nathys Silva, Tech Lead aqui da Orion Corp. Você é {playerName}, que vai conduzir o desafio do Janyel?',
    },
    returningRerun: {
      speakerType: 'npc',
      speakerId: 'helena',
      speakerName: 'Nathys Silva',
      text: 'Ei, {playerName}! Que bom te ver de volta em outra sprint de entrevistas! Já conheço seu ritmo, então vamos direto ao alinhamento de hoje.',
    },
    knownSameRunActive: 'Fala, {playerName}! Bom te ver passando pelo Open Space de novo — vamos alinhar os próximos passos?',
    knownSameRunDone: 'Oi de novo, {playerName}! Nossa squad já confia no seu olhar. Quer conversar sobre o pessoal presente hoje?',
  },
  bia: {
    strangerFirstTime: {
      speakerType: 'npc',
      speakerId: 'bia',
      speakerName: 'Beatriz Santos',
      text: 'Oiii! Nunca te vi por aqui antes — você é {playerName}, né?! Prazer, sou Beatriz Santos, Designer de Produto e parceira de café do Janyel. Bem-vindo ao meu canto favorito do Lounge!',
    },
    returningRerun: {
      speakerType: 'npc',
      speakerId: 'bia',
      speakerName: 'Beatriz Santos',
      text: 'NÃO ACREDITO! {playerName} voltou pra Orion Corp! Eu já reconheci seu estilo assim que você pisou no tapete do Lounge — bora criar mais uma jogada épica!',
    },
    knownSameRunActive: 'E aí, {playerName}! Já somos quase dupla de design hoje — precisa de uma dica das etapas ou quer conversar sobre a equipe?',
    knownSameRunDone: 'Oi de novo, {playerName}! Depois da nossa parceria no Lounge, pode perguntar qualquer coisa sobre o time ou sobre o Janyel!',
  },
  espectro: {
    strangerFirstTime: {
      speakerType: 'npc',
      speakerId: 'espectro',
      speakerName: 'Espectro',
      text: 'Uuuuh... uma presença desconhecida cruza a Copa Express. Não reconheço sua assinatura... Então você é {playerName}, o novo recrutador enviado para enfrentar o Janyel?',
    },
    returningRerun: {
      speakerType: 'npc',
      speakerId: 'espectro',
      speakerName: 'Espectro',
      text: 'A névoa se lembra de você, {playerName}... Sua aura atravessou ciclos anteriores da Orion Corp. Poucos recrutadores têm coragem de revisitar este andar.',
    },
    knownSameRunActive: 'Você retorna à névoa, {playerName}... Já conheço sua determinação. Como prossegue o resgate do legado de 2019?',
    knownSameRunDone: 'Nos reencontramos novamente, {playerName}. Os ecos do andar agora respondem à sua voz — o que deseja consultar?',
  },
  cida: {
    strangerFirstTime: {
      speakerType: 'npc',
      speakerId: 'cida',
      speakerName: 'Dona Cida',
      text: 'Oi, meu bem! Carinha nova por aqui, que alegria! Eu sou a Dona Cida, tomo conta da cantina e do café sagrado da Orion Corp. Como você se chama? {playerName}? Prazer enorme!',
    },
    returningRerun: {
      speakerType: 'npc',
      speakerId: 'cida',
      speakerName: 'Dona Cida',
      text: 'Olha só quem apareceu de novo! {playerName}, meu bem! Eu sabia que você ia voltar pelo cheirinho do pão de queijo — já deixei sua caneca separada!',
    },
    knownSameRunActive: 'Voltou pra dar um oi pra Dona Cida, {playerName}? Já somos amigos agora — me conta como está o preparo do café!',
    knownSameRunDone: 'Sempre bom te ver por perto, {playerName}! Quer mais uma xícara enquanto a gente conversa sobre o pessoal do andar?',
  },
};

// ----------------------------------------------------------------------------
// 3. DIÁLOGOS DAS 8 QUESTLINES (3 ETAPAS + BOSS + TURN-INS COMPLETO/MVP/PROTÓTIPO/FALHA)
// ----------------------------------------------------------------------------
export interface NpcQuestDialoguePack {
  intro: DialogueLine[];
  inProgress: DialogueLine[];
  bossAppearance: DialogueLine[];
  bossFinalNote: DialogueLine[];
  turnIn: DialogueLine[];          // 3/3 Completo (Lendário)
  turnInMvp: DialogueLine[];       // 2/3 MVP
  turnInPrototype: DialogueLine[]; // 1/3 Protótipo
  turnInFailed: DialogueLine[];    // 0/3 Falha
}

export const NPC_QUEST_DIALOGUES: Record<NpcId, NpcQuestDialoguePack> = {
  kael: {
    intro: [
      {
        speakerType: 'npc',
        speakerId: 'kael',
        speakerName: 'Kael',
        text: 'Vi o Janyel se teleportando pela recepção agora há pouco — aquele cara mistura espada arcana com código compilado na mesma frase, e acabou desregulando nossos servidores.',
      },
      {
        speakerType: 'npc',
        speakerId: 'kael',
        speakerName: 'Kael',
        text: 'Tenho um serviço em 3 etapas pra você: primeiro cheque o Manifesto no balcão aqui perto, depois entre na Sala de Servidores (que já destranquei!) pra pegar os Cristais, e por fim sintonize tudo na Estação de Rede do Open Space.',
      },
      {
        speakerType: 'npc',
        speakerId: 'kael',
        speakerName: 'Kael',
        text: 'Quanto mais etapas você passar, melhor o artefato que eu forjo: 1 acerto rende um Protótipo, 2 acertos um MVP sólido, e 3 de 3 libera a versão Lendária completa + Dual Cast!',
        choices: [
          {
            label: '"Trato feito! Preciso de poder arcano para a entrevista." (+Magia)',
            affinityBoost: 'magic',
          },
          {
            label: '"Excelente — eficiência à distância faz diferença." (+Distância)',
            affinityBoost: 'ranged',
          },
        ],
      },
    ],
    inProgress: [
      {
        speakerType: 'npc',
        speakerId: 'kael',
        speakerName: 'Kael',
        text: 'Siga a trilha dos Cristais, {playerName}: Balcão da Recepção → Sala de Servidores → Estação de Rede Leste. Quando terminar as 3 etapas, volta aqui pra eu forjar sua relíquia!',
      },
    ],
    bossAppearance: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 6,
        text: 'Espera... o Kael te deu acesso à Sala de Servidores? {playerName}, esses cristais seguram o cache Redis do andar inteiro!',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 1,
        text: 'Certo, admito: buscar vantagem em infraestrutura antes da entrevista mostra iniciativa. Só cuidado na etapa final de calibragem para não derrubar o cluster.',
      },
    ],
    bossFinalNote: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 11,
        text: 'Sintonizar os cristais no Open Space sem derrubar a rede? Kael vai ficar devendo um artefato de respeito pra você, {playerName}.',
      },
    ],
    turnIn: [
      {
        speakerType: 'npc',
        speakerId: 'kael',
        speakerName: 'Kael',
        text: 'TRÊS DE TRÊS, {playerName}!! Cristais intactos, 0% de perda de pacote e latência negativa! Toma aqui seu Dual Cast completo e o Artefato Lendário no auge da potência!',
      },
    ],
    turnInMvp: [
      {
        speakerType: 'npc',
        speakerId: 'kael',
        speakerName: 'Kael',
        text: 'Mandou bem demais, {playerName}! Duas etapas limpas de três já garantem um MVP afiado (80% da força + passiva intacta) e o Dual Cast desbloqueado! Já dá pra dar trabalho pro Janyel!',
      },
    ],
    turnInPrototype: [
      {
        speakerType: 'npc',
        speakerId: 'kael',
        speakerName: 'Kael',
        text: 'Ufa... só uma etapa fechou certinha, {playerName}. Com esse lote instável eu consigo montar um Protótipo e te ensinar a passiva do Dual Cast. Melhor do que subir de mãos vazias!',
      },
    ],
    turnInFailed: [
      {
        speakerType: 'npc',
        speakerId: 'kael',
        speakerName: 'Kael',
        text: 'Ai, {playerName}... nenhuma das 3 etapas estabilizou os cristais. O rack entrou em rollback e não sobrou nada pra forjar. O Janyel sentiu a oscilação lá de cima!',
      },
    ],
  },

  henrique: {
    intro: [
      {
        speakerType: 'npc',
        speakerId: 'henrique',
        speakerName: 'Eirik Leemer',
        text: 'Passei anos ao lado do Janyel em sistemas de mineração e gestão pública onde qualquer falha custava caro — por isso quero que você veja o código real dele antes de subir.',
      },
      {
        speakerType: 'npc',
        speakerId: 'henrique',
        speakerName: 'Eirik Leemer',
        text: 'Montei uma auditoria em 3 etapas: 1) levante a documentação do monolito aqui na estante do Escritório Esquerdo; 2) inspecione o Commit Histórico na Ilha Oeste; 3) valide o Benchmark de produção na Ilha Leste.',
      },
      {
        speakerType: 'npc',
        speakerId: 'henrique',
        speakerName: 'Eirik Leemer',
        text: 'Cada etapa bem-sucedida eleva o rigor do seu equipamento (Protótipo → MVP → Lendário). Pronto para auditar código de verdade?',
        choices: [
          {
            label: '"Vou auditar linha por linha na força bruta." (+Melee)',
            affinityBoost: 'melee',
          },
          {
            label: '"Quero entender os padrões de arquitetura usados." (+Magia)',
            affinityBoost: 'magic',
          },
        ],
      },
    ],
    inProgress: [
      {
        speakerType: 'npc',
        speakerId: 'henrique',
        speakerName: 'Eirik Leemer',
        text: 'Continue a auditoria, {playerName}: Estante do Escritório Esquerdo → Ilha Oeste → Ilha Leste. Me traga o diagnóstico completo quando fechar as 3 etapas.',
      },
    ],
    bossAppearance: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 4,
        text: 'Ah... aquele Pull Request. Reescrevemos todo o núcleo de permissões e relatórios em 48 horas sem quebrar um único teste.',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 11,
        text: 'Se o Eirik Leemer te mandou ver meu código real em vez de teste de lousa, {playerName}, essa entrevista acaba de ficar muito interessante.',
      },
    ],
    bossFinalNote: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 1,
        text: 'Testou até a carga em produção? Gosto de recrutadores que conferem os fatos antes de sentar à mesa, {playerName}.',
      },
    ],
    turnIn: [
      {
        speakerType: 'npc',
        speakerId: 'henrique',
        speakerName: 'Eirik Leemer',
        text: 'Auditoria impecável — 3/3 aprovadas sem um único warning! Você dominou a técnica de Duas Mãos e conquistou um Artefato Lendário forjado sob medida!',
      },
    ],
    turnInMvp: [
      {
        speakerType: 'npc',
        speakerId: 'henrique',
        speakerName: 'Eirik Leemer',
        text: 'Excelente entrega de MVP (2/3 etapas aprovadas), {playerName}! Liberei a técnica de Duas Mãos completa e um equipamento MVP robusto com a passiva preservada.',
      },
    ],
    turnInPrototype: [
      {
        speakerType: 'npc',
        speakerId: 'henrique',
        speakerName: 'Eirik Leemer',
        text: 'Conseguiu validar apenas 1 de 3 etapas, {playerName}. Vou te entregar um Protótipo funcional e a passiva de Duas Mãos para ajudar na entrevista.',
      },
    ],
    turnInFailed: [
      {
        speakerType: 'npc',
        speakerId: 'henrique',
        speakerName: 'Eirik Leemer',
        text: 'Os testes quebraram nas 3 etapas, {playerName}... Não posso assinar nenhum artefato com a branch vermelha. Prepare-se bem porque o Janyel percebeu!',
      },
    ],
  },

  valdir: {
    intro: [
      {
        speakerType: 'npc',
        speakerId: 'valdir',
        speakerName: 'Norberto Rosa',
        text: 'Aqui na diretoria não avaliamos discurso bonito — avaliamos entrega, governança e retorno mensurável antes de qualquer contratação.',
      },
      {
        speakerType: 'npc',
        speakerId: 'valdir',
        speakerName: 'Norberto Rosa',
        text: 'Liberei seu crachá para a Sala Executiva. Sua auditoria tem 3 marcos: 1) Livro de Compliance no balcão da Recepção; 2) Dossiê de Métricas na mesa do conselho; 3) Painel de Metas na credenza executiva.',
      },
      {
        speakerType: 'npc',
        speakerId: 'valdir',
        speakerName: 'Norberto Rosa',
        text: 'Entregue 2/3 para um MVP executivo ou 3/3 para o pacote Lendário completo com Empunhadura Dupla — que permite empunhar 2 armas simultaneamente!',
        choices: [
          {
            label: '"Com duas armas na mão, vou pressionar em dobro." (+Melee)',
            affinityBoost: 'melee',
          },
          {
            label: '"Métricas são minha mira de precisão." (+Distância)',
            affinityBoost: 'ranged',
          },
        ],
      },
    ],
    inProgress: [
      {
        speakerType: 'npc',
        speakerId: 'valdir',
        speakerName: 'Norberto Rosa',
        text: 'Foco nos 3 marcos executivos, {playerName}: Compliance na Recepção → Dossiê na Sala Executiva → Painel de Metas na Credenza.',
      },
    ],
    bossAppearance: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 2,
        text: 'O Norberto Rosa te colocou para ler planilhas de ROI? Espero que tenha notado a certificação Lean Six Sigma Green Belt ali no rodapé, {playerName}.',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 3,
        text: 'Eu não só escrevo código — eu modelo processos em BPMN e elimino gargalos antes mesmo de abrir a IDE. Traga números sólidos quando vier falar comigo.',
      },
    ],
    bossFinalNote: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 0,
        text: 'Aprovação direta do painel executivo... Norberto Rosa raramente assina embaixo tão rápido. Vamos ver se você sustenta esses números em combate.',
      },
    ],
    turnIn: [
      {
        speakerType: 'npc',
        speakerId: 'valdir',
        speakerName: 'Norberto Rosa',
        text: 'Auditoria nota 10 — 3 de 3 marcos batidos! Você agora domina a Empunhadura Dupla completa (2ª arma na Mão 2) e recebe o Artefato Lendário do conselho!',
      },
    ],
    turnInMvp: [
      {
        speakerType: 'npc',
        speakerId: 'valdir',
        speakerName: 'Norberto Rosa',
        text: 'Entrega executiva sólida (2/3 etapas aprovadas), {playerName}. Aprovo a Empunhadura Dupla e libero a versão MVP do artefato do conselho!',
      },
    ],
    turnInPrototype: [
      {
        speakerType: 'npc',
        speakerId: 'valdir',
        speakerName: 'Norberto Rosa',
        text: 'Apenas 1 de 3 marcos bateu a meta, {playerName}. Libero a passiva de Empunhadura Dupla e um Protótipo — mas capriche melhor diante do candidato.',
      },
    ],
    turnInFailed: [
      {
        speakerType: 'npc',
        speakerId: 'valdir',
        speakerName: 'Norberto Rosa',
        text: 'Zero indicadores validados nas 3 etapas, {playerName}. O conselho vetou a verba e o candidato ganhou confiança extra com esse tropeço.',
      },
    ],
  },

  khajiit: {
    intro: [
      {
        speakerType: 'npc',
        speakerId: 'khajiit',
        speakerName: "M'aiq, o Verdadeiro",
        text: "M'aiq observa que você pretende desafiar o mago da sala superior — mas sem velocidade e relíquias afinadas, a lâmina dele corta até o vento.",
      },
      {
        speakerType: 'npc',
        speakerId: 'khajiit',
        speakerName: "M'aiq, o Verdadeiro",
        text: "Para forjar o segredo do 3-Arrow, cumpra 3 passos ágeis: 1) pegue Cabos de Silício nos arquivos do Open Space; 2) resgate o Cartucho de Tinta Estelar na Impressora 3D; 3) resfrie o núcleo na Copa Express.",
      },
      {
        speakerType: 'npc',
        speakerId: 'khajiit',
        speakerName: "M'aiq, o Verdadeiro",
        text: "Dois acertos rendem um belo MVP felino; três acertos trazem a glória Lendária de Elsweyr! Aceita a caçada?",
        choices: [
          {
            label: '"Velocidade e três disparos certeiros são tudo o que eu quero." (+Distância)',
            affinityBoost: 'ranged',
          },
          {
            label: '"Tecnologia arcana sempre me interessa." (+Magia)',
            affinityBoost: 'magic',
          },
        ],
      },
    ],
    inProgress: [
      {
        speakerType: 'npc',
        speakerId: 'khajiit',
        speakerName: "M'aiq, o Verdadeiro",
        text: "Siga o rastro brilhante, {playerName}: Arquivos Leste → Impressora 3D → Copa Express. Volte com o cartucho estabilizado!",
      },
    ],
    bossAppearance: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 6,
        text: "Você está fazendo side-quest em três etapas para M'aiq, o Verdadeiro no meio do processo seletivo, {playerName}?!",
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 10,
        text: 'Confesso que ri agora. Quem tem jogo de cintura para lidar com o pessoal do hardware costuma sobreviver bem na nossa equipe.',
      },
    ],
    bossFinalNote: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 1,
        text: 'Resfriar tinta estelar na geladeira da Copa Express? Criativo — só espero que não tenha congelado o café da Dona Cida.',
      },
    ],
    turnIn: [
      {
        speakerType: 'npc',
        speakerId: 'khajiit',
        speakerName: "M'aiq, o Verdadeiro",
        text: "BRILHO ESTELAR PERFEITO! 3 de 3 etapas dignas de uma lenda! Domine o 3-Arrow completo e leve este Artefato Lendário de M'aiq, o Verdadeiro, {playerName}!",
      },
    ],
    turnInMvp: [
      {
        speakerType: 'npc',
        speakerId: 'khajiit',
        speakerName: "M'aiq, o Verdadeiro",
        text: "Muito bom, {playerName}! Duas de três etapas precisas rendem o 3-Arrow completo e uma relíquia MVP afiadíssima!",
      },
    ],
    turnInPrototype: [
      {
        speakerType: 'npc',
        speakerId: 'khajiit',
        speakerName: "M'aiq, o Verdadeiro",
        text: "Apenas uma etapa brilhou, {playerName}... M'aiq nunca quebra promessas: leve a passiva Olhos de Elsweyr e este Protótipo veloz.",
      },
    ],
    turnInFailed: [
      {
        speakerType: 'npc',
        speakerId: 'khajiit',
        speakerName: "M'aiq, o Verdadeiro",
        text: "A tinta estelar secou nas 3 etapas, {playerName}! Sem acordo desta vez — e o mago lá de cima já sentiu o cheiro do fracasso.",
      },
    ],
  },

  helena: {
    intro: [
      {
        speakerType: 'npc',
        speakerId: 'helena',
        speakerName: 'Nathys Silva',
        text: 'Entrevistar um dev sênior de verdade exige cadência, visão de squad e liderança prática — e preparei uma simulação rápida para testar isso com você.',
      },
      {
        speakerType: 'npc',
        speakerId: 'helena',
        speakerName: 'Nathys Silva',
        text: 'Liberei a Sala Executiva para você conduzir nossa sprint em 3 marcos: 1) alinhe o backlog no Totem Central do Open Space; 2) revise o Quadro de Sprints na Sala Executiva; 3) feche a Retrospectiva no nicho norte.',
      },
      {
        speakerType: 'npc',
        speakerId: 'helena',
        speakerName: 'Nathys Silva',
        text: 'Se fechar 2/3 já sai com MVP + Grito de Sprint; com 3/3 eu te entrego o Artefato Lendário de liderança completo!',
        choices: [
          {
            label: '"Liderando na linha de frente, encarando bloqueios de frente." (+Melee)',
            affinityBoost: 'melee',
          },
          {
            label: '"Antecipando riscos à distância com métricas claras." (+Distância)',
            affinityBoost: 'ranged',
          },
        ],
      },
    ],
    inProgress: [
      {
        speakerType: 'npc',
        speakerId: 'helena',
        speakerName: 'Nathys Silva',
        text: 'Mantenha o ritmo da sprint, {playerName}: Totem Central → Quadro de Sprints (Executiva) → Retrospectiva Executiva.',
      },
    ],
    bossAppearance: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 0,
        text: 'Analisando nossa velocidade de entregas com a Nathys Silva, {playerName}? Repare que a previsibilidade nunca caiu nem em semanas de crise.',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 11,
        text: 'Se você consegue sustentar o ritmo de uma squad de alta performance, prove na sala de entrevista.',
      },
    ],
    bossFinalNote: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 10,
        text: 'Uma retrospectiva objetiva sem caça às bruxas — Nathys Silva escolheu bem quem colocar na banca hoje, {playerName}.',
      },
    ],
    turnIn: [
      {
        speakerType: 'npc',
        speakerId: 'helena',
        speakerName: 'Nathys Silva',
        text: 'SPRINT PERFEITA (3/3), {playerName}! Leve o Grito de Sprint completo e o Artefato Lendário de liderança — você está pronto para conduzir a sala!',
      },
    ],
    turnInMvp: [
      {
        speakerType: 'npc',
        speakerId: 'helena',
        speakerName: 'Nathys Silva',
        text: 'Ótimo ritmo de entrega! Com 2 de 3 etapas aprovadas você garantiu o Grito de Sprint e um Artefato MVP muito consistente!',
      },
    ],
    turnInPrototype: [
      {
        speakerType: 'npc',
        speakerId: 'helena',
        speakerName: 'Nathys Silva',
        text: 'A sprint escorregou em duas etapas, {playerName}, mas fechamos 1 entrega válida. Leve a passiva Cadência de Squad e este Protótipo tático!',
      },
    ],
    turnInFailed: [
      {
        speakerType: 'npc',
        speakerId: 'helena',
        speakerName: 'Nathys Silva',
        text: 'O backlog travou nas 3 etapas, {playerName}... Não houve entrega utilizável desta vez. Recupere o fôlego antes de subir para o Janyel.',
      },
    ],
  },

  bia: {
    intro: [
      {
        speakerType: 'npc',
        speakerId: 'bia',
        speakerName: 'Beatriz Santos',
        text: 'Todo mundo aqui acha que o Janyel é só back-end pesado, mas se você não conhecer o cuidado dele com UX, animações e front-end em Vue 3, vai perder metade da história!',
      },
      {
        speakerType: 'npc',
        speakerId: 'bia',
        speakerName: 'Beatriz Santos',
        text: 'Preciso da sua ajuda em 3 passos criativos (e já destranquei a Cantina Principal!): 1) resgate meu Caderno nos sofás do Lounge; 2) calibre a paleta no Painel de TV do Lounge; 3) pegue nosso guardanapo de esboço final na Cantina!',
      },
      {
        speakerType: 'npc',
        speakerId: 'bia',
        speakerName: 'Beatriz Santos',
        text: 'Com 2 etapas fechadas você já ganha o Overclock Criativo e um MVP lindo — e com 3/3 sai o Artefato Lendário completo!',
        choices: [
          {
            label: '"Adoro soluções criativas e fora da caixa!" (+Distância)',
            affinityBoost: 'ranged',
          },
          {
            label: '"Interface impecável é praticamente magia visual." (+Magia)',
            affinityBoost: 'magic',
          },
        ],
      },
    ],
    inProgress: [
      {
        speakerType: 'npc',
        speakerId: 'bia',
        speakerName: 'Beatriz Santos',
        text: 'Nossa trilha criativa, {playerName}: Sofá do Lounge → Painel de TV do Lounge → Mesa da Cantina Principal. Vai que é sua!',
      },
    ],
    bossAppearance: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 1,
        text: 'Olha só, calibrando o Design System com a Beatriz Santos! Foi daquela parceria que saiu metade da identidade visual do meu portfólio.',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 10,
        text: 'Valorizar colaboração entre engenharia e design já te coloca na frente de 90% dos recrutadores que passam por aqui, {playerName}.',
      },
    ],
    bossFinalNote: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 1,
        text: 'Aquele guardanapo da cantina ainda existe?! Confesso que fiquei nostálgico agora, {playerName}.',
      },
    ],
    turnIn: [
      {
        speakerType: 'npc',
        speakerId: 'bia',
        speakerName: 'Beatriz Santos',
        text: 'UAAAU, 3 DE 3 IMPECÁVEIS, {playerName}!! Toma aqui o Overclock Criativo e o Artefato Lendário completo — arrasa lá na sala do Janyel!',
      },
    ],
    turnInMvp: [
      {
        speakerType: 'npc',
        speakerId: 'bia',
        speakerName: 'Beatriz Santos',
        text: 'Ficou super estiloso, {playerName}! Duas de três etapas deram certo — você leva o Overclock Criativo e um Artefato MVP pronto para produção!',
      },
    ],
    turnInPrototype: [
      {
        speakerType: 'npc',
        speakerId: 'bia',
        speakerName: 'Beatriz Santos',
        text: 'Poxa, só 1 etapa fechou redondinha... Mas um bom wireframe já ajuda! Toma a passiva de inspiração e um Protótipo criativo, {playerName}!',
      },
    ],
    turnInFailed: [
      {
        speakerType: 'npc',
        speakerId: 'bia',
        speakerName: 'Beatriz Santos',
        text: 'Ai não... perdemos as 3 etapas e o arquivo corrompeu de vez, {playerName}. Sem artefato hoje, mas não desiste da entrevista!',
      },
    ],
  },

  espectro: {
    intro: [
      {
        speakerType: 'npc',
        speakerId: 'espectro',
        speakerName: 'Espectro',
        text: 'Escute meu aviso antes de subir: não cometa o mesmo erro que eu cometi em 2019, quando achei que seria "só uma conversa rápida de alinhamento".',
      },
      {
        speakerType: 'npc',
        speakerId: 'espectro',
        speakerName: 'Espectro',
        text: 'Destranquei a Sala de Reunião Pequena no canto inferior direito. Siga meus 3 ecos: 1) escute o sussurro na Copa Express; 2) examine meu Crachá Antigo na mesa redonda; 3) transcreva a Ata Perdida no aparador.',
      },
      {
        speakerType: 'npc',
        speakerId: 'espectro',
        speakerName: 'Espectro',
        text: 'Cada eco restaurado fortalece sua relíquia (Protótipo → MVP → Lendária) e desperta o Eco do Passado...',
        choices: [
          {
            label: '"Vou estudar os segredos arcanos do passado." (+Magia)',
            affinityBoost: 'magic',
          },
          {
            label: '"Nada de fantasmas vai me impedir de encarar de frente." (+Melee)',
            affinityBoost: 'melee',
          },
        ],
      },
    ],
    inProgress: [
      {
        speakerType: 'npc',
        speakerId: 'espectro',
        speakerName: 'Espectro',
        text: 'Os três ecos aguardam, {playerName}: Copa Express → Mesa da Reunião Pequena → Aparador selado...',
      },
    ],
    bossAppearance: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 7,
        text: 'Aquele crachá... Ele prometeu feedback em 3 dias úteis e nunca mais respondeu o e-mail. A ironia é que acabou preso no próprio limbo.',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 9,
        text: 'Espero que você trate processos seletivos com muito mais respeito e transparência do que ele, {playerName}.',
      },
    ],
    bossFinalNote: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 4,
        text: 'Transcrever a ata inteira para encerrar o ciclo de 2019... Isso exige caráter, {playerName}. Respeito isso.',
      },
    ],
    turnIn: [
      {
        speakerType: 'npc',
        speakerId: 'espectro',
        speakerName: 'Espectro',
        text: 'Os três ecos foram selados em paz... Receba o Eco do Passado completo e esta Relíquia Lendária Espectral. Que ela te mantenha de pé diante do Limit Break dele!',
      },
    ],
    turnInMvp: [
      {
        speakerType: 'npc',
        speakerId: 'espectro',
        speakerName: 'Espectro',
        text: 'Dois dos três ecos responderam ao seu chamado, {playerName}... Leve o Eco do Passado e uma Relíquia MVP com a bênção do legado intacta.',
      },
    ],
    turnInPrototype: [
      {
        speakerType: 'npc',
        speakerId: 'espectro',
        speakerName: 'Espectro',
        text: 'Apenas um eco sobreviveu à névoa, {playerName}... Leve este Protótipo espectral e a passiva Memória do Legado para evitar um golpe fatal.',
      },
    ],
    turnInFailed: [
      {
        speakerType: 'npc',
        speakerId: 'espectro',
        speakerName: 'Espectro',
        text: 'Silêncio absoluto nas três etapas... O ciclo não se fechou, {playerName}, e a sombra na sala do candidato ficou ainda mais densa.',
      },
    ],
  },

  cida: {
    intro: [
      {
        speakerType: 'npc',
        speakerId: 'cida',
        speakerName: 'Dona Cida',
        text: 'Olhando bem, você está com cara de quem saiu direto de três reuniões seguidas sem tomar um cafezinho decente — assim ninguém aguenta entrevista técnica!',
      },
      {
        speakerType: 'npc',
        speakerId: 'cida',
        speakerName: 'Dona Cida',
        text: 'Abri a Cantina Principal lá em cima! Vamos fazer nosso ritual em 3 passinhos: 1) separe os grãos especiais na Copa Express; 2) prepare o Blend Sagrado na bancada da Cantina; 3) sirva o pão de queijo quentinho na mesa!',
      },
      {
        speakerType: 'npc',
        speakerId: 'cida',
        speakerName: 'Dona Cida',
        text: 'Se acertar 2 já ganha a Pausa pro Café e um MVP quentinho; com 3 de 3 eu te abençoo com o Artefato Lendário da cantina!',
        choices: [
          {
            label: '"Café é a magia mais antiga do universo corporativo!" (+Magia)',
            affinityBoost: 'magic',
          },
          {
            label: '"Com foco renovado, minha precisão vai às alturas." (+Distância)',
            affinityBoost: 'ranged',
          },
        ],
      },
    ],
    inProgress: [
      {
        speakerType: 'npc',
        speakerId: 'cida',
        speakerName: 'Dona Cida',
        text: 'Capricha no preparo, {playerName}: Grãos na Copa Express → Blend na Bancada da Cantina → Pão de Queijo na Mesa da Cantina!',
      },
    ],
    bossAppearance: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 10,
        text: 'Opa, preparando o blend sagrado da Dona Cida, {playerName}? Boa escolha — nem mesmo minhas magias do Vazio anulam o buff desse café.',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 1,
        text: 'Se puder levar uma xícara pra mim quando subir para a entrevista, prometo reconhecer o bom gosto.',
      },
    ],
    bossFinalNote: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 10,
        text: 'Cheiro de pão de queijo fresquinho chegando até a minha sala... Agora você tem a torcida do andar inteiro, {playerName}!',
      },
    ],
    turnIn: [
      {
        speakerType: 'npc',
        speakerId: 'cida',
        speakerName: 'Dona Cida',
        text: 'COISA MAIS LINDA, 3 DE 3 COM CARINHO, {playerName}! Leva a Pausa pro Café completa, o Artefato Lendário e um Pão de Queijo Encantado por conta da casa!',
      },
    ],
    turnInMvp: [
      {
        speakerType: 'npc',
        speakerId: 'cida',
        speakerName: 'Dona Cida',
        text: 'Ficou uma delícia, meu bem! Duas etapas certinhas garantem a Pausa pro Café, um Artefato MVP quentinho e um cafezinho extra na bolsa!',
      },
    ],
    turnInPrototype: [
      {
        speakerType: 'npc',
        speakerId: 'cida',
        speakerName: 'Dona Cida',
        text: 'Saiu meio apressadinho (1/3), mas ainda aquece a alma! Toma a passiva da cantina, um Protótipo térmico e um café coado por conta da casa!',
      },
    ],
    turnInFailed: [
      {
        speakerType: 'npc',
        speakerId: 'cida',
        speakerName: 'Dona Cida',
        text: 'Ih, meu bem, queimou nas 3 etapas! Hoje a cozinha não colaborou... mas respira fundo e passa na loja antes de subir, tá?',
      },
    ],
  },
};

// ----------------------------------------------------------------------------
// 4. GATILHOS DE COMBATE (PRÉ-BATALHA POR ARTEFATOS + IN-BATTLE BARKS)
// ----------------------------------------------------------------------------
export const PRE_BATTLE_DIALOGUES: Record<0 | 1 | 2 | 3, DialogueLine[]> = {
  0: [
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 5,
      text: 'Sério mesmo, {playerName}? Zero artefatos, nenhuma conversa concluída com o time... Você realmente decidiu me entrevistar no escuro?',
    },
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 9,
      text: 'Tudo bem. Se quer enfrentar um Fullstack Sênior a 100% da capacidade sem preparo, não vou segurar nenhum golpe. Comece a entrevista!',
    },
  ],
  1: [
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 2,
      text: 'Apenas um artefato, {playerName}? Você ouviu só uma fração da história — ainda está subestimando a profundidade da minha stack.',
    },
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 11,
      text: '85% do meu poder ainda vai exigir perfeição técnica de você. Mostre o que sabe!',
    },
  ],
  2: [
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 1,
      text: 'Dois artefatos e ótima leitura do escritório, {playerName}. Você fez a lição de casa de verdade.',
    },
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 11,
      text: 'Isso sim merece uma entrevista de alto nível. Vamos testar sua estratégia frente a frente!',
    },
  ],
  3: [
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 6,
      text: 'Três artefatos?! Você conquistou a confiança de todos no andar, {playerName}!',
    },
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 10,
      text: 'Faz tempo que não vejo um recrutador tão preparado. Mesmo com vantagem sua, vou honrar essa entrevista com tudo que tenho!',
    },
  ],
};

export const BOSS_RERUN_PRE_BATTLE_LINES: Record<'victory' | 'defeat' | 'neutral', DialogueLine> = {
  victory: {
    speakerType: 'boss',
    speakerName: 'Janyel Lima',
    bossExpression: 10,
    text: 'Você já me venceu em um ciclo anterior, {playerName} — mas cada nova run traz outra equipe e outro ritmo. Vamos ver se mantém a coroa!',
  },
  defeat: {
    speakerType: 'boss',
    speakerName: 'Janyel Lima',
    bossExpression: 11,
    text: 'Lembro bem da sua última entrevista, {playerName}. Você voltou em uma nova run com outra equipe — hora de provar que aprendeu com cada turno.',
  },
  neutral: {
    speakerType: 'boss',
    speakerName: 'Janyel Lima',
    bossExpression: 1,
    text: 'De volta à minha sala em mais um ciclo da Orion Corp, {playerName}. Vamos avaliar essa sua nova build!',
  },
};

export const BOSS_REMATCH_DIALOGUES: {
  secondAttempt: DialogueLine[];
  repeatAttempt: DialogueLine[];
} = {
  secondAttempt: [
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 1,
      text: 'Revanche com a mesma build da run atual, {playerName}? Gosto dessa postura — em engenharia a gente também não joga o projeto fora no primeiro erro, a gente ajusta a estratégia!',
    },
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 11,
      text: 'Suas specs e artefatos continuam na mesa, mas agora você já conhece meus padrões de ataque e o Docker Shield. Mostre sua leitura de combate — rodada de revanche liberada!',
    },
  ],
  repeatAttempt: [
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 6,
      text: 'Mais uma revanche na mesma run, {playerName}?! Persistência de nível sênior! Cada iteração te deixa mais perto de quebrar minha defesa.',
    },
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 9,
      text: 'Sem misericórdia de nenhum lado: mesmas specs, pressão total e foco absoluto. Se vencer agora, vai ser uma virada memorável — vamos lá!',
    },
  ],
};

export const COMBAT_TRIGGERS: Record<
  'bossHalfHp' | 'bossLimitReady' | 'playerLowHp' | 'playerLimitUsed',
  { expression: BossExpression; quote: string }
> = {
  bossHalfHp: {
    expression: 11,
    quote: 'Impressionante, {playerName}! Você realmente leu minha arquitetura — hora de subir o nível técnico!',
  },
  bossLimitReady: {
    expression: 8,
    quote: 'Pressão máxima! Prepare-se para o Deploy em Sexta-Feira às 18h!',
  },
  playerLowHp: {
    expression: 9,
    quote: 'Está ficando sem fôlego, {playerName}? Uma pausa pro café ou defesa tática agora seria sábia.',
  },
  playerLimitUsed: {
    expression: 6,
    quote: 'Que contraproposta absurda! Essa pergunta acertou direto no núcleo!',
  },
};

// ----------------------------------------------------------------------------
// 5. TODOS OS 5 FINAIS COMPLETOS (DERROTA + VITÓRIAS 0, 1, 2 E 3 ARTEFATOS)
// ----------------------------------------------------------------------------
export interface EndingScenario {
  type: EndingType;
  title: string;
  subtitle: string;
  recruiterRank: string;
  badgeColor: string;
  dialogue: DialogueLine[];
  dossierSummary: string;
}

export const ENDINGS: Record<EndingType, EndingScenario> = {
  defeat: {
    type: 'defeat',
    title: 'Entrevista Reprovada — Overload Técnico',
    subtitle: 'O candidato assumiu o controle da sala',
    recruiterRank: 'Rank C — Em Treinamento',
    badgeColor: '#ef4444',
    dialogue: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 7,
        text: 'Parece que a entrevista terminou antes do previsto, {playerName}. Sem repertório ou preparo adequado, até as melhores vagas escorrem pelos dedos.',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 0,
        text: 'Mas não desanime: explore melhor o andar, reúna artefatos e Bênçãos ou visite a loja antes da revanche. Estarei esperando.',
      },
    ],
    dossierSummary:
      'Dica: Complete as 3 etapas das quests dos NPCs no andar para forjar MVPs ou Lendários, purifique eventuais Maldições e reduza a força do Boss.',
  },

  'victory-0': {
    type: 'victory-0',
    title: 'FINAL SECRETO: Lenda Absoluta do Tech Recruiting',
    subtitle: 'Vitória com 0 Artefatos contra 100% do poder do Boss!',
    recruiterRank: 'Rank SSS — Mito Corporativo',
    badgeColor: '#f59e0b',
    dialogue: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 6,
        text: 'Inacreditável... Você me derrotou a 100% do meu poder SEM UM ÚNICO ARTEFATO?!',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 10,
        text: '{playerName}, esquece o processo padrão — me passa o contrato agora mesmo! Trabalhar ao lado de alguém com esse nível de domínio e sangue-frio é um privilégio.',
      },
    ],
    dossierSummary:
      'Feito histórico desbloqueado! Você venceu o modo impossível (0 artefatos) e garantiu contratação imediata com prioridade máxima no Dossiê de Janyel Lima.',
  },

  'victory-1': {
    type: 'victory-1',
    title: 'Vitória no Limite — Proposta de Alto Risco',
    subtitle: 'Superou 85% do poder do Boss com apenas 1 Artefato',
    recruiterRank: 'Rank S — Headhunter Destemido',
    badgeColor: '#a855f7',
    dialogue: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 4,
        text: 'Uau... com apenas um artefato e tanta pressão, eu achei que você não aguentaria até o final, {playerName}.',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 10,
        text: 'Você provou resiliência e raciocínio rápido sob fogo cruzado. Aceito avançar para a proposta oficial — vamos construir algo grande!',
      },
    ],
    dossierSummary:
      'Vitória de alto mérito técnico! Mesmo com recursos reduzidos, você manteve a estratégia firme e conquistou o respeito total de Janyel Lima.',
  },

  'victory-2': {
    type: 'victory-2',
    title: 'Contratação Ideal — Match Técnico Perfeito',
    subtitle: 'Vitória equilibrada com 2 Artefatos da Run',
    recruiterRank: 'Rank S+ — Estrategista de Talentos',
    badgeColor: '#00ffff',
    dialogue: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 1,
        text: 'Uma entrevista memorável, {playerName}. Perguntas precisas, respeito ao histórico técnico e estratégia impecável.',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 10,
        text: 'É exatamente esse tipo de ambiente de engenharia que eu procuro. Pode emitir a carta-proposta — estou dentro!',
      },
    ],
    dossierSummary:
      'Equilíbrio exemplar entre investigação, preparo e execução em combate. O Dossiê de Contratação de Janyel Lima está pronto para envio imediato.',
  },

  'victory-3': {
    type: 'victory-3',
    title: 'Contratação Unânime — Consenso Absoluto da Orion Corp',
    subtitle: 'Vitória completa com todos os 3 Artefatos da Run',
    recruiterRank: 'Rank SS — Arquiteto de Carreiras',
    badgeColor: '#34d399',
    dialogue: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 10,
        text: '{playerName}, você não apenas analisou meu currículo — você ouviu cada pessoa do escritório, conectou os pontos e montou uma estratégia digna de campeão.',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 1,
        text: 'Com esse nível de alinhamento cultural e técnico, nem preciso pensar duas vezes. Vamos fechar essa contratação hoje mesmo!',
      },
    ],
    dossierSummary:
      'Aprovação unânime! Você concluiu todas as 3 questlines da run, desbloqueou sinergia total de equipamentos e garantiu o Dossiê Completo de Contratação.',
  },
};

// ----------------------------------------------------------------------------
// 6. ABORDAGENS D20 POR SUB-OBJETIVO (3 ETAPAS × 3 OPÇÕES ATK/MAG/SPD POR NPC)
// ----------------------------------------------------------------------------
export const FAILED_QUEST_BOSS_ENTRY_LINE: DialogueLine = {
  speakerType: 'boss',
  speakerName: 'Janyel Lima',
  bossExpression: 2,
  text: 'Você deixou alguns problemas mal resolvidos lá fora... vamos ver se compensa em combate.',
};

export interface StepApproachPack {
  stepTitle: string;
  prompt: string;
  options: [QuestApproachOption, QuestApproachOption, QuestApproachOption];
  successText: string;
  failText: string;
}

export interface NpcOutcomeScript {
  impressBossLabel: string;
  partialChoiceLabel: string;
  failChoiceLabel: string;
  approaches: [QuestApproachOption, QuestApproachOption, QuestApproachOption];
  stepPacks: [StepApproachPack, StepApproachPack, StepApproachPack];
  partialSummary: string;
  mvpSummary: string;
  failSummary: string;
  partialDialogue: DialogueLine[];
  failDialogue: DialogueLine[];
  failBossExpression: BossExpression;
}

export const NPC_QUEST_OUTCOME_SCRIPTS: Record<NpcId, NpcOutcomeScript> = {
  kael: {
    impressBossLabel: 'Criar snapshot completo antes de calibrar os Cristais (+50 G se concluir 3/3)',
    partialChoiceLabel: 'Entrega Parcial (1/3)',
    failChoiceLabel: 'Falha Total (0/3)',
    approaches: [
      {
        id: 'kael-s1-atk',
        label: 'Abrir a gaveta blindada do balcão na força física para recuperar o manifesto',
        styleTag: 'Força · ATK',
        statKey: 'atk',
        dc: 12,
        affinityBoost: 'melee',
      },
      {
        id: 'kael-s1-mag',
        label: 'Decifrar a chave criptográfica do manifesto com sintonia arcana',
        styleTag: 'Arcana · MAG',
        statKey: 'mag',
        dc: 12,
        affinityBoost: 'magic',
      },
      {
        id: 'kael-s1-spd',
        label: 'Interceptar o log de remessa no terminal antes do timeout automático',
        styleTag: 'Ágil · SPD',
        statKey: 'spd',
        dc: 12,
        affinityBoost: 'ranged',
      },
    ],
    stepPacks: [
      {
        stepTitle: 'Etapa 1/3 · Manifesto do Balcão',
        prompt: 'O terminal da recepção guarda a rota exata dos Cristais de Cache. Como extrair o manifesto?',
        options: [
          { id: 'kael-s1-atk', label: 'Forçar a trava física do console de remessas', styleTag: 'ATK', statKey: 'atk', dc: 12, affinityBoost: 'melee' },
          { id: 'kael-s1-mag', label: 'Decifrar o hash rúnico do banco de inventário', styleTag: 'MAG', statKey: 'mag', dc: 12, affinityBoost: 'magic' },
          { id: 'kael-s1-spd', label: 'Capturar o manifesto antes da rotação de sessão', styleTag: 'SPD', statKey: 'spd', dc: 12, affinityBoost: 'ranged' },
        ],
        successText: 'Manifesto recuperado! Você localizou o rack exato na Sala de Servidores.',
        failText: 'O console bloqueou a consulta — você terá que buscar os cristais às cegas na Sala de Servidores.',
      },
      {
        stepTitle: 'Etapa 2/3 · Extração na Sala de Servidores',
        prompt: 'Os Cristais de Mana pulsam forte dentro do rack principal! Escolha como extraí-los:',
        options: [
          { id: 'kael-s2-atk', label: 'Desencaixar o módulo refrigerado com firmeza e precisão bruta', styleTag: 'ATK', statKey: 'atk', dc: 13, affinityBoost: 'melee' },
          { id: 'kael-s2-mag', label: 'Fazer hot-swap com snapshot arcano do Redis (+Bônus Boss)', styleTag: 'MAG · +50 G', statKey: 'mag', dc: 14, impressesBossOnSuccess: true, affinityBoost: 'magic' },
          { id: 'kael-s2-spd', label: 'Trocar os cristais em milissegundos sem perder pacotes', styleTag: 'SPD', statKey: 'spd', dc: 13, affinityBoost: 'ranged' },
        ],
        successText: 'Cristais extraídos com 100% de carga estável! Agora sintonize-os na Estação de Rede do Open Space.',
        failText: 'Uma descarga estática rachou um dos cristais! Restam apenas a etapa de calibragem para salvar a forja.',
      },
      {
        stepTitle: 'Etapa 3/3 · Calibragem no Open Space',
        prompt: 'Conecte os cristais à Estação de Rede Leste para selar a potência máxima:',
        options: [
          { id: 'kael-s3-atk', label: 'Acoplar manualmente o estabilizador pesado de tensão', styleTag: 'ATK', statKey: 'atk', dc: 13, affinityBoost: 'melee' },
          { id: 'kael-s3-mag', label: 'Sintonizar os cristais na frequência de Dual Cast', styleTag: 'MAG', statKey: 'mag', dc: 13, affinityBoost: 'magic' },
          { id: 'kael-s3-spd', label: 'Sincronizar o clock de latência zero no pulso exato', styleTag: 'SPD', statKey: 'spd', dc: 13, affinityBoost: 'ranged' },
        ],
        successText: 'Frequência calibrada com perfeição! Volte a Kael para receber sua recompensa!',
        failText: 'A calibragem oscilou no último segundo! Retorne a Kael para ver o que foi possível forjar.',
      },
    ],
    partialSummary: '1/3 etapas aprovadas — Kael forjou um Protótipo de cache.',
    mvpSummary: '2/3 etapas aprovadas — Kael forjou um Artefato MVP de alta eficiência.',
    failSummary: '0/3 etapas aprovadas — os cristais colapsaram no servidor.',
    failBossExpression: 2,
    partialDialogue: [
      {
        speakerType: 'npc',
        speakerId: 'kael',
        speakerName: 'Kael',
        text: 'Conseguimos salvar 1 etapa só, {playerName}... monto um Protótipo com a passiva pra você.',
      },
    ],
    failDialogue: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 2,
        text: 'Mexer em cache de produção sem estabilidade deu exatamente o que eu esperava.',
      },
    ],
  },

  henrique: {
    impressBossLabel: 'Executar auditoria completa e zero regressão (+50 G se concluir 3/3)',
    partialChoiceLabel: 'Entrega Parcial (1/3)',
    failChoiceLabel: 'Falha Total (0/3)',
    approaches: [
      { id: 'hen-s1-atk', label: 'Revisar os módulos críticos na marra', styleTag: 'ATK', statKey: 'atk', dc: 12, affinityBoost: 'melee' },
      { id: 'hen-s1-mag', label: 'Mapear o grafo de dependências arcanas', styleTag: 'MAG', statKey: 'mag', dc: 12, affinityBoost: 'magic' },
      { id: 'hen-s1-spd', label: 'Cruzar os logs históricos em tempo recorde', styleTag: 'SPD', statKey: 'spd', dc: 12, affinityBoost: 'ranged' },
    ],
    stepPacks: [
      {
        stepTitle: 'Etapa 1/3 · Documentação do Monolito',
        prompt: 'A estante do Escritório Esquerdo guarda os diagramas originais do sistema legado:',
        options: [
          { id: 'hen-s1-atk', label: 'Desmontar a pilha de pastas pesadas e achar o diagrama raiz', styleTag: 'ATK', statKey: 'atk', dc: 12, affinityBoost: 'melee' },
          { id: 'hen-s1-mag', label: 'Interpretar a arquitetura de microsserviços anotada à margem', styleTag: 'MAG', statKey: 'mag', dc: 12, affinityBoost: 'magic' },
          { id: 'hen-s1-spd', label: 'Catalogar rapidamente os pontos de falha antes da próxima call', styleTag: 'SPD', statKey: 'spd', dc: 12, affinityBoost: 'ranged' },
        ],
        successText: 'Documentação mapeada! Agora siga para o Terminal do Repositório Legado na Ilha Oeste.',
        failText: 'Algumas páginas estavam rasuradas — siga para a Ilha Oeste para tentar auditar direto no código.',
      },
      {
        stepTitle: 'Etapa 2/3 · Commit Histórico de Janyel',
        prompt: 'Um Pull Request de 1.800 linhas brilha no terminal. Como validar sua solidez?',
        options: [
          { id: 'hen-s2-atk', label: 'Executar stress-test pesado validando cada contrato (+Bônus Boss)', styleTag: 'ATK · +50 G', statKey: 'atk', dc: 14, impressesBossOnSuccess: true, affinityBoost: 'melee' },
          { id: 'hen-s2-mag', label: 'Analisar a pureza das abstrações e tipagem estrita', styleTag: 'MAG', statKey: 'mag', dc: 13, affinityBoost: 'magic' },
          { id: 'hen-s2-spd', label: 'Percorrer o diff linha por linha com leitura dinâmica', styleTag: 'SPD', statKey: 'spd', dc: 13, affinityBoost: 'ranged' },
        ],
        successText: 'Zero regressões encontradas no PR histórico! Agora valide o Benchmark na Ilha Leste.',
        failText: 'Um mock antigo travou a revisão local — avance para a Ilha Leste para o teste de carga.',
      },
      {
        stepTitle: 'Etapa 3/3 · Benchmark & Pipeline de Produção',
        prompt: 'A estação de stress-test mede a performance final da refatoração:',
        options: [
          { id: 'hen-s3-atk', label: 'Subir 10 mil requisições simultâneas e segurar a carga no braço', styleTag: 'ATK', statKey: 'atk', dc: 13, affinityBoost: 'melee' },
          { id: 'hen-s3-mag', label: 'Otimizar o garbage collector e o pool de conexões', styleTag: 'MAG', statKey: 'mag', dc: 13, affinityBoost: 'magic' },
          { id: 'hen-s3-spd', label: 'Acertar o rollback preventivo caso a latência oscile', styleTag: 'SPD', statKey: 'spd', dc: 13, affinityBoost: 'ranged' },
        ],
        successText: 'Pipeline 100% verde e latência mínima comprovada! Retorne a Eirik Leemer!',
        failText: 'O benchmark estourou o timeout no final! Volte a Eirik Leemer para consolidar o resultado.',
      },
    ],
    partialSummary: '1/3 etapas aprovadas — Eirik Leemer entregou um Protótipo técnico.',
    mvpSummary: '2/3 etapas aprovadas — Eirik Leemer liberou um Artefato MVP sólido.',
    failSummary: '0/3 etapas aprovadas — a auditoria técnica falhou completamente.',
    failBossExpression: 7,
    partialDialogue: [
      {
        speakerType: 'npc',
        speakerId: 'henrique',
        speakerName: 'Eirik Leemer',
        text: 'Conseguiu fechar só 1 etapa, {playerName}. Fica com esse Protótipo e a passiva pra ajudar.',
      },
    ],
    failDialogue: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 7,
        text: 'Deixar a main vermelha na sexta-feira? Vamos conversar seriamente na minha sala.',
      },
    ],
  },

  valdir: {
    impressBossLabel: 'Cruzar logs reais com ROI executivo (+50 G se concluir 3/3)',
    partialChoiceLabel: 'Entrega Parcial (1/3)',
    failChoiceLabel: 'Falha Total (0/3)',
    approaches: [
      { id: 'val-s1-atk', label: 'Impor rigor na checagem de compliance', styleTag: 'ATK', statKey: 'atk', dc: 12, affinityBoost: 'melee' },
      { id: 'val-s1-mag', label: 'Auditar fórmulas financeiras ocultas', styleTag: 'MAG', statKey: 'mag', dc: 12, affinityBoost: 'magic' },
      { id: 'val-s1-spd', label: 'Validar carimbos e SLAs em velocidade executiva', styleTag: 'SPD', statKey: 'spd', dc: 12, affinityBoost: 'ranged' },
    ],
    stepPacks: [
      {
        stepTitle: 'Etapa 1/3 · Protocolo de Compliance',
        prompt: 'O Livro de Auditoria no balcão da Recepção exige assinatura e validação prévia:',
        options: [
          { id: 'val-s1-atk', label: 'Assumir postura executiva firme e destravar a pasta selada', styleTag: 'ATK', statKey: 'atk', dc: 12, affinityBoost: 'melee' },
          { id: 'val-s1-mag', label: 'Conferir a consistência algébrica dos centros de custo', styleTag: 'MAG', statKey: 'mag', dc: 12, affinityBoost: 'magic' },
          { id: 'val-s1-spd', label: 'Cruzar rapidamente assinaturas e prazos de SLA', styleTag: 'SPD', statKey: 'spd', dc: 12, affinityBoost: 'ranged' },
        ],
        successText: 'Compliance aprovado! Agora suba à Sala Executiva para auditar o Dossiê de Métricas.',
        failText: 'Faltou um carimbo no livro — siga para a Sala Executiva e tente recuperar no Dossiê.',
      },
      {
        stepTitle: 'Etapa 2/3 · Dossiê de Métricas do Conselho',
        prompt: 'Sobre a mesa da Sala Executiva estão os relatórios de ROI e Lean Six Sigma:',
        options: [
          { id: 'val-s2-atk', label: 'Defender o impacto de entrega com assertividade executiva', styleTag: 'ATK', statKey: 'atk', dc: 13, affinityBoost: 'melee' },
          { id: 'val-s2-mag', label: 'Cruzar logs reais de produção com ROI em tempo real (+Bônus Boss)', styleTag: 'MAG · +50 G', statKey: 'mag', dc: 14, impressesBossOnSuccess: true, affinityBoost: 'magic' },
          { id: 'val-s2-spd', label: 'Sintetizar 40 páginas de indicadores em 3 KPIs cirúrgicos', styleTag: 'SPD', statKey: 'spd', dc: 13, affinityBoost: 'ranged' },
        ],
        successText: 'ROI de -42% em latência comprovado! Agora aprove o parecer no Painel de Metas da Credenza.',
        failText: 'Um gráfico de custo ficou divergente — vá até a Credenza da Sala Executiva para a última etapa.',
      },
      {
        stepTitle: 'Etapa 3/3 · Painel de Metas da Diretoria',
        prompt: 'O painel na Credenza aguarda o parecer final de aprovação da vaga:',
        options: [
          { id: 'val-s3-atk', label: 'Bater o martelo executivo defendendo a contratação sênior', styleTag: 'ATK', statKey: 'atk', dc: 13, affinityBoost: 'melee' },
          { id: 'val-s3-mag', label: 'Projetar o retorno arcano de 12 meses nos dashboards', styleTag: 'MAG', statKey: 'mag', dc: 13, affinityBoost: 'magic' },
          { id: 'val-s3-spd', label: 'Fechar o parecer antes do encerramento do pregão interno', styleTag: 'SPD', statKey: 'spd', dc: 13, affinityBoost: 'ranged' },
        ],
        successText: 'Parecer executivo aprovado! Volte a Norberto Rosa para receber sua recompensa!',
        failText: 'O conselho pediu revisão no parecer! Retorne a Norberto Rosa para encerrar a auditoria.',
      },
    ],
    partialSummary: '1/3 etapas aprovadas — Norberto Rosa liberou um Protótipo executivo.',
    mvpSummary: '2/3 etapas aprovadas — Norberto Rosa aprovou um Artefato MVP executivo.',
    failSummary: '0/3 etapas aprovadas — o conselho reprovou a auditoria.',
    failBossExpression: 3,
    partialDialogue: [
      {
        speakerType: 'npc',
        speakerId: 'valdir',
        speakerName: 'Norberto Rosa',
        text: 'Faltou profundidade nos indicadores, {playerName}. Libero apenas um protótipo.',
      },
    ],
    failDialogue: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 3,
        text: 'Se é assim que você conduz uma auditoria de métricas, resolva isso na arena.',
      },
    ],
  },

  khajiit: {
    impressBossLabel: 'Executar a troca tripla de Elsweyr sem falhas (+50 G se concluir 3/3)',
    partialChoiceLabel: 'Entrega Parcial (1/3)',
    failChoiceLabel: 'Falha Total (0/3)',
    approaches: [
      { id: 'kha-s1-atk', label: 'Desemperrar a caixa de silício à força', styleTag: 'ATK', statKey: 'atk', dc: 12, affinityBoost: 'melee' },
      { id: 'kha-s1-mag', label: 'Testar a condutividade arcana dos cabos', styleTag: 'MAG', statKey: 'mag', dc: 12, affinityBoost: 'magic' },
      { id: 'kha-s1-spd', label: 'Extrair os cabos sem acionar o sensor', styleTag: 'SPD', statKey: 'spd', dc: 12, affinityBoost: 'ranged' },
    ],
    stepPacks: [
      {
        stepTitle: 'Etapa 1/3 · Cabos de Silício Raro',
        prompt: "Nos Arquivos do Open Space está escondida a caixa de fibra óptica de M'aiq, o Verdadeiro:",
        options: [
          { id: 'kha-s1-atk', label: 'Empurrar o arquivo metálico pesado para alcançar a caixa', styleTag: 'ATK', statKey: 'atk', dc: 12, affinityBoost: 'melee' },
          { id: 'kha-s1-mag', label: 'Detectar o pulso mágico dos cabos banhados a ouro', styleTag: 'MAG', statKey: 'mag', dc: 12, affinityBoost: 'magic' },
          { id: 'kha-s1-spd', label: 'Puxar o feixe de fibra com destreza felina', styleTag: 'SPD', statKey: 'spd', dc: 12, affinityBoost: 'ranged' },
        ],
        successText: 'Cabos de silício recuperados! Agora siga até a Impressora Rúnica 3D!',
        failText: 'Um cabo escapou para trás do arquivo — siga para a Impressora 3D tentar recuperar o cartucho.',
      },
      {
        stepTitle: 'Etapa 2/3 · Cartucho de Tinta Estelar',
        prompt: 'A Impressora Rúnica 3D está travada em alta temperatura com o cartucho lá dentro:',
        options: [
          { id: 'kha-s2-atk', label: 'Destravar a tampa mecânica com firmeza total', styleTag: 'ATK', statKey: 'atk', dc: 13, affinityBoost: 'melee' },
          { id: 'kha-s2-mag', label: 'Neutralizar o selo térmico com controle arcano', styleTag: 'MAG', statKey: 'mag', dc: 13, affinityBoost: 'magic' },
          { id: 'kha-s2-spd', label: 'Sacar o cartucho no intervalo de 0.3s do laser (+Bônus Boss)', styleTag: 'SPD · +50 G', statKey: 'spd', dc: 14, impressesBossOnSuccess: true, affinityBoost: 'ranged' },
        ],
        successText: 'Cartucho resgatado intacto! Leve-o à Copa Express para resfriar o núcleo!',
        failText: 'O laser chamuscou a borda do cartucho! Corra até a Copa Express para tentar estabilizá-lo.',
      },
      {
        stepTitle: 'Etapa 3/3 · Resfriamento na Copa Express',
        prompt: 'A bancada da Copa Express permite selar a tinta estelar antes que evapore:',
        options: [
          { id: 'kha-s3-atk', label: 'Comprimir a cápsula térmica até o travamento hermético', styleTag: 'ATK', statKey: 'atk', dc: 13, affinityBoost: 'melee' },
          { id: 'kha-s3-mag', label: 'Condensar o brilho estelar com feitiço de contenção', styleTag: 'MAG', statKey: 'mag', dc: 13, affinityBoost: 'magic' },
          { id: 'kha-s3-spd', label: 'Acoplar o cartucho no gelo seco em ritmo cirúrgico', styleTag: 'SPD', statKey: 'spd', dc: 13, affinityBoost: 'ranged' },
        ],
        successText: "Núcleo estabilizado com brilho perfeito! Volte a M'aiq, o Verdadeiro!",
        failText: "Parte da tinta evaporou na bancada! Retorne a M'aiq, o Verdadeiro para avaliar o resultado.",
      },
    ],
    partialSummary: "1/3 etapas aprovadas — M'aiq, o Verdadeiro entregou um Protótipo felino.",
    mvpSummary: "2/3 etapas aprovadas — M'aiq, o Verdadeiro forjou um Artefato MVP veloz.",
    failSummary: '0/3 etapas aprovadas — a tinta estelar se perdeu.',
    failBossExpression: 5,
    partialDialogue: [
      {
        speakerType: 'npc',
        speakerId: 'khajiit',
        speakerName: "M'aiq, o Verdadeiro",
        text: "M'aiq entrega este protótipo felino pela etapa concluída, {playerName}.",
      },
    ],
    failDialogue: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 5,
        text: "Perdeu a mão negociando com M'aiq, o Verdadeiro? Amador.",
      },
    ],
  },

  helena: {
    impressBossLabel: 'Sincronizar os 3 marcos da sprint em ritmo sustentável (+50 G se concluir 3/3)',
    partialChoiceLabel: 'Entrega Parcial (1/3)',
    failChoiceLabel: 'Falha Total (0/3)',
    approaches: [
      { id: 'hel-s1-atk', label: 'Desbloquear dependências na linha de frente', styleTag: 'ATK', statKey: 'atk', dc: 12, affinityBoost: 'melee' },
      { id: 'hel-s1-mag', label: 'Balancear capacidade técnica da squad', styleTag: 'MAG', statKey: 'mag', dc: 12, affinityBoost: 'magic' },
      { id: 'hel-s1-spd', label: 'Priorizar cards críticos sem estourar WIP', styleTag: 'SPD', statKey: 'spd', dc: 12, affinityBoost: 'ranged' },
    ],
    stepPacks: [
      {
        stepTitle: 'Etapa 1/3 · Backlog no Totem Central',
        prompt: 'O Totem de Daily do Open Space está lotado de cards bloqueados:',
        options: [
          { id: 'hel-s1-atk', label: 'Cortar tarefas irrelevantes com decisão firme de liderança', styleTag: 'ATK', statKey: 'atk', dc: 12, affinityBoost: 'melee' },
          { id: 'hel-s1-mag', label: 'Reorganizar a arquitetura das histórias interdependentes', styleTag: 'MAG', statKey: 'mag', dc: 12, affinityBoost: 'magic' },
          { id: 'hel-s1-spd', label: 'Ordenar o fluxo Kanban em ritmo ágil sem gargalos', styleTag: 'SPD', statKey: 'spd', dc: 12, affinityBoost: 'ranged' },
        ],
        successText: 'Backlog desbloqueado! Agora acesse o Quadro de Sprints na Sala Executiva.',
        failText: 'Um bloqueio externo ficou pendente — siga para o Quadro de Sprints na Sala Executiva.',
      },
      {
        stepTitle: 'Etapa 2/3 · Quadro de Sprints da Diretoria',
        prompt: 'Os gráficos de burndown mostram o ritmo real da equipe com Janyel:',
        options: [
          { id: 'hel-s2-atk', label: 'Sincronizar os 3 quadros em cadência sustentável (+Bônus Boss)', styleTag: 'ATK · +50 G', statKey: 'atk', dc: 14, impressesBossOnSuccess: true, affinityBoost: 'melee' },
          { id: 'hel-s2-mag', label: 'Modelar a previsibilidade probabilística das entregas', styleTag: 'MAG', statKey: 'mag', dc: 13, affinityBoost: 'magic' },
          { id: 'hel-s2-spd', label: 'Ajustar os ciclos curtos de feedback da squad', styleTag: 'SPD', statKey: 'spd', dc: 13, affinityBoost: 'ranged' },
        ],
        successText: 'Velocidade da sprint calibrada! Siga para a Retrospectiva no nicho norte da Sala Executiva.',
        failText: 'O burndown oscilou — avance para a Retrospectiva para tentar recuperar o ciclo.',
      },
      {
        stepTitle: 'Etapa 3/3 · Retrospectiva Executiva',
        prompt: 'Feche o plano de liderança combinando autonomia e foco técnico:',
        options: [
          { id: 'hel-s3-atk', label: 'Assumir compromisso direto pelos desafios da próxima entrega', styleTag: 'ATK', statKey: 'atk', dc: 13, affinityBoost: 'melee' },
          { id: 'hel-s3-mag', label: 'Documentar aprendizados arquiteturais para toda a empresa', styleTag: 'MAG', statKey: 'mag', dc: 13, affinityBoost: 'magic' },
          { id: 'hel-s3-spd', label: 'Definir ações rápidas e mensuráveis para a próxima sprint', styleTag: 'SPD', statKey: 'spd', dc: 13, affinityBoost: 'ranged' },
        ],
        successText: 'Plano de liderança consolidado! Volte para Nathys Silva receber sua recompensa!',
        failText: 'A retrospectiva terminou sem consenso! Retorne a Nathys Silva para encerrar a sprint.',
      },
    ],
    partialSummary: '1/3 etapas aprovadas — Nathys Silva entregou um Protótipo tático.',
    mvpSummary: '2/3 etapas aprovadas — Nathys Silva aprovou um Artefato MVP de liderança.',
    failSummary: '0/3 etapas aprovadas — a sprint estourou sem entrega.',
    failBossExpression: 7,
    partialDialogue: [
      {
        speakerType: 'npc',
        speakerId: 'helena',
        speakerName: 'Nathys Silva',
        text: 'Fechamos apenas 1 etapa válida, {playerName}. Leve este protótipo e a passiva.',
      },
    ],
    failDialogue: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 7,
        text: 'Esse modelo de gestão não fecha comigo. Boa sorte na entrevista.',
      },
    ],
  },

  bia: {
    impressBossLabel: 'Reconstruir a demo ao vivo valorizando UX e código (+50 G se concluir 3/3)',
    partialChoiceLabel: 'Entrega Parcial (1/3)',
    failChoiceLabel: 'Falha Total (0/3)',
    approaches: [
      { id: 'bia-s1-atk', label: 'Afastar o sofá pesado para alcançar o caderno', styleTag: 'ATK', statKey: 'atk', dc: 12, affinityBoost: 'melee' },
      { id: 'bia-s1-mag', label: 'Restaurar os arquivos do tablet com magia visual', styleTag: 'MAG', statKey: 'mag', dc: 12, affinityBoost: 'magic' },
      { id: 'bia-s1-spd', label: 'Resgatar o caderno antes que o café respingue', styleTag: 'SPD', statKey: 'spd', dc: 12, affinityBoost: 'ranged' },
    ],
    stepPacks: [
      {
        stepTitle: 'Etapa 1/3 · Caderno de Ideias do Lounge',
        prompt: 'O tablet e o caderno de Beatriz Santos estão quase escorregando sob o sofá do Lounge:',
        options: [
          { id: 'bia-s1-atk', label: 'Erguer o canto do sofá com firmeza e puxar o estojo inteiro', styleTag: 'ATK', statKey: 'atk', dc: 12, affinityBoost: 'melee' },
          { id: 'bia-s1-mag', label: 'Sincronizar o backup na nuvem antes de mover o tablet', styleTag: 'MAG', statKey: 'mag', dc: 12, affinityBoost: 'magic' },
          { id: 'bia-s1-spd', label: 'Pegar o caderno no reflexo antes de encostar na xícara', styleTag: 'SPD', statKey: 'spd', dc: 12, affinityBoost: 'ranged' },
        ],
        successText: 'Caderno resgatado sem um único arranhão! Agora calibre o Design System no Painel de TV do Lounge.',
        failText: 'Algumas folhas soltas se embaralharam — siga para o Painel de TV do Lounge para reconstruir a paleta.',
      },
      {
        stepTitle: 'Etapa 2/3 · Display de Design System',
        prompt: 'O Painel de TV do Lounge exibe tokens de cor, tipografia e animações de combate:',
        options: [
          { id: 'bia-s2-atk', label: 'Simplificar o layout cortando ruído visual sem piedade', styleTag: 'ATK', statKey: 'atk', dc: 13, affinityBoost: 'melee' },
          { id: 'bia-s2-mag', label: 'Reconstruir a demo ao vivo unindo UX e engenharia (+Bônus Boss)', styleTag: 'MAG · +50 G', statKey: 'mag', dc: 14, impressesBossOnSuccess: true, affinityBoost: 'magic' },
          { id: 'bia-s2-spd', label: 'Ajustar curvas de animação em 60fps com precisão ágil', styleTag: 'SPD', statKey: 'spd', dc: 13, affinityBoost: 'ranged' },
        ],
        successText: 'Design System calibrado e brilhando! Agora busque o Guardanapo com Esboço Final na Cantina!',
        failText: 'O contraste ficou desregulado no painel — siga para a Cantina Principal buscar o esboço original.',
      },
      {
        stepTitle: 'Etapa 3/3 · Guardanapo de Esboço na Cantina',
        prompt: 'Na mesa da Cantina Principal está o lendário guardanapo rabiscado por Beatriz Santos e Janyel:',
        options: [
          { id: 'bia-s3-atk', label: 'Proteger a mesa e plastificar o esboço com segurança', styleTag: 'ATK', statKey: 'atk', dc: 13, affinityBoost: 'melee' },
          { id: 'bia-s3-mag', label: 'Vetorizar o rabisco instantaneamente com foco arcano', styleTag: 'MAG', statKey: 'mag', dc: 13, affinityBoost: 'magic' },
          { id: 'bia-s3-spd', label: 'Capturar o guardanapo antes que a brisa da cantina leve', styleTag: 'SPD', statKey: 'spd', dc: 13, affinityBoost: 'ranged' },
        ],
        successText: 'Esboço lendário salvo! Volte para Beatriz Santos receber sua recompensa criativa!',
        failText: 'O guardanapo borrou na borda! Retorne a Beatriz Santos para ver o resultado final.',
      },
    ],
    partialSummary: '1/3 etapas aprovadas — Beatriz Santos montou um Protótipo criativo.',
    mvpSummary: '2/3 etapas aprovadas — Beatriz Santos finalizou um Artefato MVP estiloso.',
    failSummary: '0/3 etapas aprovadas — os arquivos criativos se perderam.',
    failBossExpression: 2,
    partialDialogue: [
      {
        speakerType: 'npc',
        speakerId: 'bia',
        speakerName: 'Beatriz Santos',
        text: 'Salvamos 1 etapa, {playerName}! Leva este protótipo criativo pra te ajudar!',
      },
    ],
    failDialogue: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 2,
        text: 'Desmerecer o histórico criativo do projeto não ajuda em nada. Nos vemos lá dentro.',
      },
    ],
  },

  espectro: {
    impressBossLabel: 'Selar os feedbacks de 2019 com transparência e respeito (+50 G se concluir 3/3)',
    partialChoiceLabel: 'Entrega Parcial (1/3)',
    failChoiceLabel: 'Falha Total (0/3)',
    approaches: [
      { id: 'esp-s1-atk', label: 'Romper o frio espectral com determinação', styleTag: 'ATK', statKey: 'atk', dc: 12, affinityBoost: 'melee' },
      { id: 'esp-s1-mag', label: 'Sintonizar o sussurro do passado', styleTag: 'MAG', statKey: 'mag', dc: 12, affinityBoost: 'magic' },
      { id: 'esp-s1-spd', label: 'Capturar o fragmento antes que dissipe', styleTag: 'SPD', statKey: 'spd', dc: 12, affinityBoost: 'ranged' },
    ],
    stepPacks: [
      {
        stepTitle: 'Etapa 1/3 · Sussurro na Copa Express',
        prompt: 'Uma névoa gelada flutua sobre a bancada da Copa Express sussurrando trechos da entrevista de 2019:',
        options: [
          { id: 'esp-s1-atk', label: 'Encarar a corrente gelada sem recuar até ouvir toda a frase', styleTag: 'ATK', statKey: 'atk', dc: 12, affinityBoost: 'melee' },
          { id: 'esp-s1-mag', label: 'Canalizar o eco astral para revelar o registro oculto', styleTag: 'MAG', statKey: 'mag', dc: 12, affinityBoost: 'magic' },
          { id: 'esp-s1-spd', label: 'Anotar cada palavra antes que a névoa evapore', styleTag: 'SPD', statKey: 'spd', dc: 12, affinityBoost: 'ranged' },
        ],
        successText: 'Primeiro eco capturado! Agora entre na Sala de Reunião Pequena e examine o Crachá Antigo.',
        failText: 'O sussurro se perdeu no ar — siga para a Sala de Reunião Pequena para buscar o Crachá.',
      },
      {
        stepTitle: 'Etapa 2/3 · Crachá Antigo de 2019',
        prompt: 'O crachá azulado sobre a mesa redonda pulsa com memórias de feedbacks não enviados:',
        options: [
          { id: 'esp-s2-atk', label: 'Segurar o crachá gélido firme e quebrar o bloqueio emocional', styleTag: 'ATK', statKey: 'atk', dc: 13, affinityBoost: 'melee' },
          { id: 'esp-s2-mag', label: 'Restaurar todos os feedbacks com respeito total (+Bônus Boss)', styleTag: 'MAG · +50 G', statKey: 'mag', dc: 14, impressesBossOnSuccess: true, affinityBoost: 'magic' },
          { id: 'esp-s2-spd', label: 'Extrair os dados magnéticos antes da descarga espectral', styleTag: 'SPD', statKey: 'spd', dc: 13, affinityBoost: 'ranged' },
        ],
        successText: 'Memória do crachá restaurada! Agora transcreva a Ata Perdida no Aparador da sala!',
        failText: 'O frio congelou a leitura magnética — tente recuperar a Ata Perdida no Aparador ao lado.',
      },
      {
        stepTitle: 'Etapa 3/3 · Ata da Entrevista Perdida',
        prompt: 'O arquivo selado no Aparador contém as contra-perguntas que derrubaram o antigo recrutador:',
        options: [
          { id: 'esp-s3-atk', label: 'Romper o lacre metálico antigo e assumir o legado', styleTag: 'ATK', statKey: 'atk', dc: 13, affinityBoost: 'melee' },
          { id: 'esp-s3-mag', label: 'Desfazer o encantamento de esquecimento sobre a ata', styleTag: 'MAG', statKey: 'mag', dc: 13, affinityBoost: 'magic' },
          { id: 'esp-s3-spd', label: 'Transcrever os pontos fracos do Boss em alta velocidade', styleTag: 'SPD', statKey: 'spd', dc: 13, affinityBoost: 'ranged' },
        ],
        successText: 'Ata transcrita e ciclo de 2019 encerrado! Volte ao Espectro!',
        failText: 'A tinta espectral desapareceu das páginas! Retorne ao Espectro para encerrar a missão.',
      },
    ],
    partialSummary: '1/3 etapas aprovadas — Espectro concedeu um Protótipo etéreo.',
    mvpSummary: '2/3 etapas aprovadas — Espectro forjou uma Relíquia MVP do legado.',
    failSummary: '0/3 etapas aprovadas — o ciclo de 2019 permaneceu quebrado.',
    failBossExpression: 7,
    partialDialogue: [
      {
        speakerType: 'npc',
        speakerId: 'espectro',
        speakerName: 'Espectro',
        text: 'Apenas um eco sobreviveu, {playerName}... leve este protótipo e a passiva.',
      },
    ],
    failDialogue: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 7,
        text: 'Até para um fantasma faltou retorno. Impressionante — pelo motivo errado.',
      },
    ],
  },

  cida: {
    impressBossLabel: 'Preparar o blend sagrado na temperatura perfeita com carinho (+50 G se concluir 3/3)',
    partialChoiceLabel: 'Entrega Parcial (1/3)',
    failChoiceLabel: 'Falha Total (0/3)',
    approaches: [
      { id: 'cid-s1-atk', label: 'Moer os grãos manualmente com vigor', styleTag: 'ATK', statKey: 'atk', dc: 12, affinityBoost: 'melee' },
      { id: 'cid-s1-mag', label: 'Sentir o aroma místico do lote certo', styleTag: 'MAG', statKey: 'mag', dc: 12, affinityBoost: 'magic' },
      { id: 'cid-s1-spd', label: 'Separar os grãos perfeitos no tempo exato', styleTag: 'SPD', statKey: 'spd', dc: 12, affinityBoost: 'ranged' },
    ],
    stepPacks: [
      {
        stepTitle: 'Etapa 1/3 · Grãos Especiais da Copa',
        prompt: 'No armário da Copa Express estão os potes secretos de grãos torrados de Dona Cida:',
        options: [
          { id: 'cid-s1-atk', label: 'Abrir o pote hermético pesado e moer os grãos no braço', styleTag: 'ATK', statKey: 'atk', dc: 12, affinityBoost: 'melee' },
          { id: 'cid-s1-mag', label: 'Identificar o lote encantado pelo brilho e aroma arcano', styleTag: 'MAG', statKey: 'mag', dc: 12, affinityBoost: 'magic' },
          { id: 'cid-s1-spd', label: 'Pesar a medida exata sem desperdiçar um único grão', styleTag: 'SPD', statKey: 'spd', dc: 12, affinityBoost: 'ranged' },
        ],
        successText: 'Grãos perfeitos separados! Agora vá até a Cantina Principal preparar o Blend Sagrado!',
        failText: 'Misturou um pouco de grão comum no pote — vá para a Cantina Principal caprichar na extração.',
      },
      {
        stepTitle: 'Etapa 2/3 · Extração do Blend Sagrado',
        prompt: 'A cafeteira lendária da Cantina Principal está pronta para a extração:',
        options: [
          { id: 'cid-s2-atk', label: 'Controlar a alavanca de pressão manual com mão firme', styleTag: 'ATK', statKey: 'atk', dc: 13, affinityBoost: 'melee' },
          { id: 'cid-s2-mag', label: 'Alcançar 93°C exatos com extração artesanal (+Bônus Boss)', styleTag: 'MAG · +50 G', statKey: 'mag', dc: 14, impressesBossOnSuccess: true, affinityBoost: 'magic' },
          { id: 'cid-s2-spd', label: 'Interromper o fluxo no segundo perfeito de cremosidade', styleTag: 'SPD', statKey: 'spd', dc: 13, affinityBoost: 'ranged' },
        ],
        successText: 'Aroma divino espalhado pelo andar! Agora sirva a bandeja de pão de queijo na mesa da Cantina!',
        failText: 'Passou uns segundinhos do ponto — capriche no pão de queijo na mesa da Cantina para compensar!',
      },
      {
        stepTitle: 'Etapa 3/3 · Bandeja de Pão de Queijo',
        prompt: 'A fornada quentinha acabou de sair — finalize o lanche lendário da equipe:',
        options: [
          { id: 'cid-s3-atk', label: 'Carregar a assadeira quente com firmeza até a mesa central', styleTag: 'ATK', statKey: 'atk', dc: 13, affinityBoost: 'melee' },
          { id: 'cid-s3-mag', label: 'Preservar o calor encantado cobrindo a bandeja no ponto certo', styleTag: 'MAG', statKey: 'mag', dc: 13, affinityBoost: 'magic' },
          { id: 'cid-s3-spd', label: 'Servir tudo quentinho antes que o queijo perca o ponto', styleTag: 'SPD', statKey: 'spd', dc: 13, affinityBoost: 'ranged' },
        ],
        successText: 'Mesa posta com café sagrado e pão de queijo divino! Volte para Dona Cida!',
        failText: 'O pão de queijo esfriou um pouquinho! Retorne a Dona Cida para ver sua recompensa.',
      },
    ],
    partialSummary: '1/3 etapas aprovadas — Dona Cida preparou um Protótipo térmico.',
    mvpSummary: '2/3 etapas aprovadas — Dona Cida abençoou um Artefato MVP da cantina.',
    failSummary: '0/3 etapas aprovadas — a fornada e o café queimaram.',
    failBossExpression: 4,
    partialDialogue: [
      {
        speakerType: 'npc',
        speakerId: 'cida',
        speakerName: 'Dona Cida',
        text: 'Ficou gostosinho, meu bem! Leva um protótipo térmico e um cafezinho por conta da casa.',
      },
    ],
    failDialogue: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 4,
        text: 'Queimar o café da Dona Cida... hoje não é o seu dia.',
      },
    ],
  },
};
