// ============================================================================
// COMPOSABLE CENTRAL REATIVO — DESAFIO AO RECRUTADOR (ETAPAS 3 & 4)
// Gerencia estado da run, diálogos, 3 desfechos de quest (Full/Partial/Failed),
// teleporte roxo do Boss, áudio procedural Web Audio, combate em turnos,
// loja dinâmica em G, inventário de 6 slots e Save/Load em localStorage.
// ============================================================================

import { computed, reactive, ref } from 'vue';
import type {
  Artifact,
  DialogueChoice,
  DialogueLine,
  Direction,
  EndingType,
  EquipSlot,
  GameScreen,
  InvestigationOption,
  MapDoor,
  NpcId,
  ProtagonistId,
  QuestApproachOption,
  QuestOutcome,
  RpgProfileMeta,
  SaveState,
} from '../types';
import { CLASSES, SKILLS, hasDualWieldSkill, resolveDynamicClass } from '../data/classesAndSkills';
import {
  CROSS_TALK_MAP,
  NPC_ABOUT_JANYEL,
  NPC_ABOUT_OFFICE,
  NPC_QUEST_CAMEOS,
  getNpcPerspectiveOnColleague,
  getQuestCameoText,
  getRunCrossTalks,
} from '../data/crossTalk';
import {
  BOSS_REMATCH_DIALOGUES,
  BOSS_RERUN_PRE_BATTLE_LINES,
  ENDINGS,
  FAILED_QUEST_BOSS_ENTRY_LINE,
  NPC_QUEST_DIALOGUES,
  NPC_QUEST_OUTCOME_SCRIPTS,
  NPC_RECOGNITION_GREETINGS,
  OPENING_DIALOGUE,
  OPENING_RERUN_DIALOGUES,
  PRE_BATTLE_DIALOGUES,
  interpolateDialogue,
} from '../data/dialogues';
import { MYSTERY_SPOT_MAP } from '../data/explorationEvents';
import { MAP_CONFIG, MAP_DOORS, MAP_ZONES, resolveMapZone } from '../data/mapConfig';
import { NPCS } from '../data/npcs';
import { getDynamicShopCatalog } from '../data/shop';
import {
  META_STORAGE_KEY,
  SAVE_STORAGE_KEY,
  applyQuestOutcome,
  applyQuestSubObjectiveResult,
  computeApproachModifier,
  computeEffectivePlayerStats,
  computeSafeBossTeleportSpot,
  createEmptyProfileMeta,
  createInitialCombatState,
  createInitialRunState,
  deserializeProfileMeta,
  deserializeSaveState,
  discoverExplorationSpot,
  equipItemFromStash,
  evaluateBinaryCheck,
  executeBossTurn,
  executePlayerBasicAttack,
  executePlayerDefend,
  executePlayerLimitBreak,
  executePlayerSkill,
  executePlayerUseItem,
  getEffectiveArtifactCountForBoss,
  getEffectiveArtifactWeightForBoss,
  getFailedQuestsCount,
  getNextPendingCrossTalkForNpc,
  isQuestFinished,
  purchaseShopItem,
  recordBossResultInMeta,
  recordNpcMetInMeta,
  recordRunStartedInMeta,
  resolveEndingType,
  resolveMysteryInvestigation,
  resolveQuestOutcomeFromPasses,
  serializeProfileMeta,
  serializeSaveState,
  unequipItem,
  type BinaryRollResult,
  type CombatActionResult,
  type CombatState,
  type MysteryInvestigationResolution,
  type QuestRewardOutcome,
} from './gameEngineLogic';
import { soundEngine } from './soundEngine';

export type MenuTabId = 'inventory' | 'shop' | 'quests' | 'system' | 'dossier';

export interface ActiveDialogueSession {
  id: string;
  title?: string;
  isCrossTalk?: boolean;
  lines: DialogueLine[];
  currentIndex: number;
  onComplete?: () => void;
}

export interface BossTeleportVisual {
  active: boolean;
  phase: 'entering' | 'present' | 'leaving';
  position: { x: number; y: number };
  facing: Direction;
  startedAt: number;
}

export interface ToastNotice {
  id: number;
  text: string;
  tone: 'info' | 'reward' | 'warning';
}

export type PendingSavingThrow =
  | {
      mode: 'quest-step';
      npcId: NpcId;
      stepIndex: number;
      questTitle: string;
      stepTitle: string;
      approach: QuestApproachOption;
      result: BinaryRollResult;
      successText: string;
      failText: string;
    }
  | {
      mode: 'mystery-event';
      spotId: string;
      structureLabel: string;
      option: InvestigationOption;
      resolution: MysteryInvestigationResolution;
    };

// Estado singleton compartilhado entre todos os componentes RPG
const screen = ref<GameScreen>('title');
const saveState = ref<SaveState | null>(null);
const activeDialogue = ref<ActiveDialogueSession | null>(null);
const combatState = ref<CombatState | null>(null);
const menuOpen = ref(false);
const menuTab = ref<MenuTabId>('inventory');
const isPaused = ref(false);
const endingType = ref<EndingType | null>(null);
const toasts = ref<ToastNotice[]>([]);
const lastQuestResolution = ref<QuestRewardOutcome | null>(null);
const pendingSavingThrow = ref<PendingSavingThrow | null>(null);
const bossTeleport = reactive<BossTeleportVisual>({
  active: false,
  phase: 'entering',
  position: { x: 0.5, y: 0.8 },
  facing: 'down',
  startedAt: 0,
});

const savedSnapshotMeta = ref<{
  playerName: string;
  className: string;
  artifactsCount: number;
  artifactWeight: number;
  gold: number;
  activeNpcNames: string[];
  bossAttemptsInRun: number;
  playTimeSeconds: number;
  savedAt: string;
} | null>(null);

const profileMeta = ref<RpgProfileMeta>(createEmptyProfileMeta());
const saveDeletedInSession = ref(false);

let toastSeq = 1;
let playTimerId: ReturnType<typeof setInterval> | null = null;
let teleportTimeoutId: ReturnType<typeof setTimeout> | null = null;

function pushToast(text: string, tone: ToastNotice['tone'] = 'info') {
  const id = toastSeq++;
  toasts.value.push({ id, text, tone });
  setTimeout(() => {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }, 4200);
}

function dismissQuestResolution() {
  soundEngine.uiConfirm();
  lastQuestResolution.value = null;
}

function syncBodyState() {
  if (typeof document === 'undefined') return;
  if (screen.value === 'title') {
    document.body.dataset.state = 'title';
  } else if (screen.value === 'ending') {
    document.body.dataset.state = 'gameover';
  } else if (isPaused.value) {
    document.body.dataset.state = 'paused';
  } else {
    document.body.dataset.state = 'playing';
  }
}

