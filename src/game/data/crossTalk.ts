// ============================================================================
// CONVERSAS DE EQUIPE — MATRIZ COMPLETA DOS 28 PARES DE NPCS (C(8,2) = 28)
// Sempre que dois NPCs são sorteados na mesma run, comentam um sobre o outro.
// Inclui reações coerentes para colegas já conhecidos vs. desconhecidos!
// ============================================================================

import type { CrossTalkEntry, NpcId } from '../types';
import { MAP_ZONES } from './mapConfig';
import { NPCS } from './npcs';

export function makeCrossTalkPairKey(a: NpcId, b: NpcId): string {
  return [a, b].sort().join('::');
}

const RAW_CROSS_TALKS: Array<Omit<CrossTalkEntry, 'pairKey'>> = [
  // 1. Kael + Eirik Leemer
  {
    npcA: 'kael',
    npcB: 'henrique',
    topic: 'Arquitetura vs. Equipamento Arcano',
    lines: [
      {
        speaker: 'kael',
        text: 'Eirik Leemer ainda acha que código limpo sozinho segura o ataque do Janyel. Fala sério, {playerName}, traz uns elixires meus também!',
      },
      {
        speaker: 'henrique',
        text: 'Os cristais do Kael ajudam, não nego... mas sem entender a base sólida do Janyel, poção nenhuma salva a entrevista.',
      },
    ],
  },
  // 2. Kael + Norberto Rosa
  {
    npcA: 'kael',
    npcB: 'valdir',
    topic: 'Orçamento da Loja Corporativa',
    lines: [
      {
        speaker: 'valdir',
        text: 'Já avisei o Kael três vezes: quero nota fiscal de cada pergaminho vendido na recepção da Orion Corp.',
      },
      {
        speaker: 'kael',
        text: 'Relaxa, Norberto! Tudo lançado em centro de custo de "Inovação & Café". {playerName}, aproveita antes que ele taxe o Dual Cast.',
      },
    ],
  },
  // 3. Kael + M'aiq, o Verdadeiro
  {
    npcA: 'kael',
    npcB: 'khajiit',
    topic: 'Concorrência de Mercadores',
    lines: [
      {
        speaker: 'khajiit',
        text: "Kael vende poções brilhantes, mas M'aiq, o Verdadeiro possui peças de silício que nem a diretoria conhece.",
      },
      {
        speaker: 'kael',
        text: "Olha só quem fala! Metade dos seus cabos banhados a ouro veio da minha sala de servidores, M'aiq malandro!",
      },
    ],
  },
  // 4. Kael + Nathys Silva
  {
    npcA: 'kael',
    npcB: 'helena',
    topic: 'Sprints & Suprimentos de Emergência',
    lines: [
      {
        speaker: 'helena',
        text: 'Quando a sprint aperta na sexta-feira, até eu admito que o estoque do Kael já salvou mais de um deploy.',
      },
      {
        speaker: 'kael',
        text: 'Cliente VIP merece desconto! {playerName}, se a Nathys aprovar seu plano, te dou até uma dica extra sobre a segunda fase do Boss.',
      },
    ],
  },
  // 5. Kael + Beatriz Santos
  {
    npcA: 'kael',
    npcB: 'bia',
    topic: 'Design das Embalagens de Poção',
    lines: [
      {
        speaker: 'bia',
        text: 'Fui eu que redesenhei os rótulos dos frascos do Kael! Antes pareciam erro 404 em garrafa plástica.',
      },
      {
        speaker: 'kael',
        text: 'E dobrou minhas vendas no andar inteiro! UX bom da Beatriz converte até recrutador cético, né {playerName}?',
      },
    ],
  },
  // 6. Kael + Espectro
  {
    npcA: 'kael',
    npcB: 'espectro',
    topic: 'Itens Amaldiçoados do Andar',
    lines: [
      {
        speaker: 'espectro',
        text: 'Cuidado com os artefatos daquele mercador, {playerName}... Alguns carregam ecos de sprints que nunca terminaram.',
      },
      {
        speaker: 'kael',
        text: 'Para de assustar meus clientes, gasparzinho! O único susto aqui é entrar na sala do Janyel sem MP.',
      },
    ],
  },
  // 7. Kael + Dona Cida
  {
    npcA: 'kael',
    npcB: 'cida',
    topic: 'Elixir Arcano vs. Café Coado',
    lines: [
      {
        speaker: 'cida',
        text: 'Esse menino Kael fica vendendo elixir caro, mas todo dia às 15h tá na minha fila pedindo café passado na hora!',
      },
      {
        speaker: 'kael',
        text: 'Dona Cida, seu café é item mítico fora da tabela! Nem eu consigo replicar a receita no laboratório.',
      },
    ],
  },
  // 8. Eirik Leemer + Norberto Rosa
  {
    npcA: 'henrique',
    npcB: 'valdir',
    topic: 'Qualidade Técnica vs. Prazo Executivo',
    lines: [
      {
        speaker: 'valdir',
        text: 'Eirik Leemer é o melhor engenheiro da casa, mas às vezes esquece que o conselho quer o gráfico pronto antes do almoço.',
      },
      {
        speaker: 'henrique',
        text: 'E o Norberto Rosa esquece que o Janyel entregava os dois: arquitetura limpa e prazo batido. Boa sorte superando esse padrão, {playerName}.',
      },
    ],
  },
  // 9. Eirik Leemer + M'aiq, o Verdadeiro
  {
    npcA: 'henrique',
    npcB: 'khajiit',
    topic: 'Otimização em Baixo Nível',
    lines: [
      {
        speaker: 'henrique',
        text: "M'aiq, o Verdadeiro vive mexendo nos clusters do Open Space. Estranhamente, depois que ele encosta, a latência cai pela metade.",
      },
      {
        speaker: 'khajiit',
        text: "Eirik entende o aço da lógica. Se {playerName} combinar nossa força com a precisão de M'aiq, o Boss sentirá o impacto.",
      },
    ],
  },
  // 10. Eirik Leemer + Nathys Silva
  {
    npcA: 'henrique',
    npcB: 'helena',
    topic: 'Parceria de Squad nas Entregas Críticas',
    lines: [
      {
        speaker: 'helena',
        text: 'Eirik Leemer e Janyel formavam a dupla mais confiável da arquitetura. Quando o alarme tocava, eles já estavam com o fix pronto.',
      },
      {
        speaker: 'henrique',
        text: 'Só porque a Nathys Silva segurava o escopo como uma muralha. {playerName}, escute os conselhos dela sobre ritmo de combate.',
      },
    ],
  },
  // 11. Eirik Leemer + Beatriz Santos
  {
    npcA: 'henrique',
    npcB: 'bia',
    topic: 'Front-end Criativo & Back-end Robusto',
    lines: [
      {
        speaker: 'bia',
        text: 'O Eirik faz cara de sério no escritório, mas ele adora quando a gente coloca animação fluida nas telas dele!',
      },
      {
        speaker: 'henrique',
        text: 'Desde que não quebre o contrato da API, eu aplaudo de pé, Beatriz. Janyel inclusive aprendeu muito equilibrando esses dois mundos.',
      },
    ],
  },
  // 12. Eirik Leemer + Espectro
  {
    npcA: 'henrique',
    npcB: 'espectro',
    topic: 'Memórias do Primeiro Deploy',
    lines: [
      {
        speaker: 'espectro',
        text: 'Eirik... você ainda lembra da noite em que o servidor antigo caiu e apenas uma pessoa ficou para reescrever o módulo inteiro?',
      },
      {
        speaker: 'henrique',
        text: 'Lembro como se fosse ontem. Foi quando percebemos que o Janyel jogava em outra liga. Fique atento, {playerName}.',
      },
    ],
  },
  // 13. Eirik Leemer + Dona Cida
  {
    npcA: 'henrique',
    npcB: 'cida',
    topic: 'Sobrevivência em Viradas de Produção',
    lines: [
      {
        speaker: 'cida',
        text: 'Se eu não levasse bolo e café pro escritório do Eirik, ele esquecia até de almoçar olhando aquelas telas pretas.',
      },
      {
        speaker: 'henrique',
        text: 'Dona Cida é a verdadeira infraestrutura crítica da Orion Corp. Trate a quest dela como prioridade máxima, {playerName}.',
      },
    ],
  },
  // 14. Norberto Rosa + M'aiq, o Verdadeiro
  {
    npcA: 'valdir',
    npcB: 'khajiit',
    topic: 'Inventário Fora do Compliance',
    lines: [
      {
        speaker: 'valdir',
        text: "Não faço ideia de como M'aiq, o Verdadeiro passou pelo RH, mas enquanto os indicadores de rede estiverem em 99,9%, não vou questionar.",
      },
      {
        speaker: 'khajiit',
        text: "Norberto Rosa gosta de números verdes. M'aiq entrega números verdes... e flechas certeiras para {playerName}.",
      },
    ],
  },
  // 15. Norberto Rosa + Nathys Silva
  {
    npcA: 'valdir',
    npcB: 'helena',
    topic: 'Alinhamento da Sala Executiva',
    lines: [
      {
        speaker: 'helena',
        text: 'Norberto Rosa e eu discordamos no método, mas concordamos no essencial: um candidato desse calibre não aparece todo trimestre.',
      },
      {
        speaker: 'valdir',
        text: 'Exatamente, Nathys. {playerName}, se passar pelas nossas validações na Sala Executiva, terá respaldo de diretoria para fechar a vaga.',
      },
    ],
  },
  // 16. Norberto Rosa + Beatriz Santos
  {
    npcA: 'valdir',
    npcB: 'bia',
    topic: 'Formalidade vs. Cultura Criativa',
    lines: [
      {
        speaker: 'bia',
        text: 'O Norberto quase desmaiou quando eu sugeri colocar um minigame no meio do portfólio corporativo.',
      },
      {
        speaker: 'valdir',
        text: 'Até eu ver a taxa de engajamento dos recrutadores subir 300%, Beatriz. Dou o braço a torcer quando os dados provam o valor.',
      },
    ],
  },
  // 17. Norberto Rosa + Espectro
  {
    npcA: 'valdir',
    npcB: 'espectro',
    topic: 'Passivo Oculto da Empresa',
    lines: [
      {
        speaker: 'espectro',
        text: 'Norberto... você ainda guarda o relatório da entrevista de 2019 trancado na sala pequena?',
      },
      {
        speaker: 'valdir',
        text: 'Fantasmas não têm permissão no meu organograma! {playerName}, ignore os arrepios e foque nos fatos.',
      },
    ],
  },
  // 18. Norberto Rosa + Dona Cida
  {
    npcA: 'valdir',
    npcB: 'cida',
    topic: 'A Única Pessoa Que o Gerente Obedece',
    lines: [
      {
        speaker: 'cida',
        text: 'Pode ser gerente, diretor ou CEO: na minha cantina o Norberto Rosa espera o café passar igual todo mundo!',
      },
      {
        speaker: 'valdir',
        text: 'Ahem... respeito hierarquias operacionais, Dona Cida. E o café dela aumenta a produtividade do andar em 40%.',
      },
    ],
  },
  // 19. M'aiq, o Verdadeiro + Nathys Silva
  {
    npcA: 'khajiit',
    npcB: 'helena',
    topic: 'Velocidade de Execução',
    lines: [
      {
        speaker: 'helena',
        text: "M'aiq, o Verdadeiro sempre some das dailies, mas entrega três tarefas antes de alguém abrir o Jira.",
      },
      {
        speaker: 'khajiit',
        text: "Reuniões longas embotam as garras, Nathys. M'aiq prefere três disparos rápidos — assim como ensinará a {playerName}.",
      },
    ],
  },
  // 20. M'aiq, o Verdadeiro + Beatriz Santos
  {
    npcA: 'khajiit',
    npcB: 'bia',
    topic: 'Estética & Gadgets Raros',
    lines: [
      {
        speaker: 'bia',
        text: "Eu amo o manto roxo do M'aiq! O único problema é que ele derruba pelo nos meus cadernos do lounge.",
      },
      {
        speaker: 'khajiit',
        text: "Pelo de Khajiit traz sorte em deploys de sexta-feira! Beatriz Santos sabe que a estética de M'aiq é impecável.",
      },
    ],
  },
  // 21. M'aiq, o Verdadeiro + Espectro
  {
    npcA: 'khajiit',
    npcB: 'espectro',
    topic: 'Sentidos Aguçados no Além',
    lines: [
      {
        speaker: 'khajiit',
        text: "Os pelos da nuca de M'aiq arrepiam quando aquele fantasma passa pela copa... mas ele conhece segredos valiosos.",
      },
      {
        speaker: 'espectro',
        text: 'Olhos felinos enxergam além do plano material. Diga a {playerName} que nem toda defesa física bloqueia magia do Vazio.',
      },
    ],
  },
  // 22. M'aiq, o Verdadeiro + Dona Cida
  {
    npcA: 'khajiit',
    npcB: 'cida',
    topic: 'Aroma da Cantina',
    lines: [
      {
        speaker: 'cida',
        text: "O M'aiq vive rondando a porta da cantina por causa do pão de queijo. Mas é um amor quando não mexe nos fios!",
      },
      {
        speaker: 'khajiit',
        text: "Dona Cida prepara iguarias dignas das areias de Elsweyr. M'aiq jamais tocaria nos disjuntores dela.",
      },
    ],
  },
  // 23. Nathys Silva + Beatriz Santos
  {
    npcA: 'helena',
    npcB: 'bia',
    topic: 'Sinergia de Produto e Engenharia',
    lines: [
      {
        speaker: 'bia',
        text: 'A Nathys Silva é minha heroína! Ela traduz minhas ideias malucas em roadmap antes mesmo do time entrar em pânico.',
      },
      {
        speaker: 'helena',
        text: 'Com a criatividade da Beatriz e a execução do Janyel, o produto voava. {playerName}, use esse equilíbrio a seu favor na batalha.',
      },
    ],
  },
  // 24. Nathys Silva + Espectro
  {
    npcA: 'helena',
    npcB: 'espectro',
    topic: 'Lições de Entrevistas Passadas',
    lines: [
      {
        speaker: 'espectro',
        text: 'Nathys comanda com firmeza, mas já viu recrutadores brilhantes travarem quando o candidato começa a fazer perguntas de volta.',
      },
      {
        speaker: 'helena',
        text: 'É por isso que {playerName} vai entrar lá com estratégia definida, sem depender de roteiro engessado.',
      },
    ],
  },
  // 25. Nathys Silva + Dona Cida
  {
    npcA: 'helena',
    npcB: 'cida',
    topic: 'Energia para Fechar a Sprint',
    lines: [
      {
        speaker: 'helena',
        text: 'Dona Cida segura o moral do escritório inteiro melhor do que qualquer discurso motivacional.',
      },
      {
        speaker: 'cida',
        text: 'E você cuida direitinho desse pessoal, Nathys! {playerName}, com o apoio de nós duas você não cai fácil lá em cima.',
      },
    ],
  },
  // 26. Beatriz Santos + Espectro
  {
    npcA: 'bia',
    npcB: 'espectro',
    topic: 'Paleta de Cores Espectral',
    lines: [
      {
        speaker: 'bia',
        text: 'Gente, o Espectro tem um glow azul natural absurdo! Já tentei usar o hexadecimal dele num tema dark e ficou incrível.',
      },
      {
        speaker: 'espectro',
        text: 'Pelo menos alguém nesta empresa aprecia minha aura etérea... Ajude {playerName} a não virar o próximo fantasma do RH, Beatriz.',
      },
    ],
  },
  // 27. Beatriz Santos + Dona Cida
  {
    npcA: 'bia',
    npcB: 'cida',
    topic: 'Pausa Criativa na Cantina',
    lines: [
      {
        speaker: 'bia',
        text: 'Metade das melhores ideias de interface que eu tive com o Janyel nasceram tomando café na mesa da Dona Cida!',
      },
      {
        speaker: 'cida',
        text: 'E vocês rabiscavam até os guardanapos, Beatriz! {playerName}, se quiser entender o candidato de verdade, olhe além do currículo frio.',
      },
    ],
  },
  // 28. Espectro + Dona Cida
  {
    npcA: 'espectro',
    npcB: 'cida',
    topic: 'O Único Fantasma Convidado pro Café',
    lines: [
      {
        speaker: 'cida',
        text: 'Eu não tenho medo de assombração não, viu? Sempre deixo uma xícara quentinha na copa pro Espectro sentir o cheiro.',
      },
      {
        speaker: 'espectro',
        text: 'A gentileza da Dona Cida é a única coisa que impede este andar de congelar por completo. Honre a bênção dela, {playerName}.',
      },
    ],
  },
];

