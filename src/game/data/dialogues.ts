// ============================================================================
// ROTEIRO COMPLETO — DESAFIO AO RECRUTADOR
// Inclui: Abertura, 8 Questlines com escolhas & aparições do Boss [0..11],
// Gatilhos de Combate e todos os 5 Finais (Derrota + Vitórias 0, 1, 2 e 3).
// ============================================================================

import type {
  BossExpression,
  DialogueLine,
  EndingType,
  NpcId,
  Quest,
} from '../types';

export function interpolateDialogue(text: string, playerName: string): string {
  const safeName = playerName.trim() || 'Recrutador';
  return text.replace(/\{playerName\}/g, safeName);
}

// ----------------------------------------------------------------------------
// 1. DEFINIÇÕES BASE DAS 8 QUESTS (USADAS PARA INICIALIZAR A RUN)
// ----------------------------------------------------------------------------
export const QUEST_TEMPLATES: Record<NpcId, Quest> = {
  kael: {
    id: 'quest-kael',
    npcId: 'kael',
    title: 'Cristais do Data Center',
    summary:
      'Entre na Sala de Servidores destrancada por Kael e colete os Cristais de Cache para recalibrar seus artefatos.',
    status: 'available',
    unlocksDoorId: 'door-server-room',
    bossTriggerStep: 'boss-kael-servers',
    objectives: [
      {
        id: 'obj-kael-collect',
        description: 'Coletar os Cristais de Mana da Rede na Sala de Servidores.',
        interactableId: 'obj-server-crystals',
        targetZoneId: 'server-room',
        completed: false,
      },
    ],
    rewardGold: 110,
    rewardSkillId: 'skill-dual-cast',
    rewardArtifactPoolIds: ['art-kael-staff', 'art-kael-gloves', 'art-kael-boots'],
  },
  henrique: {
    id: 'quest-henrique',
    npcId: 'henrique',
    title: 'Auditoria do Commit Lendário',
    summary:
      'Inspecione o Terminal do Repositório Legado no Open Space para confirmar o histórico técnico de Janyel.',
    status: 'available',
    bossTriggerStep: 'boss-henrique-repo',
    objectives: [
      {
        id: 'obj-henrique-repo',
        description: 'Inspecionar o Commit Histórico no Open Space.',
        interactableId: 'obj-legacy-repo',
        targetZoneId: 'open-space',
        completed: false,
      },
    ],
    rewardGold: 100,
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
      'Use a autorização do Sr. Valdir para acessar a Sala Executiva e auditar o Dossiê de Métricas do Conselho.',
    status: 'available',
    unlocksDoorId: 'door-executive-room',
    bossTriggerStep: 'boss-valdir-kpi',
    objectives: [
      {
        id: 'obj-valdir-dossier',
        description: 'Auditar o Dossiê de Métricas na Sala Executiva.',
        interactableId: 'obj-kpi-dossier',
        targetZoneId: 'executive-room',
        completed: false,
      },
    ],
    rewardGold: 120,
    rewardSkillId: 'skill-dual-wield',
    rewardArtifactPoolIds: ['art-valdir-blade', 'art-valdir-offhand', 'art-valdir-armor'],
  },
  khajiit: {
    id: 'quest-khajiit',
    npcId: 'khajiit',
    title: 'O Cartucho de Tinta Estelar',
    summary:
      "Recupere o componente raro preso na Impressora Rúnica 3D do Open Space para J'Zargo-Tech.",
    status: 'available',
    bossTriggerStep: 'boss-khajiit-printer',
    objectives: [
      {
        id: 'obj-khajiit-relic',
        description: 'Recuperar o Cartucho de Tinta Estelar na Impressora do Open Space.',
        interactableId: 'obj-khajiit-relic',
        targetZoneId: 'open-space',
        completed: false,
      },
    ],
    rewardGold: 115,
    rewardSkillId: 'skill-triple-arrow',
    rewardArtifactPoolIds: ['art-khajiit-bow', 'art-khajiit-accessory', 'art-khajiit-boots'],
  },
  helena: {
    id: 'quest-helena',
    npcId: 'helena',
    title: 'Ritmo da Sprint Perfeita',
    summary:
      'Acesse a Sala Executiva liberada por Helena e revise o Quadro de Sprint da Diretoria.',
    status: 'available',
    unlocksDoorId: 'door-executive-room',
    bossTriggerStep: 'boss-helena-sprint',
    objectives: [
      {
        id: 'obj-helena-board',
        description: 'Analisar a Velocidade das Sprints na Sala Executiva.',
        interactableId: 'obj-sprint-board',
        targetZoneId: 'executive-room',
        completed: false,
      },
    ],
    rewardGold: 105,
    rewardSkillId: 'skill-sprint-shout',
    rewardArtifactPoolIds: ['art-helena-sword', 'art-helena-armor', 'art-helena-boots'],
  },
  bia: {
    id: 'quest-bia',
    npcId: 'bia',
    title: 'O Protótipo do Lounge',
    summary:
      'Resgate o Caderno de Ideias que Bia esqueceu nos sofás do Lounge no Open Space.',
    status: 'available',
    unlocksDoorId: 'door-main-canteen',
    bossTriggerStep: 'boss-bia-lounge',
    objectives: [
      {
        id: 'obj-bia-sketch',
        description: 'Resgatar o Caderno de Ideias nos sofás do Lounge.',
        interactableId: 'obj-bia-sketchbook',
        targetZoneId: 'open-space',
        completed: false,
      },
    ],
    rewardGold: 100,
    rewardSkillId: 'skill-creative-overclock',
    rewardArtifactPoolIds: ['art-bia-bow', 'art-bia-gloves', 'art-bia-accessory'],
  },
  espectro: {
    id: 'quest-espectro',
    npcId: 'espectro',
    title: 'Memória da Entrevista de 2019',
    summary:
      'Destranque a Sala de Reunião Pequena com o selo do Espectro e examine o Crachá Antigo da Orion Corp.',
    status: 'available',
    unlocksDoorId: 'door-small-meeting',
    bossTriggerStep: 'boss-espectro-meeting',
    objectives: [
      {
        id: 'obj-espectro-badge',
        description: 'Examinar o Crachá Antigo na Sala de Reunião Pequena.',
        interactableId: 'obj-ghost-badge',
        targetZoneId: 'small-meeting',
        completed: false,
      },
    ],
    rewardGold: 115,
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
      'Entre na Cantina Principal aberta por Dona Cida e pegue a Garrafa Térmica de Café Sagrado.',
    status: 'available',
    unlocksDoorId: 'door-main-canteen',
    bossTriggerStep: 'boss-cida-canteen',
    objectives: [
      {
        id: 'obj-cida-coffee',
        description: 'Pegar a Garrafa Térmica de Café Sagrado na Cantina Principal.',
        interactableId: 'obj-special-coffee',
        targetZoneId: 'main-canteen',
        completed: false,
      },
    ],
    rewardGold: 100,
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
    speakerName: 'ORION CORP // SISTEMA',
    text: 'Bem-vindo à sede da Orion Corp, {playerName}. Sua missão hoje: conduzir a entrevista técnica definitiva com o candidato Fullstack Sênior Janyel Lima.',
  },
  {
    speakerType: 'boss',
    speakerName: 'Janyel Lima',
    bossExpression: 1, // Sorriso Confiante
    text: 'Ora, ora... então você é {playerName}. Já li a descrição da vaga duas vezes enquanto esperava na sala lá de cima.',
  },
  {
    speakerType: 'boss',
    speakerName: 'Janyel Lima',
    bossExpression: 0, // Neutro/Analítico
    text: 'Você pode subir direto para a minha sala no canto superior esquerdo agora mesmo — se tiver coragem. Ou pode conversar com as 3 pessoas presentes no andar para reunir evidências e artefatos.',
  },
  {
    speakerType: 'boss',
    speakerName: 'Janyel Lima',
    bossExpression: 5, // Entediado (mão no queixo)
    text: 'Só um aviso amigável: quanto menos preparado você chegar, menos paciência eu terei para perguntas genéricas. Nos vemos lá em cima.',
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
    text: 'Use WASD ou Setas (ou toque no mapa) para explorar. Pressione E ou clique nos NPCs para conversar, abrir quests e descobrir o que dizem uns sobre os outros!',
  },
];