function startPlayTimer() {
  if (playTimerId) return;
  playTimerId = setInterval(() => {
    if (
      saveState.value &&
      !isPaused.value &&
      screen.value !== 'title' &&
      screen.value !== 'ending' &&
      screen.value !== 'express-cv'
    ) {
      saveState.value.playTimeSeconds += 1;
    }
  }, 1000);
}

function stopPlayTimer() {
  if (playTimerId) {
    clearInterval(playTimerId);
    playTimerId = null;
  }
}

function refreshProfileMeta() {
  if (typeof window === 'undefined') return;
  profileMeta.value = deserializeProfileMeta(localStorage.getItem(META_STORAGE_KEY));
}

function persistProfileMeta() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(META_STORAGE_KEY, serializeProfileMeta(profileMeta.value));
  } catch {
    // ignora falha de cota do storage
  }
}

function clearProfileMemory(notify = true) {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(META_STORAGE_KEY);
  }
  profileMeta.value = createEmptyProfileMeta();
  if (notify) {
    soundEngine.uiCancel();
    pushToast('Histórico de runs e memória dos NPCs resetados.', 'info');
  }
}

function refreshSavedMeta() {
  if (typeof window === 'undefined') return;
  refreshProfileMeta();
  const loaded = deserializeSaveState(localStorage.getItem(SAVE_STORAGE_KEY));
  if (!loaded) {
    savedSnapshotMeta.value = null;
    return;
  }
  const cls = CLASSES[loaded.player.classId];
  savedSnapshotMeta.value = {
    playerName: loaded.player.name,
    className: cls?.name ?? loaded.player.classId,
    artifactsCount: getEffectiveArtifactCountForBoss(loaded.player),
    artifactWeight: getEffectiveArtifactWeightForBoss(loaded.player),
    gold: loaded.player.gold,
    activeNpcNames: loaded.activeNpcIds.map((id) => NPCS[id]?.name ?? id),
    bossAttemptsInRun: loaded.bossAttemptsInRun ?? 0,
    playTimeSeconds: loaded.playTimeSeconds ?? 0,
    savedAt: loaded.savedAt,
  };
}

function saveToLocalStorage(silent = false): boolean {
  if (!saveState.value || typeof window === 'undefined') return false;
  try {
    const serialized = serializeSaveState(saveState.value);
    localStorage.setItem(SAVE_STORAGE_KEY, serialized);
    saveDeletedInSession.value = false;
    refreshSavedMeta();
    if (!silent) {
      soundEngine.saveGame();
      pushToast('Progresso salvo no navegador!', 'info');
    }
    return true;
  } catch {
    if (!silent) {
      soundEngine.uiCancel();
      pushToast('Não foi possível salvar no localStorage.', 'warning');
    }
    return false;
  }
}

function loadFromLocalStorage(): boolean {
  if (typeof window === 'undefined') return false;
  const loaded = deserializeSaveState(localStorage.getItem(SAVE_STORAGE_KEY));
  if (!loaded) {
    soundEngine.uiCancel();
    pushToast('Nenhum save encontrado.', 'warning');
    return false;
  }
  saveState.value = loaded;
  saveDeletedInSession.value = false;
  combatState.value = null;
  activeDialogue.value = null;
  lastQuestResolution.value = null;
  pendingSavingThrow.value = null;
  menuOpen.value = false;
  isPaused.value = false;
  endingType.value = loaded.completedEnding ?? null;

  screen.value = 'overworld';
  startPlayTimer();
  syncBodyState();
  soundEngine.uiConfirm();
  pushToast(`Save carregado: ${loaded.player.name}`, 'info');
  return true;
}

function deleteSavedGame(notify = true) {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SAVE_STORAGE_KEY);
  savedSnapshotMeta.value = null;
  saveDeletedInSession.value = true;
  if (notify) {
    soundEngine.uiCancel();
    pushToast('Save apagado do navegador.', 'info');
  }
}

function startNewRun(
  playerName: string,
  protagonistId: ProtagonistId,
  options: { skipOpeningDialogue?: boolean; seed?: number } = {},
) {
  refreshProfileMeta();
  const prevMeta = profileMeta.value;
  const isRerun = prevMeta.totalRunsStarted > 0 || prevMeta.metBossBefore;

  const fresh = createInitialRunState(playerName, protagonistId, options.seed);
  fresh.isRerun = isRerun;
  fresh.previousRunOutcome = prevMeta.lastRunOutcome;
  fresh.knownNpcIdsAtRunStart = [...prevMeta.knownNpcIds];

  profileMeta.value = recordRunStartedInMeta(prevMeta);
  persistProfileMeta();

  saveState.value = fresh;
  saveDeletedInSession.value = false;
  combatState.value = null;
  endingType.value = null;
  lastQuestResolution.value = null;
  pendingSavingThrow.value = null;
  menuOpen.value = false;
  isPaused.value = false;
  bossTeleport.active = false;
  screen.value = 'overworld';
  startPlayTimer();
  syncBodyState();
  saveToLocalStorage(true);

  if (!options.skipOpeningDialogue) {
    const openingLines = fresh.isRerun
      ? OPENING_RERUN_DIALOGUES[fresh.previousRunOutcome ?? 'neutral']
      : OPENING_DIALOGUE;
    const openingTitle = fresh.isRerun
      ? 'Recepção — Orion Corp (Novo Ciclo · Rerun)'
      : 'Recepção — Orion Corp';
    // Na abertura, o Boss aparece ao lado do jogador com teleporte roxo e depois desaparece
    triggerBossTeleportDialogue('opening-boss-intro', openingLines, openingTitle);
  }
}

function openDialogue(
  id: string,
  lines: DialogueLine[],
  options: { title?: string; isCrossTalk?: boolean; onComplete?: () => void } = {},
) {
  if (lines.length === 0) {
    options.onComplete?.();
    return;
  }
  activeDialogue.value = {
    id,
    title: options.title,
    isCrossTalk: options.isCrossTalk,
    lines,
    currentIndex: 0,
    onComplete: options.onComplete,
  };
  screen.value = 'dialogue';
  syncBodyState();
}

function isNpcKnownToPlayer(save: SaveState, targetId: NpcId): boolean {
  return (
    (save.metNpcIds ?? []).includes(targetId) ||
    (save.knownNpcIdsAtRunStart ?? []).includes(targetId)
  );
}