export const CROSS_TALK_ENTRIES: CrossTalkEntry[] = RAW_CROSS_TALKS.map((entry) => ({
  ...entry,
  pairKey: makeCrossTalkPairKey(entry.npcA, entry.npcB),
}));

export const CROSS_TALK_MAP: Record<string, CrossTalkEntry> = Object.fromEntries(
  CROSS_TALK_ENTRIES.map((entry) => [entry.pairKey, entry]),
);

/**
 * Retorna a interação cruzada entre dois NPCs (independente da ordem dos argumentos).
 */
export function getCrossTalk(npcA: NpcId, npcB: NpcId): CrossTalkEntry | null {
  if (npcA === npcB) return null;
  return CROSS_TALK_MAP[makeCrossTalkPairKey(npcA, npcB)] ?? null;
}

/**
 * Retorna os 3 pares de conversas de equipe ativos para os 3 NPCs sorteados na run atual.
 */
export function getRunCrossTalks(activeNpcIds: [NpcId, NpcId, NpcId]): CrossTalkEntry[] {
  const [a, b, c] = activeNpcIds;
  return [getCrossTalk(a, b), getCrossTalk(a, c), getCrossTalk(b, c)].filter(
    (entry): entry is CrossTalkEntry => entry !== null,
  );
}

// ----------------------------------------------------------------------------
// 2. CONVERSAS UNIVERSAIS: TODO NPC PODE FALAR SOBRE JANYEL E ORION CORP
// ----------------------------------------------------------------------------
export const NPC_ABOUT_JANYEL: Record<NpcId, string[]> = {
  kael: [
    'O Janyel? {playerName}, ele literalmente otimizou o cache da minha loja em 15 minutos usando Redis e ainda pediu café sem açúcar.',
    'Em combate ele mistura lâmina física com magias do Vazio. Se você ficar só na defesa, ele ativa Quebra-Guarda na hora!',
  ],
  henrique: [
    'Trabalhei lado a lado com o Janyel nos projetos mais pesados da casa — sistemas de mineração e gestão pública sem margem para erro.',
    'O segredo dele é disciplina: ele lê o estilo do entrevistador. Se você insistir sempre no mesmo padrão, ele contra-ataca.',
  ],
  valdir: [
    'Janyel Lima é raro no mercado, {playerName}. Une engenharia Fullstack (Vue 3, TypeScript, Java Spring Boot) com certificação Green Belt Lean Six Sigma.',
    'Ele respeita recrutadores que chegam com dados concretos e artefatos completos. Improviso não funciona naquela sala.',
  ],
  khajiit: [
    "M'aiq, o Verdadeiro já testou a velocidade de reação do Janyel. O mago Fullstack enxerga gargalos antes mesmo dos logs aparecerem.",
    'Leve golpes múltiplos e equipamentos rápidos, {playerName}. Quando o Docker Shield dele subir, habilidades perfurantes brilham.',
  ],
  helena: [
    'Como Tech Lead, posso garantir: Janyel eleva a barra da squad inteira. Ele resolve bloqueios de front, back e arquitetura sem drama.',
    'Na entrevista final, fique de olho quando o HP dele cair abaixo de 45% — ele entra em Modo Arquitetura Crítica e acelera o ritmo!',
  ],
  bia: [
    'A parte mais legal do Janyel é que ele se importa de verdade com experiência de usuário! Não é aquele dev que entrega tela cinza sem alma.',
    'Quando ele sorri genuinamente numa entrevista, você sabe que acertou o ponto. Construa bem sua classe e surpreenda ele, {playerName}!',
  ],
  espectro: [
    'Em 2019 eu achei que dominaria a conversa com perguntas decoradas... Janyel inverteu a entrevista em três turnos e nunca mais saí deste andar.',
    'Ouça meu aviso, {playerName}: não subestime a Pressão da Entrevista dele. Guarde um Soro ou Pausa pro Café para o momento certo.',
  ],
  cida: [
    'O Janyel é um menino muito educado, {playerName}! Sempre traz a xícara de volta pra cantina e ainda consertou o painel digital da minha cafeteira.',
    'Mas lá na sala de entrevista ele leva o trabalho muito a sério. Vá alimentado, com boa defesa e coração tranquilo!',
  ],
};

