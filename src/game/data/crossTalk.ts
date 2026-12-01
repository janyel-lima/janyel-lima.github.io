// ============================================================================
// CROSS-TALK ENGINE — MATRIZ COMPLETA DOS 28 PARES DE NPCS (C(8,2) = 28)
// Sempre que dois NPCs são sorteados na mesma run, comentam um sobre o outro.
// ============================================================================

import type { CrossTalkEntry, NpcId } from '../types';

export function makeCrossTalkPairKey(a: NpcId, b: NpcId): string {
  return [a, b].sort().join('::');
}

const RAW_CROSS_TALKS: Array<Omit<CrossTalkEntry, 'pairKey'>> = [
  // 1. Kael + Henrique
  {
    npcA: 'kael',
    npcB: 'henrique',
    topic: 'Arquitetura vs. Equipamento Arcano',
    lines: [
      {
        speaker: 'kael',
        text: 'Henrique ainda acha que código limpo sozinho segura o ataque do Janyel. Fala sério, {playerName}, traz uns elixires meus também!',
      },
      {
        speaker: 'henrique',
        text: 'Os cristais do Kael ajudam, não nego... mas sem entender a base sólida do Janyel, poção nenhuma salva a entrevista.',
      },
    ],
  },
  // 2. Kael + Valdir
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
        text: 'Relaxa, Sr. Valdir! Tudo lançado em centro de custo de "Inovação & Café". {playerName}, aproveita antes que ele taxe o Dual Cast.',
      },
    ],
  },
  // 3. Kael + Khajiit
  {
    npcA: 'kael',
    npcB: 'khajiit',
    topic: 'Concorrência de Mercadores',
    lines: [
      {
        speaker: 'khajiit',
        text: "Kael vende poções brilhantes, mas J'Zargo-Tech possui peças de silício que nem a diretoria conhece.",
      },
      {
        speaker: 'kael',
        text: 'Olha só quem fala! Metade dos seus cabos banhados a ouro veio da minha sala de servidores, gato malandro!',
      },
    ],
  },
  // 4. Kael + Helena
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
        text: 'Cliente VIP merece desconto! {playerName}, se a Helena aprovar seu plano, te dou até uma dica extra sobre a segunda fase do Boss.',
      },
    ],
  },
  // 5. Kael + Bia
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
        text: 'E dobrou minhas vendas no andar inteiro! UX bom converte até recrutador cético, né {playerName}?',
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
  // 8. Henrique + Valdir
  {
    npcA: 'henrique',
    npcB: 'valdir',
    topic: 'Qualidade Técnica vs. Prazo Executivo',
    lines: [
      {
        speaker: 'valdir',
        text: 'Henrique é o melhor engenheiro da casa, mas às vezes esquece que o conselho quer o gráfico pronto antes do almoço.',
      },
      {
        speaker: 'henrique',
        text: 'E o Sr. Valdir esquece que o Janyel entregava os dois: arquitetura limpa e prazo batido. Boa sorte superando esse padrão, {playerName}.',
      },
    ],
  },
  // 9. Henrique + Khajiit
  {
    npcA: 'henrique',
    npcB: 'khajiit',
    topic: 'Otimização em Baixo Nível',
    lines: [
      {
        speaker: 'henrique',
        text: "J'Zargo-Tech vive mexendo nos clusters do Open Space. Estranhamente, depois que ele encosta, a latência cai pela metade.",
      },
      {
        speaker: 'khajiit',
        text: "Henrique entende o aço da lógica. Se {playerName} combinar nossa força com a precisão de J'Zargo, o Boss sentirá o impacto.",
      },
    ],
  },
  // 10. Henrique + Helena
  {
    npcA: 'henrique',
    npcB: 'helena',
    topic: 'Parceria de Squad nas Entregas Críticas',
    lines: [
      {
        speaker: 'helena',
        text: 'Henrique e Janyel formavam a dupla mais confiável da arquitetura. Quando o alarme tocava, eles já estavam com o fix pronto.',
      },
      {
        speaker: 'henrique',
        text: 'Só porque a Helena segurava o escopo como uma muralha. {playerName}, escute os conselhos dela sobre ritmo de combate.',
      },
    ],
  },
  // 11. Henrique + Bia
  {
    npcA: 'henrique',
    npcB: 'bia',
    topic: 'Front-end Criativo & Back-end Robusto',
    lines: [
      {
        speaker: 'bia',
        text: 'O Henrique faz cara de sério no escritório, mas ele adora quando a gente coloca animação fluida nas telas dele!',
      },
      {
        speaker: 'henrique',
        text: 'Desde que não quebre o contrato da API, eu aplaudo de pé. Janyel inclusive aprendeu muito equilibrando esses dois mundos.',
      },
    ],
  },
  // 12. Henrique + Espectro
  {
    npcA: 'henrique',
    npcB: 'espectro',
    topic: 'Memórias do Primeiro Deploy',
    lines: [
      {
        speaker: 'espectro',
        text: 'Henrique... você ainda lembra da noite em que o servidor antigo caiu e apenas uma pessoa ficou para reescrever o módulo inteiro?',
      },
      {
        speaker: 'henrique',
        text: 'Lembro como se fosse ontem. Foi quando percebemos que o Janyel jogava em outra liga. Fique atento, {playerName}.',
      },
    ],
  },
  // 13. Henrique + Dona Cida
  {
    npcA: 'henrique',
    npcB: 'cida',
    topic: 'Sobrevivência em Viradas de Produção',
    lines: [
      {
        speaker: 'cida',
        text: 'Se eu não levasse bolo e café pro escritório do Henrique, ele esquecia até de almoçar olhando aquelas telas pretas.',
      },
      {
        speaker: 'henrique',
        text: 'Dona Cida é a verdadeira infraestrutura crítica da Orion Corp. Trate a quest dela como prioridade máxima, {playerName}.',
      },
    ],
  },
  // 14. Valdir + Khajiit
  {
    npcA: 'valdir',
    npcB: 'khajiit',
    topic: 'Inventário Fora do Compliance',
    lines: [
      {
        speaker: 'valdir',
        text: "Não faço ideia de como J'Zargo-Tech passou pelo RH, mas enquanto os indicadores de rede estiverem em 99,9%, não vou questionar.",
      },
      {
        speaker: 'khajiit',
        text: "Sr. Valdir gosta de números verdes. J'Zargo entrega números verdes... e flechas certeiras para {playerName}.",
      },
    ],
  },
  // 15. Valdir + Helena
  {
    npcA: 'valdir',
    npcB: 'helena',
    topic: 'Alinhamento da Sala Executiva',
    lines: [
      {
        speaker: 'helena',
        text: 'Sr. Valdir e eu discordamos no método, mas concordamos no essencial: um candidato desse calibre não aparece todo trimestre.',
      },
      {
        speaker: 'valdir',
        text: 'Exatamente. {playerName}, se passar pelas nossas validações na Sala Executiva, terá respaldo de diretoria para fechar a vaga.',
      },
    ],
  },
  // 16. Valdir + Bia
  {
    npcA: 'valdir',
    npcB: 'bia',
    topic: 'Formalidade vs. Cultura Criativa',
    lines: [
      {
        speaker: 'bia',
        text: 'O Sr. Valdir quase desmaiou quando eu sugeri colocar um minigame no meio do portfólio corporativo.',
      },
      {
        speaker: 'valdir',
        text: 'Até eu ver a taxa de engajamento dos recrutadores subir 300%. Dou o braço a torcer quando os dados provam o valor.',
      },
    ],
  },
  // 17. Valdir + Espectro
  {
    npcA: 'valdir',
    npcB: 'espectro',
    topic: 'Passivo Oculto da Empresa',
    lines: [
      {
        speaker: 'espectro',
        text: 'Valdir... você ainda guarda o relatório da entrevista de 2019 trancado na sala pequena?',
      },
      {
        speaker: 'valdir',
        text: 'Fantasmas não têm permissão no meu organograma! {playerName}, ignore os arrepios e foque nos fatos.',
      },
    ],
  },
  // 18. Valdir + Dona Cida
  {
    npcA: 'valdir',
    npcB: 'cida',
    topic: 'A Única Pessoa Que o Gerente Obedece',
    lines: [
      {
        speaker: 'cida',
        text: 'Pode ser gerente, diretor ou CEO: na minha cantina o Sr. Valdir espera o café passar igual todo mundo!',
      },
      {
        speaker: 'valdir',
        text: 'Ahem... respeito hierarquias operacionais, Dona Cida. E o café dela aumenta a produtividade do andar em 40%.',
      },
    ],
  },
  // 19. Khajiit + Helena
  {
    npcA: 'khajiit',
    npcB: 'helena',
    topic: 'Velocidade de Execução',
    lines: [
      {
        speaker: 'helena',
        text: "J'Zargo-Tech sempre some das dailies, mas entrega três tarefas antes de alguém abrir o Jira.",
      },
      {
        speaker: 'khajiit',
        text: "Reuniões longas embotam as garras. J'Zargo prefere três disparos rápidos — assim como ensinará a {playerName}.",
      },
    ],
  },
  // 20. Khajiit + Bia
  {
    npcA: 'khajiit',
    npcB: 'bia',
    topic: 'Estética & Gadgets Raros',
    lines: [
      {
        speaker: 'bia',
        text: "Eu amo o manto roxo do J'Zargo-Tech! O único problema é que ele derruba pelo nos meus cadernos do lounge.",
      },
      {
        speaker: 'khajiit',
        text: "Pelo de Khajiit traz sorte em deploys de sexta-feira! Bia sabe que a estética de J'Zargo é impecável.",
      },
    ],
  },
  // 21. Khajiit + Espectro
  {
    npcA: 'khajiit',
    npcB: 'espectro',
    topic: 'Sentidos Aguçados no Além',
    lines: [
      {
        speaker: 'khajiit',
        text: "Os pelos da nuca de J'Zargo arrepiam quando aquele fantasma passa pela copa... mas ele conhece segredos valiosos.",
      },
      {
        speaker: 'espectro',
        text: 'Olhos felinos enxergam além do plano material. Diga a {playerName} que nem toda defesa física bloqueia magia do Vazio.',
      },
    ],
  },
  // 22. Khajiit + Dona Cida
  {
    npcA: 'khajiit',
    npcB: 'cida',
    topic: 'Aroma da Cantina',
    lines: [
      {
        speaker: 'cida',
        text: "O bichano aí vive rondando a porta da cantina por causa do pão de queijo. Mas é um amor quando não mexe nos fios!",
      },
      {
        speaker: 'khajiit',
        text: "Dona Cida prepara iguarias dignas das areias de Elsweyr. J'Zargo jamais tocaria nos disjuntores dela.",
      },
    ],
  },
  // 23. Helena + Bia
  {
    npcA: 'helena',
    npcB: 'bia',
    topic: 'Sinergia de Produto e Engenharia',
    lines: [
      {
        speaker: 'bia',
        text: 'A Helena é minha heroína! Ela traduz minhas ideias malucas em roadmap antes mesmo do time entrar em pânico.',
      },
      {
        speaker: 'helena',
        text: 'Com a criatividade da Bia e a execução do Janyel, o produto voava. {playerName}, use esse equilíbrio a seu favor na batalha.',
      },
    ],
  },
  // 24. Helena + Espectro
  {
    npcA: 'helena',
    npcB: 'espectro',
    topic: 'Lições de Entrevistas Passadas',
    lines: [
      {
        speaker: 'espectro',
        text: 'Helena comanda com firmeza, mas já viu recrutadores brilhantes travarem quando o candidato começa a fazer perguntas de volta.',
      },
      {
        speaker: 'helena',
        text: 'É por isso que {playerName} vai entrar lá com estratégia definida, sem depender de roteiro engessado.',
      },
    ],
  },
  // 25. Helena + Dona Cida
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
        text: 'E você cuida direitinho desse pessoal, Helena! {playerName}, com o apoio de nós duas você não cai fácil lá em cima.',
      },
    ],
  },
  // 26. Bia + Espectro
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
        text: 'Pelo menos alguém nesta empresa aprecia minha aura etérea... Ajude {playerName} a não virar o próximo fantasma do RH, Bia.',
      },
    ],
  },
  // 27. Bia + Dona Cida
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
        text: 'E vocês rabiscavam até os guardanapos! {playerName}, se quiser entender o candidato de verdade, olhe além do currículo frio.',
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
 * Retorna os 3 pares de Cross-Talk ativos para os 3 NPCs sorteados na run atual.
 */
export function getRunCrossTalks(activeNpcIds: [NpcId, NpcId, NpcId]): CrossTalkEntry[] {
  const [a, b, c] = activeNpcIds;
  return [getCrossTalk(a, b), getCrossTalk(a, c), getCrossTalk(b, c)].filter(
    (entry): entry is CrossTalkEntry => entry !== null,
  );
}