function triggerBossTeleportDialogue(
  triggerId: string,
  lines: DialogueLine[],
  title: string,
  afterLeave?: () => void,
) {
  if (!saveState.value) return;
  if (teleportTimeoutId) clearTimeout(teleportTimeoutId);

  const spot = computeSafeBossTeleportSpot(
    saveState.value.player.position,
    saveState.value.unlockedDoorIds,
  );
  bossTeleport.active = true;
  bossTeleport.phase = 'entering';
  bossTeleport.position = spot.pos;
  bossTeleport.facing = spot.facing;
  bossTeleport.startedAt = performance.now();
  soundEngine.bossTeleport();

  if (!saveState.value.triggeredBossAppearances.includes(triggerId)) {
    saveState.value.triggeredBossAppearances.push(triggerId);
  }

  teleportTimeoutId = setTimeout(() => {
    bossTeleport.phase = 'present';
    openDialogue(triggerId, lines, {
      title,
      onComplete: () => {
        bossTeleport.phase = 'leaving';
        bossTeleport.startedAt = performance.now();
        soundEngine.bossTeleport();
        teleportTimeoutId = setTimeout(() => {
          bossTeleport.active = false;
          afterLeave?.();
        }, 520);
      },
    });
  }, 420);
}

function finalizeQuestRewardAndShowModal(npcId: NpcId, outcome: QuestOutcome) {
  const save = saveState.value;
  if (!save) return;

  const reward = applyQuestOutcome(save, npcId, outcome);

  if (outcome === 'completed_full') {
    soundEngine.artifactGet();
    const activeSkill = reward.activeSkillId ? SKILLS[reward.activeSkillId] : null;
    pushToast(
      `Lendário (3/3): ${reward.primaryArtifact?.name ?? ''} · +${reward.goldGained} G${reward.bossBonusGold ? ` (incl. +${reward.bossBonusGold} G bônus Boss)` : ''}${activeSkill ? ` · ${activeSkill.name}` : ''}`,
      'reward',
    );
  } else if (outcome === 'completed_mvp') {
    soundEngine.artifactGet();
    const activeSkill = reward.activeSkillId ? SKILLS[reward.activeSkillId] : null;
    pushToast(
      `MVP (2/3): ${reward.primaryArtifact?.name ?? ''} (+0.8 peso) · +${reward.goldGained} G${activeSkill ? ` · ${activeSkill.name}` : ''}`,
      'reward',
    );
  } else if (outcome === 'completed_partial') {
    soundEngine.buff();
    pushToast(
      `Protótipo (1/3): ${reward.primaryArtifact?.name ?? 'Protótipo'} (+0.5 peso) · +${reward.goldGained} G`,
      'info',
    );
  } else {
    soundEngine.debuff();
    pushToast(
      `Quest falhou (0/3)! Boss inicia o combate com +1 carga de Pressão (+25%).`,
      'warning',
    );
  }

  lastQuestResolution.value = reward;
  saveToLocalStorage(true);
}

function startQuestStepSavingThrow(
  npcId: NpcId,
  stepIndex: number,
  approach: QuestApproachOption,
) {
  const save = saveState.value;
  if (!save) return;
  const npc = NPCS[npcId];
  const quest = save.quests[npc.questId];
  if (!quest) return;

  const script = NPC_QUEST_OUTCOME_SCRIPTS[npcId];
  const pack = script.stepPacks[stepIndex] ?? script.stepPacks[0];
  const modifier = computeApproachModifier(save.player, approach.statKey);
  const d20Roll = Math.floor(Math.random() * 20) + 1;
  const result = evaluateBinaryCheck(
    d20Roll,
    modifier,
    approach.dc,
    Boolean(approach.impressesBossOnSuccess),
  );

  soundEngine.diceRoll();
  pendingSavingThrow.value = {
    mode: 'quest-step',
    npcId,
    stepIndex,
    questTitle: quest.title,
    stepTitle: pack.stepTitle,
    approach,
    result,
    successText: pack.successText,
    failText: pack.failText,
  };
}

function startMysteryInvestigationThrow(spotId: string, option: InvestigationOption) {
  const save = saveState.value;
  if (!save) return;
  const d20Roll = Math.floor(Math.random() * 20) + 1;
  const resolution = resolveMysteryInvestigation(save, spotId, option, d20Roll);
  if (!resolution) return;

  soundEngine.diceRoll();
  pendingSavingThrow.value = {
    mode: 'mystery-event',
    spotId,
    structureLabel: resolution.structureLabel,
    option,
    resolution,
  };
}