export const NPC_ABOUT_OFFICE: Record<NpcId, string[]> = {
  kael: [
    'Dica de mercador, {playerName}: meu catálogo rotaciona a cada nova run! Sempre confira as abas da loja — e se pegar uma Maldição por aí, eu vendo o Amuleto de Hotfix.',
    'Os pontos "???" encostados nos móveis da Orion Corp podem esconder docs raros, equipamentos ou Bênçãos poderosas... mas falhar no dado pode atrair uma Maldição!',
  ],
  henrique: [
    'Se notar um ponto "???" perto das estantes ou das ilhas de computadores, avalie qual dos seus 3 atributos (ATK, MAG ou SPD) está mais alto antes de testar a sorte.',
    'E lembre-se: cada questline tem 3 etapas. Acertar 2 de 3 já forja um MVP bem forte, mas 3 de 3 entrega a relíquia Lendária completa!',
  ],
  valdir: [
    'A Orion Corp arquiva documentos estratégicos em gavetas e credenzas — marcados como "???" até alguém auditá-los com competência.',
    'Quem se prepara bem acumula Bênçãos, equipamentos de 6 slots e chega na Sala do Boss com vantagem clara no balanço de forças.',
  ],
  khajiit: [
    "M'aiq, o Verdadeiro escondeu e encontrou muitas maravilhas nos móveis deste escritório. Todo ponto \"???\" testa sua força, magia ou agilidade!",
    'Se a sorte falhar e uma Maldição grudar no seu crachá, não entre em pânico — visite a loja e compre um purificador antes de subir.',
  ],
  helena: [
    'Cada missão aqui funciona como uma sprint em 3 entregas: Protótipo (1/3), MVP (2/3) e Release Lendária (3/3). Planeje seus testes com calma!',
    'Ah, e converse bastante com todos nós — ouvir o que cada colega fala sobre quem está no andar ajuda a entender todas as engrenagens da Orion Corp.',
  ],
  bia: [
    'Eu adoro os segredos escondidos atrás da TV do lounge e nos sofás! Nunca dá pra saber o que tem num ponto "???" até investigar.',
    'Pode ser um documento cheio de dicas de combate, um equipamento estiloso, um boost de status ou uma Bênção incrível!',
  ],
  espectro: [
    'O andar muda sutilmente a cada ciclo... os itens da loja mudam, os segredos "???" mudam de lugar, e as Bênçãos e Maldições alternam entre os móveis.',
    'Se uma Maldição espectral drenar seu MP ou DEF, purifique-a na loja antes de encarar a mesa do candidato.',
  ],
  cida: [
    'Sempre tem alguém esquecendo caderno, crachá ou equipamento bom perto da geladeira da copa e das mesas, {playerName}.',
    'Investigue os pontinhos "???" com jeitinho! E se algum susto ou Maldição te atrapalhar, passa na loja pra pegar um remedinho.',
  ],
};