// ----------------------------------------------------------------------------
// 3. DIÁLOGOS DAS 8 QUESTLINES + APARIÇÕES DO BOSS COM EXPRESSÕES [0..11]
// ----------------------------------------------------------------------------
export interface NpcQuestDialoguePack {
  intro: DialogueLine[];
  inProgress: DialogueLine[];
  bossAppearance: DialogueLine[];
  turnIn: DialogueLine[];
}

export const NPC_QUEST_DIALOGUES: Record<NpcId, NpcQuestDialoguePack> = {
  kael: {
    intro: [
      {
        speakerType: 'npc',
        speakerId: 'kael',
        speakerName: 'Kael',
        text: 'Fala, {playerName}! Vi o Janyel se teleportando pela recepção agora há pouco. Aquele cara usa espada arcana e código compilado na mesma frase!',
      },
      {
        speakerType: 'npc',
        speakerId: 'kael',
        speakerName: 'Kael',
        text: 'Eu destranco a Sala de Servidores aqui à esquerda para você. Se trouxer os Cristais de Cache do rack principal, te ensino Dual Cast e libero um artefato lendário do meu cofre.',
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
        text: 'A porta da Sala de Servidores já está aberta aqui embaixo à esquerda, {playerName}. Pega os cristais no rack e volta pra cá!',
      },
    ],
    bossAppearance: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 6, // Chocado/Surpreso
        text: 'Espera... o Kael te deu acesso à Sala de Servidores? {playerName}, esses cristais seguram o cache Redis do andar inteiro!',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 1, // Sorriso Confiante
        text: 'Certo, admito: buscar vantagem em infraestrutura antes da entrevista mostra iniciativa. Só não derrube o banco de dados.',
      },
    ],
    turnIn: [
      {
        speakerType: 'npc',
        speakerId: 'kael',
        speakerName: 'Kael',
        text: 'Perfeito, {playerName}! Cristais intactos e com 0% de perda de pacote. Toma aqui sua técnica de Dual Cast e este artefato calibrado para o seu estilo!',
      },
    ],
  },

  henrique: {
    intro: [
      {
        speakerType: 'npc',
        speakerId: 'henrique',
        speakerName: 'Henrique',
        text: 'Olá, {playerName}. Trabalhei com o Janyel em sistemas de mineração e gestão pública onde qualquer falha custava caro.',
      },
      {
        speakerType: 'npc',
        speakerId: 'henrique',
        speakerName: 'Henrique',
        text: 'Se quiser enfrentá-lo com argumento de peso, vá até o Terminal do Repositório Legado no Open Space e audite o commit histórico dele. Depois volte aqui.',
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
        speakerName: 'Henrique',
        text: 'O terminal está na ilha esquerda do Open Space, {playerName}. Assim que revisar o PR histórico, traga suas conclusões para mim.',
      },
    ],
    bossAppearance: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 4, // Pensativo
        text: 'Ah... aquele Pull Request. Reescrevemos todo o núcleo de permissões e relatórios em 48 horas sem quebrar um único teste.',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 11, // Focado/Determinado
        text: 'Se o Henrique te mandou ver meu código real em vez de teste de lousa, {playerName}, essa entrevista acaba de ficar interessante.',
      },
    ],
    turnIn: [
      {
        speakerType: 'npc',
        speakerId: 'henrique',
        speakerName: 'Henrique',
        text: 'Viu só? Zero gambiarra. Com esse conhecimento, você dominou a técnica de Duas Mãos e conquistou um artefato forjado para o seu perfil!',
      },
    ],
  },

  valdir: {
    intro: [
      {
        speakerType: 'npc',
        speakerId: 'valdir',
        speakerName: 'Sr. Valdir',
        text: 'Muito bem, {playerName}. Como gerente, não avalio discurso — avalio entrega, redução de custo e impacto mensurável.',
      },
      {
        speakerType: 'npc',
        speakerId: 'valdir',
        speakerName: 'Sr. Valdir',
        text: 'Estou liberando seu crachá para a Sala Executiva no topo direito. Audite o Dossiê de Métricas do Conselho e me prove que você sabe ler resultados. Em troca, te ensino Empunhadura Dupla.',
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
        speakerName: 'Sr. Valdir',
        text: 'A Sala Executiva fica no topo à direita do Open Space, {playerName}. O dossiê está sobre a mesa do conselho.',
      },
    ],
    bossAppearance: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 2, // Cético/Irritado
        text: 'O Sr. Valdir te colocou para ler planilhas de ROI? Espero que tenha notado a certificação Lean Six Sigma Green Belt ali no rodapé, {playerName}.',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 3, // Questionando/Indignado
        text: 'Eu não só escrevo código — eu modelo processos em BPMN e elimino gargalos antes mesmo de abrir a IDE. Traga números sólidos quando vier falar comigo.',
      },
    ],
    turnIn: [
      {
        speakerType: 'npc',
        speakerId: 'valdir',
        speakerName: 'Sr. Valdir',
        text: 'Excelente auditoria, {playerName}. A partir de agora você domina a Empunhadura Dupla — pode equipar uma 2ª arma na Mão 2. Receba seu artefato executivo!',
      },
    ],
  },

  khajiit: {
    intro: [
      {
        speakerType: 'npc',
        speakerId: 'khajiit',
        speakerName: "J'Zargo-Tech",
        text: "Aproxime-se, {playerName}... J'Zargo-Tech observa que você busca vencer o mago da sala superior.",
      },
      {
        speakerType: 'npc',
        speakerId: 'khajiit',
        speakerName: "J'Zargo-Tech",
        text: "Um cartucho de Tinta Estelar ficou preso na Impressora Rúnica 3D ali à direita do Open Space. Traga-o para J'Zargo e você aprenderá a técnica secreta 3-Arrow!",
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
        speakerName: "J'Zargo-Tech",
        text: "A impressora brilha no canto direito do Open Space, {playerName}. Seja rápido como o vento de Elsweyr.",
      },
    ],
    bossAppearance: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 6, // Chocado/Surpreso
        text: "Você está fazendo side-quest para o J'Zargo-Tech no meio do processo seletivo, {playerName}?!",
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 10, // Sorriso Genuíno
        text: 'Confesso que ri agora. Quem tem jogo de cintura para lidar com o pessoal do hardware costuma sobreviver bem na nossa equipe.',
      },
    ],
    turnIn: [
      {
        speakerType: 'npc',
        speakerId: 'khajiit',
        speakerName: "J'Zargo-Tech",
        text: "Ah, o brilho estelar intacto! J'Zargo-Tech cumpre suas promessas: domine o 3-Arrow e leve esta relíquia forjada para a sua classe, {playerName}!",
      },
    ],
  },

  helena: {
    intro: [
      {
        speakerType: 'npc',
        speakerId: 'helena',
        speakerName: 'Helena',
        text: 'Que bom te encontrar, {playerName}. Como Tech Lead, posso te dizer que entrevistar um dev sênior de verdade exige cadência e liderança.',
      },
      {
        speakerType: 'npc',
        speakerId: 'helena',
        speakerName: 'Helena',
        text: 'Liberei a Sala Executiva no topo direito. Analise o Quadro de Sprints da nossa squad lá dentro e me diga como você conduz times sob pressão.',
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
        speakerName: 'Helena',
        text: 'O Quadro de Sprints fica na Sala Executiva, {playerName}. Dê uma boa olhada na curva de entregas e volte aqui.',
      },
    ],
    bossAppearance: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 0, // Neutro/Analítico
        text: 'Analisando nossa velocidade de entregas com a Helena, {playerName}? Repare que a previsibilidade nunca caiu nem em semanas de crise.',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 11, // Focado/Determinado
        text: 'Se você consegue sustentar o ritmo de uma squad de alta performance, prove na sala de entrevista.',
      },
    ],
    turnIn: [
      {
        speakerType: 'npc',
        speakerId: 'helena',
        speakerName: 'Helena',
        text: 'Postura impecável, {playerName}! Leve o Grito de Sprint e este equipamento de liderança. Você vai precisar quando a Pressão da Entrevista subir!',
      },
    ],
  },

  bia: {
    intro: [
      {
        speakerType: 'npc',
        speakerId: 'bia',
        speakerName: 'Bia',
        text: 'Ei, {playerName}! Todo mundo aqui acha que o Janyel é só back-end pesado, mas você viu o cuidado dele com UX, animações e front-end em Vue 3?',
      },
      {
        speakerType: 'npc',
        speakerId: 'bia',
        speakerName: 'Bia',
        text: 'Eu esqueci meu Caderno de Ideias ali nos sofás do Lounge! Se você resgatar pra mim antes que alguém derrame café em cima, te ensino o Overclock Criativo!',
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
        speakerName: 'Bia',
        text: 'O caderno está bem ali nos sofás do Lounge, à esquerda do Open Space, {playerName}!',
      },
    ],
    bossAppearance: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 1, // Sorriso Confiante
        text: 'Olha só, achou os rascunhos da Bia! Foi dali que saiu metade do design Dual-Realm do meu portfólio.',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 10, // Sorriso Genuíno
        text: 'Valorizar colaboração entre engenharia e design já te coloca na frente de 90% dos recrutadores que passam por aqui, {playerName}.',
      },
    ],
    turnIn: [
      {
        speakerType: 'npc',
        speakerId: 'bia',
        speakerName: 'Bia',
        text: 'Ufa, salvou minha semana, {playerName}! Toma aqui o Overclock Criativo e esse artefato estiloso — arrasa lá na sala dele!',
      },
    ],
  },

  espectro: {
    intro: [
      {
        speakerType: 'npc',
        speakerId: 'espectro',
        speakerName: 'Espectro',
        text: 'Brrrr... {playerName}... Não cometa o mesmo erro que eu cometi em 2019. Achei que seria "só uma conversa rápida de alinhamento".',
      },
      {
        speakerType: 'npc',
        speakerId: 'espectro',
        speakerName: 'Espectro',
        text: 'Vou destrancar a Sala de Reunião Pequena no canto inferior direito. Vá até lá, examine meu Crachá Antigo e entenda a verdadeira força do candidato.',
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
        text: 'A Sala de Reunião Pequena no canto inferior direito já está destravada, {playerName}. Sinta o frio na mesa redonda...',
      },
    ],
    bossAppearance: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 7, // Sombrio/Desapontado
        text: 'Aquele crachá... Ele prometeu feedback em 3 dias úteis e nunca mais respondeu o e-mail. A ironia é que acabou preso no próprio limbo.',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 9, // Modo Boss (sombra nos olhos)
        text: 'Espero que você trate processos seletivos com muito mais respeito e transparência do que ele, {playerName}.',
      },
    ],
    turnIn: [
      {
        speakerType: 'npc',
        speakerId: 'espectro',
        speakerName: 'Espectro',
        text: 'Agora você compreende... Receba o Eco do Passado e esta relíquia espectral. Que ela te mantenha de pé quando o Limit Break dele atingir a sala!',
      },
    ],
  },

  cida: {
    intro: [
      {
        speakerType: 'npc',
        speakerId: 'cida',
        speakerName: 'Dona Cida',
        text: 'Ai, meu filho... ou minha filha! {playerName}, né? Você está com cara de quem veio direto de três reuniões seguidas sem tomar um cafezinho!',
      },
      {
        speakerType: 'npc',
        speakerId: 'cida',
        speakerName: 'Dona Cida',
        text: 'Abri a porta da Cantina Principal lá em cima no centro. Pega a Garrafa Térmica de Café Sagrado pra mim e eu te preparo a melhor Pausa pro Café da sua vida!',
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
        text: 'A Cantina Principal está logo ali em cima no centro, {playerName}. A garrafa mágica está perto da mesa!',
      },
    ],
    bossAppearance: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 10, // Sorriso Genuíno
        text: 'Opa, mexendo no café da Dona Cida, {playerName}? Boa escolha — nem mesmo minhas magias do Vazio anulam o buff desse café.',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 1, // Sorriso Confiante
        text: 'Se puder levar uma xícara pra mim quando subir para a entrevista, juro que começo pegando leve no primeiro turno.',
      },
    ],
    turnIn: [
      {
        speakerType: 'npc',
        speakerId: 'cida',
        speakerName: 'Dona Cida',
        text: 'Isso sim é café abençoado, {playerName}! Agora você tem a Pausa pro Café e um artefato quentinho feito sob medida. Vai lá e brilha!',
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
      bossExpression: 5, // Entediado
      text: 'Sério mesmo, {playerName}? Zero artefatos, nenhuma conversa com o time... Você realmente decidiu me entrevistar no escuro?',
    },
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 9, // Modo Boss (sombra nos olhos)
      text: 'Tudo bem. Se quer enfrentar um Fullstack Sênior a 100% da capacidade sem preparo, não vou segurar nenhum golpe. Comece a entrevista!',
    },
  ],
  1: [
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 2, // Cético/Irritado
      text: 'Apenas um artefato, {playerName}? Você ouviu só uma versão da história — ainda está subestimando a profundidade da minha stack.',
    },
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 11, // Focado/Determinado
      text: '85% do meu poder ainda vai exigir perfeição técnica de você. Mostre o que sabe!',
    },
  ],
  2: [
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 1, // Sorriso Confiante
      text: 'Dois artefatos lendários e ótima leitura do escritório, {playerName}. Você fez a lição de casa de verdade.',
    },
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 11, // Focado/Determinado
      text: 'Isso sim merece uma entrevista de alto nível. Vamos testar sua estratégia frente a frente!',
    },
  ],
  3: [
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 6, // Chocado/Surpreso
      text: 'Três artefatos?! Você conquistou a confiança de todos no andar, {playerName}!',
    },
    {
      speakerType: 'boss',
      speakerName: 'Janyel Lima',
      bossExpression: 10, // Sorriso Genuíno
      text: 'Faz tempo que não vejo um recrutador tão preparado. Mesmo com vantagem sua, vou honrar essa entrevista com tudo que tenho!',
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
        bossExpression: 7, // Sombrio/Desapontado
        text: 'Parece que a entrevista terminou antes do previsto, {playerName}. Sem repertório ou preparo adequado, até as melhores vagas escorrem pelos dedos.',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 0, // Neutro/Analítico
        text: 'Mas não desanime: explore melhor o andar, reúna artefatos com a equipe ou visite a loja antes da revanche. Estarei esperando.',
      },
    ],
    dossierSummary:
      'Dica: Complete quests dos NPCs no andar para destravar skills exclusivas, artefatos lendários e reduzir a dificuldade da entrevista final.',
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
        bossExpression: 6, // Chocado/Surpreso
        text: 'Inacreditável... Você me derrotou a 100% do meu poder SEM UM ÚNICO ARTEFATO?!',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 10, // Sorriso Genuíno/Aprovação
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
        bossExpression: 4, // Pensativo
        text: 'Uau... com apenas um artefato e tanta pressão, eu achei que você não aguentaria até o final, {playerName}.',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 10, // Sorriso Genuíno/Aprovação
        text: 'Você provou resiliência e raciocínio rápido sob fogo cruzado. Aceito avançar para a proposta oficial — vamos construir algo grande!',
      },
    ],
    dossierSummary:
      'Vitória de alto mérito técnico! Mesmo com recursos reduzidos, você manteve a estratégia firme e conquistou o respeito total de Janyel Lima.',
  },

  'victory-2': {
    type: 'victory-2',
    title: 'Contratação Ideal — Match Técnico Perfeito',
    subtitle: 'Vitória equilibrada com 2 Artefatos Lendários',
    recruiterRank: 'Rank S+ — Estrategista de Talentos',
    badgeColor: '#00ffff',
    dialogue: [
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 1, // Sorriso Confiante
        text: 'Uma entrevista memorável, {playerName}. Perguntas precisas, respeito ao histórico técnico e estratégia impecável.',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 10, // Sorriso Genuíno/Aprovação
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
        bossExpression: 10, // Sorriso Genuíno/Aprovação
        text: '{playerName}, você não apenas analisou meu currículo — você ouviu cada pessoa do escritório, conectou os pontos e montou uma estratégia digna de campeão.',
      },
      {
        speakerType: 'boss',
        speakerName: 'Janyel Lima',
        bossExpression: 1, // Sorriso Confiante
        text: 'Com esse nível de alinhamento cultural e técnico, nem preciso pensar duas vezes. Vamos fechar essa contratação hoje mesmo!',
      },
    ],
    dossierSummary:
      'Aprovação unânime! Você concluiu todas as 3 questlines da run, desbloqueou sinergia total de equipamentos e garantiu o Dossiê Completo de Contratação.',
  },
};