function confirmSavingThrowResult() {
  const pending = pendingSavingThrow.value;
  const save = saveState.value;
  if (!pending || !save) return;
  pendingSavingThrow.value = null;
  soundEngine.uiConfirm();

  if (pending.mode === 'mystery-event') {
    const res = pending.resolution;
    if (res.passed) {
      if (res.category === 'loot' || res.category === 'blessing_curse') {
        soundEngine.artifactGet();
      } else {
        soundEngine.buff();
      }
      if (res.lootArtifact) {
        pushToast(`Equipamento encontrado: ${res.lootArtifact.name} (+${res.goldGained} G)`, 'reward');
      } else if (res.blessingGained) {
        pushToast(`Bênção obtida: ${res.blessingGained.name}!`, 'reward');
      } else if (res.statBoostLabel) {
        pushToast(`Treinamento: ${res.statBoostLabel}!`, 'reward');
      } else {
        const aff = res.affinityGained ? ` · +1 ${res.affinityGained.toUpperCase()}` : '';
        pushToast(`${res.title} (+${res.goldGained} G${aff})`, 'reward');
      }
      if (res.classChangedTo) {
        pushToast(`Classe atualizada: ${CLASSES[res.classChangedTo].name}!`, 'reward');
      }
    } else {
      soundEngine.debuff();
      if (res.curseInflicted) {
        pushToast(`Maldição recebida: ${res.curseInflicted.name}! (Purifique na loja)`, 'warning');
      } else {
        pushToast(`Investigação falhou em ${res.structureLabel}.`, 'warning');
      }
    }

    saveToLocalStorage(true);
    openDialogue(
      `mystery-result-${res.spotId}`,
      [
        {
          speakerType: 'system',
          speakerName: res.title,
          text: res.body,
        },
      ],
      {
        title: res.passed
          ? `Descoberta · ${res.structureLabel}`
          : `Investigação Falhou · ${res.structureLabel}`,
      },
    );
    return;
  }

  // mode === 'quest-step'
  const { npcId, stepIndex, result, successText, failText } = pending;
  const npc = NPCS[npcId];
  const quest = save.quests[npc.questId];
  const progress = applyQuestSubObjectiveResult(
    save,
    npcId,
    stepIndex,
    result.passed,
    result.bossImpressed,
  );
  if (!quest || !progress) return;

  if (result.passed) {
    soundEngine.buff();
    pushToast(
      `${pending.stepTitle}: Aprovada! (${progress.passedCount}/${progress.totalSteps})`,
      'reward',
    );
    if (result.bossImpressed) {
      pushToast('Abordagem estratégica impressionou Janyel! (+50 G se concluir 3/3)', 'reward');
    }
  } else {
    soundEngine.debuff();
    pushToast(
      `${pending.stepTitle}: Falhou (${progress.passedCount}/${progress.totalSteps} aprovadas)`,
      'warning',
    );
  }

  const outcomeLine: DialogueLine = {
    speakerType: 'system',
    speakerName: `${quest.title} · ${pending.stepTitle}`,
    text: result.passed ? successText : failText,
  };

  // Etapa 1/3: comentário coerente de outro colega presente na run (adaptado se já conhece ou ainda não conhece {playerName})
  if (stepIndex === 0) {
    const otherCandidates = save.activeNpcIds.filter((id) => id !== npcId);
    // Prefere colega que já conhece o recrutador; se nenhum for conhecido ainda, usa o primeiro presente com diálogo de desconhecido
    const otherNpcId =
      otherCandidates.find((id) => isNpcKnownToPlayer(save, id)) ?? otherCandidates[0];
    const lines: DialogueLine[] = [outcomeLine];
    if (otherNpcId && NPC_QUEST_CAMEOS[otherNpcId]) {
      const isOtherKnown = isNpcKnownToPlayer(save, otherNpcId);
      lines.push({
        speakerType: 'npc',
        speakerId: otherNpcId,
        speakerName: NPCS[otherNpcId].name,
        text: getQuestCameoText(otherNpcId, result.passed, isOtherKnown),
      });
    }
    openDialogue(`quest-step1-${npcId}`, lines, {
      title: `${quest.title} · Etapa 1/3 concluída`,
      onComplete: () => saveToLocalStorage(true),
    });
    return;
  }

  // Etapa 2/3: Janyel aparece com teleporte roxo comentando a investigação do recrutador!
  if (stepIndex === 1) {
    const triggerId = quest.bossTriggerStep ?? `boss-${npcId}`;
    const bossLines = [outcomeLine, ...NPC_QUEST_DIALOGUES[npcId].bossAppearance];
    triggerBossTeleportDialogue(
      triggerId,
      bossLines,
      `Aparição de Janyel · ${quest.title}`,
      () => saveToLocalStorage(true),
    );
    return;
  }

  // Etapa 3/3: Quest pronta para entrega (avaliada por 0/1/2/3 acertos)!
  const tierPreview =
    progress.passedCount === 3
      ? '3/3 — Pronto para Artefato Lendário Completo!'
      : progress.passedCount === 2
        ? '2/3 — Pronto para Artefato MVP (+Active & Passive)!'
        : progress.passedCount === 1
          ? '1/3 — Pronto para Protótipo (+Passiva).'
          : '0/3 — Entrega comprometida. Retorne ao NPC para o relatório.';

  pushToast(`Retorne a ${npc.name}! ${tierPreview}`, progress.passedCount >= 2 ? 'reward' : 'info');

  const finalLines: DialogueLine[] = [
    outcomeLine,
    ...NPC_QUEST_DIALOGUES[npcId].bossFinalNote,
  ];
  triggerBossTeleportDialogue(
    `boss-final-${npcId}`,
    finalLines,
    `Conclusão das Etapas · ${quest.title}`,
    () => saveToLocalStorage(true),
  );
}

function openColleagueTopicsMenu(speakerId: NpcId) {
  const save = saveState.value;
  if (!save) return;
  const speaker = NPCS[speakerId];
  const presentOtherIds = save.activeNpcIds.filter((id) => id !== speakerId);
  const choices: DialogueChoice[] = presentOtherIds.map((otherId) => {
    const other = NPCS[otherId];
    const zoneName = MAP_ZONES[other.spawnZoneId]?.name ?? 'Escritório';
    const knownTag = isNpcKnownToPlayer(save, otherId) ? '' : ' · Ainda não conheceu';
    return {
      label: `${other.name} (${other.roleTitle} · ${zoneName}${knownTag})`,
      actionTag: `talk-colleague::${speakerId}::${otherId}`,
    };
  });
  choices.push({ label: 'Voltar para a exploração' });

  openDialogue(
    `topic-colleagues-${speakerId}`,
    [
      {
        speakerType: 'npc',
        speakerId,
        speakerName: speaker.name,
        text: 'Sobre qual colega presente no escritório hoje você quer saber a minha opinião sincera, {playerName}?',
        choices,
      },
    ],
    { title: `Conversa com ${speaker.name} · Colegas Presentes Hoje` },
  );
}

function advanceDialogue(choice?: DialogueChoice) {
  const session = activeDialogue.value;
  const save = saveState.value;
  if (!session || !save) return;

  if (choice?.affinityBoost) {
    save.player.affinities[choice.affinityBoost] += 2;
    const prevClass = save.player.classId;
    save.player.classId = resolveDynamicClass(save.player.affinities, save.activeNpcIds);
    const eff = computeEffectivePlayerStats(save.player);
    save.player.hp = Math.min(eff.maxHp, save.player.hp + 10);
    save.player.mp = Math.min(eff.maxMp, save.player.mp + 5);
    if (save.player.classId !== prevClass) {
      pushToast(`Classe atualizada: ${CLASSES[save.player.classId].name}!`, 'reward');
    }
  }

  if (choice?.investigationSpotId && choice.investigationOption) {
    activeDialogue.value = null;
    screen.value = 'overworld';
    syncBodyState();
    startMysteryInvestigationThrow(choice.investigationSpotId, choice.investigationOption);
    return;
  }

  if (choice?.approachOption && choice.questNpcId) {
    activeDialogue.value = null;
    screen.value = 'overworld';
    syncBodyState();
    startQuestStepSavingThrow(
      choice.questNpcId,
      choice.questStepIndex ?? 0,
      choice.approachOption,
    );
    return;
  }

  if (choice?.impressBoss && choice.questNpcId) {
    const q = save.quests[NPCS[choice.questNpcId].questId];
    if (q) q.bossImpressed = true;
  }

  if (choice?.actionTag === 'open-shop') {
    activeDialogue.value = null;
    screen.value = 'overworld';
    openMenu('shop');
    return;
  }

  if (choice?.actionTag === 'start-boss-battle') {
    activeDialogue.value = null;
    startBossBattle();
    return;
  }

  if (choice?.actionTag && choice.actionTag.startsWith('crosstalk::')) {
    const pairKey = choice.actionTag.replace('crosstalk::', '');
    activeDialogue.value = null;
    playCrossTalk(pairKey);
    return;
  }

  if (choice?.actionTag && choice.actionTag.startsWith('topic-colleagues::')) {
    const speakerId = choice.actionTag.replace('topic-colleagues::', '') as NpcId;
    activeDialogue.value = null;
    openColleagueTopicsMenu(speakerId);
    return;
  }

  if (choice?.actionTag && choice.actionTag.startsWith('talk-colleague::')) {
    const [, speakerId, targetId] = choice.actionTag.split('::') as [string, NpcId, NpcId];
    activeDialogue.value = null;
    const isPresent = save.activeNpcIds.includes(targetId);
    const isTargetKnown = isNpcKnownToPlayer(save, targetId);
    const perspective = getNpcPerspectiveOnColleague(
      speakerId,
      targetId,
      isPresent,
      isTargetKnown,
    );
    if (perspective) {
      const mappedLines: DialogueLine[] = perspective.lines.map((l) => ({
        speakerType: 'npc',
        speakerId: l.speaker,
        speakerName: NPCS[l.speaker].name,
        text: l.text,
      }));
      openDialogue(`perspective-${speakerId}-${targetId}`, mappedLines, {
        title: `${NPCS[speakerId].name} sobre ${NPCS[targetId].name} · ${perspective.topic}`,
        isCrossTalk: isPresent && isTargetKnown,
      });
    }
    return;
  }

  if (choice?.actionTag && choice.actionTag.startsWith('topic-janyel::')) {
    const speakerId = choice.actionTag.replace('topic-janyel::', '') as NpcId;
    activeDialogue.value = null;
    const mappedLines: DialogueLine[] = NPC_ABOUT_JANYEL[speakerId].map((text) => ({
      speakerType: 'npc',
      speakerId,
      speakerName: NPCS[speakerId].name,
      text,
    }));
    openDialogue(`about-janyel-${speakerId}`, mappedLines, {
      title: `${NPCS[speakerId].name} sobre Janyel Lima`,
    });
    return;
  }

  if (choice?.actionTag && choice.actionTag.startsWith('topic-office::')) {
    const speakerId = choice.actionTag.replace('topic-office::', '') as NpcId;
    activeDialogue.value = null;
    const mappedLines: DialogueLine[] = NPC_ABOUT_OFFICE[speakerId].map((text) => ({
      speakerType: 'npc',
      speakerId,
      speakerName: NPCS[speakerId].name,
      text,
    }));
    openDialogue(`about-office-${speakerId}`, mappedLines, {
      title: `Segredos da Orion Corp · ${NPCS[speakerId].name}`,
    });
    return;
  }

  const nextIdx =
    choice?.nextLineIndex !== undefined ? choice.nextLineIndex : session.currentIndex + 1;

  if (nextIdx >= session.lines.length) {
    const done = session.onComplete;
    activeDialogue.value = null;
    if (screen.value === 'dialogue') {
      screen.value = 'overworld';
    }
    syncBodyState();
    done?.();
    saveToLocalStorage(true);
    return;
  }

  session.currentIndex = nextIdx;
}