// ----------------------------------------------------------------------------
// 3. INTERAÇÕES MID-QUESTLINE (COERENTES PARA COLEGA CONHECIDO vs DESCONHECIDO)
// ----------------------------------------------------------------------------
export interface NpcQuestCameoPack {
  known: { onSuccess: string; onFail: string };
  stranger: { onSuccess: string; onFail: string };
  /** Compatibilidade direta (mesmo texto de known) */
  onSuccess: string;
  onFail: string;
}

function buildCameoPack(
  known: { onSuccess: string; onFail: string },
  stranger: { onSuccess: string; onFail: string },
): NpcQuestCameoPack {
  return {
    known,
    stranger,
    onSuccess: known.onSuccess,
    onFail: known.onFail,
  };
}

/**
 * Comentários rápidos que outro NPC ativo faz quando o jogador conclui
 * a 1ª sub-etapa de uma questline — adaptando o tom conforme o NPC já
 * conheça ou ainda não tenha sido apresentado ao jogador!
 */
export const NPC_QUEST_CAMEOS: Record<NpcId, NpcQuestCameoPack> = {
  kael: buildCameoPack(
    {
      onSuccess:
        'Kael manda no chat interno: "Boa, {playerName}! Essa etapa saiu lisinha — segue firme que a relíquia tá quase no grau!"',
      onFail:
        'Kael manda no chat interno: "Opa, deu uma oscilada aí, {playerName}! Relaxa, ainda tem etapa pra garantir pelo menos um MVP!"',
    },
    {
      onSuccess:
        'Uma mensagem animada surge no chat interno — "Opa, ainda não fomos apresentados! Sou o Kael, aqui dos suprimentos da recepção. Vi esse seu movimento no sistema — mandou bem demais! Passa lá depois pra gente se conhecer!"',
      onFail:
        'Uma mensagem surge no chat interno — "Ei, você deve ser o recrutador novo! Sou o Kael, aqui da recepção. Vi um alerta piscar no sistema, mas relaxa que ainda tem etapa pela frente. Passa na recepção depois pra eu me apresentar!"',
    },
  ),
  henrique: buildCameoPack(
    {
      onSuccess:
        'Eirik Leemer comenta do corredor: "Execução limpa, {playerName}. Esse nível de critério vai fazer diferença lá em cima."',
      onFail:
        'Eirik Leemer comenta do corredor: "Tropeço faz parte de deploy real, {playerName}. Ajusta a rota na próxima etapa."',
    },
    {
      onSuccess:
        'Um engenheiro que você ainda não conheceu acena do corredor: "Execução bem limpa! Sou Eirik Leemer, do Escritório Esquerdo — quando tiver um minuto, passa na minha sala pra nos apresentarmos."',
      onFail:
        'Um engenheiro que você ainda não conheceu comenta de passagem: "Tropeço faz parte de deploy real, recrutador. Sou Eirik Leemer, do Escritório Esquerdo — dá uma passada lá quando puder."',
    },
  ),
  valdir: buildCameoPack(
    {
      onSuccess:
        'Norberto Rosa anota no tablet: "Marco entregue dentro do prazo, {playerName}. Excelente consistência operacional."',
      onFail:
        'Norberto Rosa franze a testa: "Desvio registrado na etapa, {playerName}. Compense nas próximas entregas para salvar o indicador."',
    },
    {
      onSuccess:
        'Um gerente de terno impecável anota algo no tablet ao observar à distância: "Marco bem entregue. Ainda não nos apresentamos — sou Norberto Rosa, na recepção. Passe falar comigo quando concluir aí."',
      onFail:
        'Um gerente de terno impecável franze a testa ao notar o alerta no tablet: "Desvio de execução logo na primeira etapa... Sou Norberto Rosa, da gestão. Venha à recepção se apresentar quando terminar."',
    },
  ),
  khajiit: buildCameoPack(
    {
      onSuccess:
        "M'aiq, o Verdadeiro sussurra do corredor: \"Garras precisas, {playerName}! M'aiq aprova o brilho dessa conquista.\"",
      onFail:
        "M'aiq, o Verdadeiro balança a cauda: \"A sorte piscou desta vez, {playerName}, mas um bom caçador sempre acerta o próximo disparo!\"",
    },
    {
      onSuccess:
        "Um olhar felino observa do Open Space — \"M'aiq, o Verdadeiro ainda não sabe seu nome, viajante, mas reconhece mãos habilidosas quando vê! Venha conversar com M'aiq mais tarde.\"",
      onFail:
        "Uma voz enigmática ecoa do Open Space — \"M'aiq ainda não foi apresentado a você, novo recrutador, mas diz uma verdade: um tropeço no começo não define a caçada. Procure M'aiq quando quiser.\"",
    },
  ),
  helena: buildCameoPack(
    {
      onSuccess:
        'Nathys Silva vibra no canal da squad: "Mandou muito bem nessa entrega, {playerName}! Ritmo de sprint impecável!"',
      onFail:
        'Nathys Silva envia um alerta gentil: "Sem pânico com esse bloqueio, {playerName} — foco total na próxima etapa da quest!"',
    },
    {
      onSuccess:
        'Uma notificação surge no canal da squad — "Oi! Acho que ainda não nos conhecemos — sou a Nathys Silva, Tech Lead no Open Space. Belo ritmo nessa primeira entrega! Passa lá depois pra gente alinhar!"',
      onFail:
        'Uma notificação chega no canal da squad — "Oi! Ainda não nos apresentamos — sou a Nathys Silva, Tech Lead. Vi que travou um ponto aí, mas sem pânico: foca na próxima etapa e passa no Open Space depois!"',
    },
  ),
  bia: buildCameoPack(
    {
      onSuccess:
        'Beatriz Santos reage com estrelinhas: "Amei a execução, {playerName}! Já estou até vendo o artefato completo saindo do forno!"',
      onFail:
        'Beatriz Santos manda um emoji encorajador: "Acontece até nos melhores protótipos, {playerName}! Respira fundo e arrasa na próxima etapa!"',
    },
    {
      onSuccess:
        'Alguém reage com estrelinhas no mural interno — "Oiii! Ainda não te conheço pessoalmente, mas sou a Beatriz Santos, do Lounge! Amei como você resolveu essa etapa — vem dar um oi lá depois!"',
      onFail:
        'Uma mensagem simpática pipoca no chat — "Ei, recrutador novo! Sou a Beatriz Santos, designer ali no Lounge. Acontece até nos melhores protótipos! Respira fundo e passa lá pra gente se conhecer!"',
    },
  ),
  espectro: buildCameoPack(
    {
      onSuccess:
        'Um sussurro do Espectro ecoa: "Você já superou onde eu falhei em 2019, {playerName}... continue avançando."',
      onFail:
        'Um arrepio do Espectro passa pelo ar: "Cuidado com as falhas acumuladas, {playerName}... o candidato sente cada hesitação."',
    },
    {
      onSuccess:
        'Um sussurro gelado percorre o corredor — "Ainda não nos encontramos na Copa Express, estranho... mas sua firmeza nessa etapa ecoou até os arquivos de 2019. Procure o Espectro quando tiver coragem."',
      onFail:
        'Um arrepio desconhecido cruza o ar — "Ainda não sei seu nome, novo recrutador... mas o Espectro da Copa Express sentiu essa falha. Venha falar comigo antes de repetir os erros de 2019."',
    },
  ),
  cida: buildCameoPack(
    {
      onSuccess:
        'Dona Cida sorri de longe: "Isso mesmo, {playerName}! Trabalho bem feito dá até gosto de ver — separa um cafezinho pra comemorar!"',
      onFail:
        'Dona Cida acena com carinho: "Não desanima não, {playerName}! Toma fôlego que na próxima etapa você acerta em cheio!"',
    },
    {
      onSuccess:
        'Uma senhora simpática sorri ao passar perto do corredor: "Olha só que capricho! Ainda não sei seu nome, meu bem — sou a Dona Cida da cantina! Passa lá depois pra gente se conhecer e tomar um cafezinho!"',
      onFail:
        'Uma senhora acolhedora acena de longe: "Não fica triste com esse tropeço não, meu bem! Sou a Dona Cida — quando quiser um fôlego e um café fresquinho, vem se apresentar ali no Open Space!"',
    },
  ),
};