function playCrossTalk(pairKey: string) {
  const save = saveState.value;
  const entry = CROSS_TALK_MAP[pairKey];
  if (!save || !entry) return;

  if (!save.triggeredCrossTalks.includes(pairKey)) {
    save.triggeredCrossTalks.push(pairKey);
  }

  const lines: DialogueLine[] = entry.lines.map((l) => ({
    speakerType: 'npc',
    speakerId: l.speaker,
    speakerName: NPCS[l.speaker].name,
    text: l.text,
  }));

  menuOpen.value = false;
  openDialogue(`crosstalk-${pairKey}`, lines, {
    title: `Conversa de Equipe · ${entry.topic}`,
    isCrossTalk: true,
  });
}

function interactWithNpc(npcId: NpcId) {
  const save = saveState.value;
  if (!save) return;

  const npc = NPCS[npcId];
  const quest = save.quests[npc.questId];
  const pack = NPC_QUEST_DIALOGUES[npcId];
  const recognition = NPC_RECOGNITION_GREETINGS[npcId];
  const pendingCrossTalk = getNextPendingCrossTalkForNpc(
    npcId,
    save.activeNpcIds,
    save.triggeredCrossTalks,
  );

  if (!Array.isArray(save.metNpcIds)) {
    save.metNpcIds = [];
  }
  const metInThisRunBefore = save.metNpcIds.includes(npcId);
  const knewFromPreviousRun = (save.knownNpcIdsAtRunStart ?? []).includes(npcId);
  if (!metInThisRunBefore) {
    save.metNpcIds.push(npcId);
    profileMeta.value = recordNpcMetInMeta(profileMeta.value, npcId);
    persistProfileMeta();
  }

  if (!quest) {
    const greetLine = metInThisRunBefore
      ? {
          speakerType: 'npc' as const,
          speakerId: npcId,
          speakerName: npc.name,
          text: recognition.knownSameRunDone,
        }
      : knewFromPreviousRun
        ? recognition.returningRerun
        : recognition.strangerFirstTime;
    openDialogue(`npc-greet-${npcId}`, [greetLine]);
    return;
  }

  // 1) Quest disponível -> saudação de desconhecido vs retorno em Rerun + introdução da quest
  if (quest.status === 'available') {
    const openingGreeting = knewFromPreviousRun
      ? recognition.returningRerun
      : recognition.strangerFirstTime;
    const introLines: DialogueLine[] = [openingGreeting, ...pack.intro];
    openDialogue(`quest-intro-${npcId}`, introLines, {
      title: `Quest · ${quest.title}`,
      onComplete: () => {
        quest.status = 'active';
        if (quest.unlocksDoorId && !save.unlockedDoorIds.includes(quest.unlocksDoorId)) {
          save.unlockedDoorIds.push(quest.unlocksDoorId);
          soundEngine.doorUnlock();
          const door = MAP_DOORS.find((d) => d.id === quest.unlocksDoorId);
          pushToast(`Porta destrancada: ${door?.name ?? quest.unlocksDoorId}!`, 'reward');
        }
        pushToast(`Quest iniciada (3 etapas): ${quest.title}`, 'info');
        saveToLocalStorage(true);
      },
    });
    return;
  }

  // 2) Quest pronta para entrega -> avalia 0/3 (Falha), 1/3 (Protótipo), 2/3 (MVP) ou 3/3 (Lendário Completo)!
  if (quest.status === 'ready-to-turn-in') {
    const passedCount =
      quest.subObjectivesPassed ?? quest.objectives.filter((o) => o.result === 'passed').length;
    const resolvedOutcome = resolveQuestOutcomeFromPasses(passedCount);
    const turnInLines =
      resolvedOutcome === 'completed_full'
        ? pack.turnIn
        : resolvedOutcome === 'completed_mvp'
          ? pack.turnInMvp
          : resolvedOutcome === 'completed_partial'
            ? pack.turnInPrototype
            : pack.turnInFailed;

    const titleTier =
      resolvedOutcome === 'completed_full'
        ? 'Lendário (3/3)'
        : resolvedOutcome === 'completed_mvp'
          ? 'MVP (2/3)'
          : resolvedOutcome === 'completed_partial'
            ? 'Protótipo (1/3)'
            : 'Falha (0/3)';

    openDialogue(`quest-turnin-${npcId}`, turnInLines, {
      title: `Avaliação ${titleTier} · ${quest.title}`,
      onComplete: () => {
        finalizeQuestRewardAndShowModal(npcId, resolvedOutcome);

        const nextTalk = getNextPendingCrossTalkForNpc(
          npcId,
          save.activeNpcIds,
          save.triggeredCrossTalks,
        );
        if (nextTalk) {
          const otherId = nextTalk.npcA === npcId ? nextTalk.npcB : nextTalk.npcA;
          if (isNpcKnownToPlayer(save, otherId)) {
            pushToast(
              `Nova conversa de equipe disponível com ${NPCS[otherId].name}!`,
              'info',
            );
          }
        }
      },
    });
    return;
  }

  // 3) Quest em andamento ou já finalizada -> NPC já conhece {playerName} + Hub de conversa sobre colegas presentes
  const extraChoices: DialogueChoice[] = [];
  if (npc.isMerchant) {
    extraChoices.push({
      label: 'Abrir Loja de Suprimentos do Kael (-10% de desconto)',
      actionTag: 'open-shop',
    });
  }
  if (pendingCrossTalk) {
    const otherId =
      pendingCrossTalk.npcA === npcId ? pendingCrossTalk.npcB : pendingCrossTalk.npcA;
    if (isNpcKnownToPlayer(save, otherId)) {
      extraChoices.push({
        label: `Conversa de Equipe: ${npc.name} × ${NPCS[otherId].name}`,
        actionTag: `crosstalk::${pendingCrossTalk.pairKey}`,
      });
    }
  }
  extraChoices.push({
    label: 'Perguntar sobre os colegas presentes hoje',
    actionTag: `topic-colleagues::${npcId}`,
  });
  extraChoices.push({
    label: 'Perguntar sobre Janyel Lima',
    actionTag: `topic-janyel::${npcId}`,
  });
  extraChoices.push({
    label: 'Segredos do escritório (??? e Loja)',
    actionTag: `topic-office::${npcId}`,
  });
  extraChoices.push({ label: 'Continuar explorando o escritório' });

  const doneSteps = quest.objectives.filter((o) => o.completed).length;
  const passedSteps = quest.objectives.filter((o) => o.result === 'passed').length;
  const nextStepObj = quest.objectives.find((o) => !o.completed);

  const finishedText =
    quest.status === 'failed'
      ? `Aquela bateria de testes não encaixou, {playerName}. Mas ainda posso te contar o que sei sobre o pessoal presente hoje e sobre o Janyel!`
      : quest.status === 'completed_partial'
        ? `O Protótipo (1/3) já ajuda na entrevista, {playerName}! Quer conversar sobre os colegas presentes hoje antes de subir?`
        : quest.status === 'completed_mvp'
          ? `Nosso Artefato MVP (2/3) ficou bem sólido, {playerName}! Se quiser trocar uma ideia sobre a equipe presente hoje ou o Janyel, estou por aqui.`
          : `Com o Artefato Lendário (3/3) no bolso, você está pronto! Quer saber sobre alguém presente na sala hoje?`;

  const baseLines: DialogueLine[] =
    quest.status === 'active'
      ? [
          {
            speakerType: 'npc',
            speakerId: npcId,
            speakerName: npc.name,
            text: recognition.knownSameRunActive,
          },
          ...pack.inProgress.slice(0, -1),
          {
            ...pack.inProgress[pack.inProgress.length - 1],
            text: nextStepObj
              ? `${pack.inProgress[pack.inProgress.length - 1].text} (Progresso: ${doneSteps}/3 concluídas · ${passedSteps} aprovadas. Próxima: ${nextStepObj.description})`
              : pack.inProgress[pack.inProgress.length - 1].text,
            choices: extraChoices,
          },
        ]
      : [
          {
            speakerType: 'npc',
            speakerId: npcId,
            speakerName: npc.name,
            text: recognition.knownSameRunDone,
          },
          {
            speakerType: 'npc',
            speakerId: npcId,
            speakerName: npc.name,
            text: finishedText,
            choices: extraChoices,
          },
        ];

  openDialogue(`npc-talk-${npcId}`, baseLines, { title: npc.roleTitle });
}