export function getQuestCameoText(npcId: NpcId, passed: boolean, isKnown: boolean): string {
  const pack = NPC_QUEST_CAMEOS[npcId];
  const branch = isKnown ? pack.known : pack.stranger;
  return passed ? branch.onSuccess : branch.onFail;
}

/**
 * Permite que qualquer NPC comente sobre colegas.
 * Quando o colega alvo está presente E já conhece o jogador, toca a interação de equipe em dupla.
 * Quando o colega alvo ainda NÃO foi conhecido pelo jogador (ou está em home office),
 * apenas o NPC falante comenta sobre ele sem gerar um diálogo incoerente de alguém desconhecido!
 */
export function getNpcPerspectiveOnColleague(
  speakerId: NpcId,
  targetId: NpcId,
  isTargetPresentInRun: boolean,
  isTargetKnown = true,
): { topic: string; lines: Array<{ speaker: NpcId; text: string }> } | null {
  if (speakerId === targetId) return null;
  const entry = getCrossTalk(speakerId, targetId);
  if (!entry) return null;

  if (isTargetPresentInRun && isTargetKnown) {
    return {
      topic: entry.topic,
      lines: entry.lines,
    };
  }

  const targetNpc = NPCS[targetId];
  const targetZoneName = MAP_ZONES[targetNpc.spawnZoneId]?.name ?? 'Escritório';
  const speakerLine = entry.lines.find((l) => l.speaker === speakerId) ?? entry.lines[0];
  const otherLine = entry.lines.find((l) => l.speaker !== speakerId);

  if (isTargetPresentInRun && !isTargetKnown) {
    return {
      topic: `${entry.topic} (Ainda não se apresentaram)`,
      lines: [
        {
          speaker: speakerId,
          text: `Você ainda não falou com ${targetNpc.name}, né? ${speakerLine.text}`,
        },
        {
          speaker: speakerId,
          text: `Se quiser conhecer ${targetNpc.name} pessoalmente hoje, procure na área "${targetZoneName}" — vale muito a pena trocar ideia antes de subir pro Janyel!`,
        },
      ],
    };
  }

  // Quando o outro colega não está no andar nesta run, o NPC atual fala sozinho sobre ele
  return {
    topic: `${entry.topic} (Colega em Home Office hoje)`,
    lines: [
      {
        speaker: speakerId,
        text: speakerLine.text,
      },
      ...(otherLine
        ? [
            {
              speaker: speakerId,
              text: `Hoje ${targetNpc.name} está em escala rotativa, mas da última vez o comentário foi: "${otherLine.text}"`,
            },
          ]
        : []),
    ],
  };
}