function interactWithMapObject(interactableId: string) {
  const save = saveState.value;
  if (!save) return;

  if (interactableId === 'obj-vending-machine') {
    openMenu('shop');
    return;
  }

  if (interactableId === 'obj-boss-desk') {
    const count = getEffectiveArtifactCountForBoss(save.player);
    const weight = getEffectiveArtifactWeightForBoss(save.player);
    const failedCount = getFailedQuestsCount(save);
    const attempts = save.bossAttemptsInRun ?? 0;

    let combinedLines: DialogueLine[];
    let dialogueTitle: string;
    let startLabel: string;

    if (attempts >= 1) {
      combinedLines =
        attempts === 1
          ? [...BOSS_REMATCH_DIALOGUES.secondAttempt]
          : [...BOSS_REMATCH_DIALOGUES.repeatAttempt];
      dialogueTitle = `Sala do Final Boss · Revanche #${attempts + 1}`;
      startLabel = `Iniciar Revanche #${attempts + 1} (${weight.toFixed(1)}/3.0 Artefatos · Mesmas Specs${failedCount > 0 ? ` · Boss +${failedCount} Pressão` : ''})`;
    } else {
      const baseLines = PRE_BATTLE_DIALOGUES[count];
      combinedLines = [];
      if (save.isRerun) {
        combinedLines.push(BOSS_RERUN_PRE_BATTLE_LINES[save.previousRunOutcome ?? 'neutral']);
      }
      if (failedCount > 0) {
        combinedLines.push(FAILED_QUEST_BOSS_ENTRY_LINE);
      }
      combinedLines.push(...baseLines);
      dialogueTitle = save.isRerun
        ? `Sala do Final Boss · Rerun · ${weight.toFixed(1)}/3.0 Artefatos`
        : `Sala do Final Boss · ${weight.toFixed(1)}/3.0 Artefatos`;
      startLabel = `Iniciar Entrevista Final (${weight.toFixed(1)}/3.0 Artefatos${failedCount > 0 ? ` · Boss +${failedCount} Pressão` : ''})`;
    }

    const preBattleLines = combinedLines.map((line, idx, arr) =>
      idx === arr.length - 1
        ? {
            ...line,
            choices: [
              {
                label: startLabel,
                actionTag: 'start-boss-battle',
              },
              {
                label: 'Voltar e me preparar mais no escritório',
              },
            ],
          }
        : line,
    );

    openDialogue(attempts >= 1 ? `pre-boss-rematch-${attempts}` : 'pre-boss-battle', preBattleLines, {
      title: dialogueTitle,
    });
    return;
  }

  // Pontos misteriosos "???" ancorados a estruturas do mapa -> Teste de Investigação com 3 atributos (ATK/MAG/SPD)
  const mysterySpot = MYSTERY_SPOT_MAP[interactableId];
  const mysteryAssignment = save.runExplorationEvents?.[interactableId];
  if (
    mysterySpot &&
    mysteryAssignment &&
    !(save.discoveredSpotIds ?? []).includes(interactableId)
  ) {
    const statLabels = { atk: 'ATK', mag: 'MAG', spd: 'SPD' } as const;
    const choices: DialogueChoice[] = mysterySpot.options.map((opt) => {
      const mod = computeApproachModifier(save.player, opt.statKey);
      const effectiveDc = Math.max(9, opt.dc + mysteryAssignment.dcOffset);
      return {
        label: `[Teste ${statLabels[opt.statKey]} +${mod} vs CD ${effectiveDc}] ${opt.label}`,
        investigationSpotId: interactableId,
        investigationOption: opt,
      };
    });
    choices.push({ label: 'Deixar isso quieto por enquanto' });

    openDialogue(
      `mystery-prompt-${interactableId}`,
      [
        {
          speakerType: 'system',
          speakerName: `??? · ${mysterySpot.structureLabel}`,
          text: mysterySpot.introText,
          choices,
        },
      ],
      { title: `Investigação ??? · ${mysterySpot.structureLabel}` },
    );
    return;
  }

  // Fallback para spots legados (caso carregue save antigo v1.1)
  const discovery = discoverExplorationSpot(save, interactableId);
  if (discovery) {
    soundEngine.buff();
    saveToLocalStorage(true);
    openDialogue(`explore-${discovery.spotId}`, [
      {
        speakerType: 'system',
        speakerName: discovery.title,
        text: discovery.body,
      },
    ]);
    return;
  }

  // Sub-objetivo sequencial (1/3 -> 2/3 -> 3/3) de um dos 3 NPCs ativos -> 3 opções ATK/MAG/SPD com D20
  for (const npcId of save.activeNpcIds) {
    const quest = save.quests[NPCS[npcId].questId];
    if (!quest || quest.status !== 'active') continue;
    const nextPendingIdx = quest.objectives.findIndex((o) => !o.completed);
    if (nextPendingIdx === -1) continue;
    const obj = quest.objectives[nextPendingIdx];
    if (obj.interactableId !== interactableId) continue;

    const script = NPC_QUEST_OUTCOME_SCRIPTS[npcId];
    const stepPack = script.stepPacks[nextPendingIdx] ?? script.stepPacks[0];
    const statLabels = { atk: 'ATK', mag: 'MAG', spd: 'SPD' } as const;
    const choices: DialogueChoice[] = stepPack.options.map((approach) => {
      const mod = computeApproachModifier(save.player, approach.statKey);
      return {
        label: `[${approach.styleTag} · Teste ${statLabels[approach.statKey]} +${mod} vs CD ${approach.dc}] ${approach.label}`,
        affinityBoost: approach.affinityBoost,
        questNpcId: npcId,
        questStepIndex: nextPendingIdx,
        approachOption: approach,
      };
    });

    openDialogue(
      `quest-decision-${npcId}-step-${nextPendingIdx}`,
      [
        {
          speakerType: 'system',
          speakerName: `${quest.title} — ${stepPack.stepTitle}`,
          text: `${stepPack.prompt}`,
          choices,
        },
      ],
      { title: `${NPCS[npcId].name} · ${stepPack.stepTitle}` },
    );
    return;
  }
}

function inspectLockedDoor(door: MapDoor) {
  soundEngine.doorLocked();
  openDialogue(`locked-${door.id}`, [
    {
      speakerType: 'system',
      speakerName: door.name,
      text: door.lockedMessage,
    },
  ]);
}

function startBossBattle() {
  if (!saveState.value) return;
  saveState.value.bossAttemptsInRun = (saveState.value.bossAttemptsInRun ?? 0) + 1;
  menuOpen.value = false;
  activeDialogue.value = null;
  lastQuestResolution.value = null;
  const failedCount = getFailedQuestsCount(saveState.value);
  combatState.value = createInitialCombatState(saveState.value.player, failedCount);
  screen.value = 'combat';
  syncBodyState();
}

function finishCombatAndShowEnding(victory: boolean) {
  if (!saveState.value) return;
  const count = getEffectiveArtifactCountForBoss(saveState.value.player);
  const weight = getEffectiveArtifactWeightForBoss(saveState.value.player);
  const resolved = resolveEndingType(victory, count);
  endingType.value = resolved;
  saveState.value.completedEnding = resolved;

  profileMeta.value = recordBossResultInMeta(profileMeta.value, victory, weight);
  persistProfileMeta();
  saveToLocalStorage(true);

  const scenario = ENDINGS[resolved];
  openDialogue(`ending-${resolved}`, scenario.dialogue, {
    title: scenario.title,
    onComplete: () => {
      combatState.value = null;
      screen.value = 'ending';
      menuTab.value = 'dossier';
      syncBodyState();
    },
  });
}

function retryFromBeforeBoss() {
  if (!saveState.value) return;
  const eff = computeEffectivePlayerStats(saveState.value.player);
  saveState.value.player.hp = eff.maxHp;
  saveState.value.player.mp = eff.maxMp;
  saveState.value.player.limitGauge = 0;
  saveState.value.player.position = { x: 0.33, y: 0.30 };
  saveState.value.player.currentZone = resolveMapZone(0.33, 0.30);
  combatState.value = null;
  endingType.value = null;
  screen.value = 'overworld';
  syncBodyState();
}

function rematchBossWithCurrentSpecs() {
  if (!saveState.value) return;
  const eff = computeEffectivePlayerStats(saveState.value.player);
  saveState.value.player.hp = eff.maxHp;
  saveState.value.player.mp = eff.maxMp;
  saveState.value.player.limitGauge = 0;
  saveState.value.player.position = { x: 0.29, y: 0.16 };
  saveState.value.player.currentZone = resolveMapZone(0.29, 0.16);
  saveState.value.bossAttemptsInRun = Math.max(1, saveState.value.bossAttemptsInRun ?? 1);
  combatState.value = null;
  endingType.value = null;
  menuOpen.value = false;
  screen.value = 'overworld';
  syncBodyState();
  interactWithMapObject('obj-boss-desk');
}

function openMenu(tab: MenuTabId = 'inventory') {
  if (!saveState.value) return;
  menuTab.value = tab;
  menuOpen.value = true;
  soundEngine.uiConfirm();
}

function closeMenu() {
  menuOpen.value = false;
  soundEngine.uiCancel();
}

function togglePause() {
  if (screen.value === 'title' || screen.value === 'ending' || screen.value === 'express-cv') {
    return;
  }
  isPaused.value = !isPaused.value;
  if (isPaused.value) {
    soundEngine.uiCancel();
  } else {
    soundEngine.uiConfirm();
  }
  syncBodyState();
}

function unequipSlot(slot: EquipSlot) {
  if (!saveState.value) return;
  const res = unequipItem(saveState.value.player, slot);
  if (res.ok) {
    soundEngine.uiCancel();
    pushToast(res.message, 'info');
    saveToLocalStorage(true);
  }
}

function equipFromStash(artifactOrId: Artifact | string) {
  if (!saveState.value) return;
  const id = typeof artifactOrId === 'string' ? artifactOrId : artifactOrId.id;
  const res = equipItemFromStash(saveState.value.player, id);
  if (!res.ok) {
    soundEngine.uiCancel();
    pushToast(res.message, 'warning');
    return;
  }
  soundEngine.uiConfirm();
  pushToast(res.message, 'info');
  saveToLocalStorage(true);
}

function buyFromShop(itemId: string) {
  if (!saveState.value) return;
  const res = purchaseShopItem(saveState.value, itemId);
  if (res.ok) {
    soundEngine.shopBuy();
  } else {
    soundEngine.uiCancel();
  }
  pushToast(res.message, res.ok ? 'reward' : 'warning');
  if (res.ok) saveToLocalStorage(true);
}

function returnToTitle() {
  if (!saveDeletedInSession.value) {
    saveToLocalStorage(true);
  }
  refreshSavedMeta();
  menuOpen.value = false;
  isPaused.value = false;
  activeDialogue.value = null;
  lastQuestResolution.value = null;
  pendingSavingThrow.value = null;
  combatState.value = null;
  screen.value = 'title';
  syncBodyState();
}

function formatDialogueText(raw: string): string {
  return interpolateDialogue(raw, saveState.value?.player.name ?? 'Recrutador');
}

export function useGameState() {
  refreshSavedMeta();

  const player = computed(() => saveState.value?.player ?? null);
  const effectiveStats = computed(() =>
    saveState.value ? computeEffectivePlayerStats(saveState.value.player) : null,
  );
  const currentClass = computed(() =>
    saveState.value ? CLASSES[saveState.value.player.classId] : null,
  );
  const currentZoneMeta = computed(() =>
    saveState.value ? MAP_ZONES[saveState.value.player.currentZone] : MAP_ZONES.reception,
  );
  const artifactsCount = computed(() =>
    saveState.value ? getEffectiveArtifactCountForBoss(saveState.value.player) : 0,
  );
  const artifactWeight = computed(() =>
    saveState.value ? getEffectiveArtifactWeightForBoss(saveState.value.player) : 0,
  );
  const failedQuestsCount = computed(() =>
    saveState.value ? getFailedQuestsCount(saveState.value) : 0,
  );
  const activeNpcs = computed(() =>
    saveState.value ? saveState.value.activeNpcIds.map((id) => NPCS[id]) : [],
  );
  const activeQuests = computed(() =>
    saveState.value ? Object.values(saveState.value.quests) : [],
  );
  const runCrossTalks = computed(() =>
    saveState.value ? getRunCrossTalks(saveState.value.activeNpcIds) : [],
  );
  const dynamicShopCatalog = computed(() =>
    saveState.value
      ? getDynamicShopCatalog(saveState.value.activeNpcIds, saveState.value.runSeed)
      : [],
  );
  const hasKaelInRun = computed(() =>
    saveState.value ? saveState.value.activeNpcIds.includes('kael') : false,
  );
  const canDualWield = computed(() =>
    saveState.value ? hasDualWieldSkill(saveState.value.player.skills) : false,
  );
  const gearStash = computed(() => saveState.value?.player.gearStash ?? []);
  const blessingsAndCurses = computed(() => saveState.value?.player.blessingsAndCurses ?? []);
  const playerBlessings = computed(() =>
    blessingsAndCurses.value.filter((b) => b.kind === 'blessing'),
  );
  const playerCurses = computed(() =>
    blessingsAndCurses.value.filter((b) => b.kind === 'curse'),
  );

  // Wrappers de ações de combate
  function playerCombatAttack(): CombatActionResult | null {
    if (!combatState.value || !saveState.value) return null;
    return executePlayerBasicAttack(combatState.value, saveState.value.player);
  }
  function playerCombatSkill(skillId: string): CombatActionResult | null {
    if (!combatState.value || !saveState.value) return null;
    return executePlayerSkill(combatState.value, saveState.value.player, skillId);
  }
  function playerCombatDefend(): CombatActionResult | null {
    if (!combatState.value || !saveState.value) return null;
    return executePlayerDefend(combatState.value, saveState.value.player);
  }
  function playerCombatLimitBreak(): CombatActionResult | null {
    if (!combatState.value || !saveState.value) return null;
    return executePlayerLimitBreak(combatState.value, saveState.value.player);
  }
  function playerCombatUseItem(itemId: string): CombatActionResult | null {
    if (!combatState.value || !saveState.value) return null;
    return executePlayerUseItem(combatState.value, saveState.value.player, itemId);
  }
  function runBossCombatTurn(): CombatActionResult | null {
    if (!combatState.value || !saveState.value) return null;
    return executeBossTurn(combatState.value, saveState.value.player);
  }

  return {
    // State
    screen,
    saveState,
    activeDialogue,
    combatState,
    menuOpen,
    menuTab,
    isPaused,
    endingType,
    gearStash,
    ownedGearStash: gearStash,
    blessingsAndCurses,
    playerBlessings,
    playerCurses,
    toasts,
    bossTeleport,
    savedSnapshotMeta,
    profileMeta,
    lastQuestResolution,
    pendingSavingThrow,

    // Computed
    player,
    effectiveStats,
    currentClass,
    currentZoneMeta,
    artifactsCount,
    artifactWeight,
    failedQuestsCount,
    activeNpcs,
    activeQuests,
    runCrossTalks,
    dynamicShopCatalog,
    hasKaelInRun,
    canDualWield,

    // Actions
    startNewRun,
    saveToLocalStorage,
    loadFromLocalStorage,
    deleteSavedGame,
    clearProfileMemory,
    refreshSavedMeta,
    openDialogue,
    advanceDialogue,
    interactWithNpc,
    interactWithMapObject,
    inspectLockedDoor,
    playCrossTalk,
    startBossBattle,
    finishCombatAndShowEnding,
    retryFromBeforeBoss,
    rematchBossWithCurrentSpecs,
    openMenu,
    closeMenu,
    togglePause,
    unequipSlot,
    equipFromStash,
    buyFromShop,
    returnToTitle,
    formatDialogueText,
    pushToast,
    dismissQuestResolution,
    confirmSavingThrowResult,
    syncBodyState,
    stopPlayTimer,
    isQuestFinished,

    // Combat actions
    playerCombatAttack,
    playerCombatSkill,
    playerCombatDefend,
    playerCombatLimitBreak,
    playerCombatUseItem,
    runBossCombatTurn,
    MAP_CONFIG,
  };
}
