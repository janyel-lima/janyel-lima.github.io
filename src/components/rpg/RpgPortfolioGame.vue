<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Coins,
  Dices,
  FileText,
  Home,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Zap,
} from 'lucide-vue-next';
import { SKILLS } from '../../game/data/classesAndSkills';
import { NPCS } from '../../game/data/npcs';
import { preloadAllGameAssets } from '../../game/engine/spriteCache';
import { soundEngine, type BgmTrackId } from '../../game/engine/soundEngine';
import { useGameState } from '../../game/engine/useGameState';
import StartScreen from './StartScreen.vue';
import OfficeMap from './OfficeMap.vue';
import DialogueBox from './DialogueBox.vue';
import BattleArena from './BattleArena.vue';
import MenuOverlay from './MenuOverlay.vue';

const emit = defineEmits<{
  (e: 'open-express-cv'): void;
}>();

const game = useGameState();

const questResolution = computed(() => game.lastQuestResolution.value);
const pendingRoll = computed(() => game.pendingSavingThrow.value);
const isDiceRolling = ref(false);
const displayedDieNumber = ref(20);
let diceAnimTimer: ReturnType<typeof setInterval> | null = null;

const pendingRollInfo = computed(() => {
  const val = pendingRoll.value;
  if (!val) return null;
  if (val.mode === 'mystery-event') {
    const r = val.resolution.roll;
    return {
      eyebrow: 'Investigação ??? · 1d20',
      title: val.structureLabel,
      subtitle: val.option.label,
      statKey: val.option.statKey.toUpperCase(),
      d20Roll: r.d20Roll,
      modifier: r.modifier,
      total: r.total,
      dc: r.dc,
      passed: r.passed,
      verdictLabel: r.verdictLabel,
      summary: r.passed
        ? 'Sucesso na investigação! Clique abaixo para revelar o que você encontrou.'
        : 'Falha na investigação! Clique abaixo para descobrir as consequências.',
    };
  }
  const r = val.result;
  return {
    eyebrow: `${val.stepTitle} · 1d20`,
    title: val.questTitle,
    subtitle: val.approach.label,
    statKey: val.approach.statKey.toUpperCase(),
    d20Roll: r.d20Roll,
    modifier: r.modifier,
    total: r.total,
    dc: r.dc,
    passed: r.passed,
    verdictLabel: r.verdictLabel,
    summary: r.passed
      ? r.bossImpressed
        ? 'Etapa aprovada com maestria! Você impressionou Janyel (+50 G de bônus se concluir 3/3).'
        : 'Etapa aprovada! Quanto mais etapas aprovar (1/3 Protótipo · 2/3 MVP · 3/3 Lendário), melhor a recompensa.'
      : 'A sorte não ajudou nesta etapa. Continue para as próximas etapas ou conclua o que restou!',
  };
});

watch(
  pendingRoll,
  (val) => {
    if (diceAnimTimer) {
      clearInterval(diceAnimTimer);
      diceAnimTimer = null;
    }
    if (!val) {
      isDiceRolling.value = false;
      return;
    }
    const targetRoll = val.mode === 'mystery-event' ? val.resolution.roll : val.result;
    isDiceRolling.value = true;
    let ticks = 0;
    diceAnimTimer = setInterval(() => {
      ticks += 1;
      displayedDieNumber.value = ((ticks * 7 + Math.floor(Math.random() * 20)) % 20) + 1;
      if (ticks >= 11) {
        if (diceAnimTimer) {
          clearInterval(diceAnimTimer);
          diceAnimTimer = null;
        }
        displayedDieNumber.value = targetRoll.d20Roll;
        isDiceRolling.value = false;
        if (targetRoll.passed) {
          soundEngine.artifactGet();
        } else {
          soundEngine.debuff();
        }
      }
    }, 58);
  },
  { immediate: true },
);

const desiredBgmTrack = computed<BgmTrackId>(() => {
  const scr = game.screen.value;
  if (scr === 'title') return 'title';
  if (scr === 'ending') {
    return game.endingType.value === 'defeat' ? 'gameover' : 'victory';
  }
  const combat = game.combatState.value;
  if (scr === 'combat' || (scr === 'dialogue' && combat)) {
    if (combat && combat.bossStats.maxHp > 0 && combat.bossHp > 0) {
      const ratio = combat.bossHp / combat.bossStats.maxHp;
      if (ratio < 0.3) return 'boss_p2';
    }
    if (combat && combat.phase === 'victory') return 'victory';
    if (combat && combat.phase === 'defeat') return 'gameover';
    return 'boss_p1';
  }
  return 'office';
});

watch(
  desiredBgmTrack,
  (track) => {
    soundEngine.playBgm(track);
  },
  { immediate: true },
);

function handleOpenExpressCv() {
  soundEngine.uiConfirm();
  soundEngine.pauseBgm();
  game.closeMenu();
  if (game.isPaused.value) {
    game.togglePause();
  }
  emit('open-express-cv');
}

function handleRestartRun() {
  const player = game.player.value;
  soundEngine.uiConfirm();
  if (game.isPaused.value) {
    game.togglePause();
  }
  game.startNewRun(
    player?.name ?? 'Recrutador',
    player?.protagonistId ?? 'protag-m-a',
  );
}

function handleReturnTitle() {
  soundEngine.uiCancel();
  game.returnToTitle();
}

function onGlobalKeyDown(e: KeyboardEvent) {
  const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
  if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

  if (e.key === 'Escape') {
    if (game.pendingSavingThrow.value) {
      e.preventDefault();
      return;
    }
    if (game.lastQuestResolution.value) {
      e.preventDefault();
      game.dismissQuestResolution();
      return;
    }
    if (game.menuOpen.value) {
      e.preventDefault();
      game.closeMenu();
      return;
    }
    if (
      game.screen.value === 'overworld' ||
      game.screen.value === 'combat'
    ) {
      e.preventDefault();
      game.togglePause();
    }
    return;
  }

  if (
    (e.key === 'p' || e.key === 'P') &&
    !game.menuOpen.value &&
    !game.activeDialogue.value &&
    !game.lastQuestResolution.value &&
    !game.pendingSavingThrow.value &&
    (game.screen.value === 'overworld' || game.screen.value === 'combat')
  ) {
    e.preventDefault();
    game.togglePause();
  }
}

onMounted(() => {
  void preloadAllGameAssets();
  game.syncBodyState();
  soundEngine.playBgm(desiredBgmTrack.value);
  window.addEventListener('keydown', onGlobalKeyDown);

  const params = new URLSearchParams(window.location.search);
  if (params.get('battle') === '1' && !game.saveState.value) {
    game.startNewRun('Recrutador', 'protag-m-a', { skipOpeningDialogue: true });
    game.startBossBattle();
  } else if (params.get('autostart') === '1' && !game.saveState.value) {
    game.startNewRun('Recrutador', 'protag-m-a', { skipOpeningDialogue: true });
  }
});

onUnmounted(() => {
  if (diceAnimTimer) clearInterval(diceAnimTimer);
  window.removeEventListener('keydown', onGlobalKeyDown);
  game.stopPlayTimer();
  soundEngine.pauseBgm();
});
</script>

<template>
  <div
    class="relative w-full min-h-screen bg-[#0a0b14] text-[#f3f4f8] selection:bg-[#7c3aed]/50 selection:text-white"
    data-testid="rpg-portfolio-game"
  >
    <!-- TELA INICIAL -->
    <StartScreen
      v-if="game.screen.value === 'title'"
      @open-express-cv="handleOpenExpressCv"
    />

    <!-- EXPLORAÇÃO OVERWORLD (ORION CORP) -->
    <OfficeMap
      v-else-if="
        game.screen.value === 'overworld' ||
        (game.screen.value === 'dialogue' && !game.combatState.value)
      "
      @open-express-cv="handleOpenExpressCv"
    />

    <!-- ARENA DE COMBATE FINAL FANTASY -->
    <BattleArena
      v-else-if="
        game.screen.value === 'combat' ||
        (game.screen.value === 'dialogue' && Boolean(game.combatState.value))
      "
    />

    <!-- TELA DE FINAL & DOSSIÊ DE CONTRATAÇÃO -->
    <MenuOverlay
      v-else-if="game.screen.value === 'ending'"
      mode="ending"
      @open-express-cv="handleOpenExpressCv"
    />

    <!-- CAIXA DE DIÁLOGO CLÁSSICA (SOBREPOSTA AO MAPA OU COMBATE) -->
    <DialogueBox v-if="game.activeDialogue.value" />

    <!-- MENU OVERLAY (INVENTÁRIO 6 SLOTS, LOJA DINÂMICA, QUESTS, SAVE/LOAD) -->
    <MenuOverlay
      v-if="game.menuOpen.value"
      mode="menu"
      @open-express-cv="handleOpenExpressCv"
    />

    <!-- MODAL DE TESTE DE SALVAGUARDA / INVESTIGAÇÃO (D20) -->
    <div
      v-if="pendingRollInfo"
      class="fixed inset-0 z-[58] bg-black/82 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Teste de Salvaguarda D20"
      data-testid="saving-throw-modal"
    >
      <div
        class="w-full max-w-md rounded-2xl bg-[#0e1022] border shadow-[0_24px_64px_rgba(0,0,0,0.92)] p-6 space-y-5"
        :class="
          isDiceRolling
            ? 'border-[#7c3aed]/80'
            : pendingRollInfo.passed
              ? 'border-[#00ffff]'
              : 'border-rose-500'
        "
      >
        <div class="text-center space-y-1">
          <div class="text-xs font-extrabold uppercase tracking-widest text-violet-300 flex items-center justify-center gap-1.5">
            <Dices class="w-4 h-4 text-[#00ffff]" />
            <span>{{ pendingRollInfo.eyebrow }}</span>
          </div>
          <h3 class="font-elden text-xl font-bold text-white">
            {{ pendingRollInfo.title }}
          </h3>
          <p class="text-xs text-slate-300 leading-snug">
            {{ pendingRollInfo.subtitle }}
          </p>
        </div>

        <!-- D20 Display -->
        <div class="flex flex-col items-center gap-3 py-2">
          <div
            class="w-24 h-24 rounded-2xl border-2 flex flex-col items-center justify-center transition-colors shadow-[0_0_28px_rgba(124,58,237,0.35)]"
            :class="
              isDiceRolling
                ? 'bg-[#171a38] border-[#7c3aed] text-white'
                : pendingRollInfo.passed
                  ? 'bg-cyan-950/50 border-[#00ffff] text-[#00ffff]'
                  : 'bg-rose-950/50 border-rose-500 text-rose-300'
            "
          >
            <span class="text-[10px] font-bold uppercase tracking-widest text-slate-400">D20</span>
            <span class="font-elden text-4xl font-extrabold tabular-nums">
              {{ displayedDieNumber }}
            </span>
          </div>

          <!-- Cálculo D20 + Mod vs CD -->
          <div class="w-full grid grid-cols-3 gap-2 text-center text-xs tabular-nums">
            <div class="p-2.5 rounded-lg bg-[#141730] border border-slate-800">
              <div class="text-[10px] text-slate-400">Dado + {{ pendingRollInfo.statKey }}</div>
              <div class="font-bold text-white mt-0.5">
                {{ isDiceRolling ? '...' : `${pendingRollInfo.d20Roll} + ${pendingRollInfo.modifier}` }}
              </div>
            </div>
            <div class="p-2.5 rounded-lg bg-[#141730] border border-slate-800">
              <div class="text-[10px] text-slate-400">Resultado Final</div>
              <div class="font-extrabold text-[#00ffff] text-sm mt-0.5">
                {{ isDiceRolling ? '...' : pendingRollInfo.total }}
              </div>
            </div>
            <div class="p-2.5 rounded-lg bg-[#141730] border border-slate-800">
              <div class="text-[10px] text-slate-400">Dificuldade (CD)</div>
              <div class="font-bold text-violet-300 text-sm mt-0.5">
                CD {{ pendingRollInfo.dc }}
              </div>
            </div>
          </div>

          <div
            v-if="!isDiceRolling"
            class="w-full p-3 rounded-xl border text-center space-y-1"
            :class="
              pendingRollInfo.passed
                ? 'bg-cyan-950/30 border-[#00ffff]/60 text-[#00ffff]'
                : 'bg-rose-950/30 border-rose-500/60 text-rose-300'
            "
          >
            <div class="text-sm font-extrabold">
              {{ pendingRollInfo.verdictLabel }}
            </div>
            <div class="text-[11px] text-slate-200">
              {{ pendingRollInfo.summary }}
            </div>
          </div>
          <div v-else class="text-xs text-slate-400 font-semibold py-2">
            Rolando dado de salvaguarda...
          </div>
        </div>

        <button
          type="button"
          :disabled="isDiceRolling"
          data-testid="confirm-saving-throw-btn"
          @click="game.confirmSavingThrowResult()"
          class="w-full py-3 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] disabled:opacity-45 text-white font-bold text-sm transition-colors cursor-pointer"
        >
          {{ isDiceRolling ? 'Aguarde o resultado...' : 'Aplicar Resultado' }}
        </button>
      </div>
    </div>

    <!-- MODAL DE DESFECHO DE QUEST (LENDÁRIO 3/3 · MVP 2/3 · PROTÓTIPO 1/3 · FALHA 0/3) -->
    <div
      v-if="questResolution"
      class="fixed inset-0 z-[55] bg-black/80 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Resultado da Quest"
      data-testid="quest-resolution-modal"
    >
      <div
        class="w-full max-w-lg rounded-2xl bg-[#0e1022] border shadow-[0_24px_64px_rgba(0,0,0,0.9)] p-6 space-y-5"
        :class="
          questResolution.outcome === 'completed_full'
            ? 'border-[#00ffff]/80'
            : questResolution.outcome === 'completed_mvp'
              ? 'border-sky-400/80'
              : questResolution.outcome === 'completed_partial'
                ? 'border-amber-400/80'
                : 'border-rose-500/80'
        "
      >
        <div class="flex items-start justify-between gap-3 border-b border-slate-800 pb-3.5">
          <div class="space-y-1">
            <div
              class="text-xs font-extrabold uppercase tracking-widest flex items-center gap-1.5"
              :class="
                questResolution.outcome === 'completed_full'
                  ? 'text-[#00ffff]'
                  : questResolution.outcome === 'completed_mvp'
                    ? 'text-sky-300'
                    : questResolution.outcome === 'completed_partial'
                      ? 'text-amber-300'
                      : 'text-rose-400'
              "
            >
              <CheckCircle2 v-if="questResolution.outcome === 'completed_full' || questResolution.outcome === 'completed_mvp'" class="w-4 h-4" />
              <Award v-else-if="questResolution.outcome === 'completed_partial'" class="w-4 h-4" />
              <AlertTriangle v-else class="w-4 h-4" />
              <span>
                {{
                  questResolution.outcome === 'completed_full'
                    ? 'Lendário Completo (3/3) · Selo Aprovado'
                    : questResolution.outcome === 'completed_mvp'
                      ? 'Entrega MVP (2/3) · Selo Prata'
                      : questResolution.outcome === 'completed_partial'
                        ? 'Protótipo (1/3) · Entrega Parcial'
                        : 'Quest Falhou (0/3) · Selo Crítico'
                }}
              </span>
            </div>
            <h3 class="font-elden text-xl font-bold text-white">
              {{ questResolution.questTitle }}
            </h3>
            <p class="text-xs text-slate-400">
              {{ NPCS[questResolution.npcId].name }} · {{ NPCS[questResolution.npcId].roleTitle }}
            </p>
          </div>
        </div>

        <!-- Recompensa Financeira em G + Bônus do Boss -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="p-3.5 rounded-xl bg-[#141730] border border-slate-800 space-y-1">
            <div class="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Coins class="w-3.5 h-3.5 text-amber-300" />
              <span>Créditos Corporativos</span>
            </div>
            <div class="text-xl font-extrabold text-[#00ffff] tabular-nums">
              +{{ questResolution.goldGained }} G
            </div>
            <div
              v-if="questResolution.bossBonusGold > 0"
              class="text-[11px] font-bold text-emerald-300"
            >
              Inclui +{{ questResolution.bossBonusGold }} G por impressionar o Boss!
            </div>
            <div
              v-else-if="questResolution.outcome === 'completed_mvp'"
              class="text-[11px] text-sky-300"
            >
              85% da recompensa base (MVP 2/3)
            </div>
            <div
              v-else-if="questResolution.outcome === 'completed_partial'"
              class="text-[11px] text-amber-300"
            >
              50% da recompensa base (Protótipo 1/3)
            </div>
          </div>

          <div class="p-3.5 rounded-xl bg-[#141730] border border-slate-800 space-y-1">
            <div class="text-[11px] text-slate-400">Impacto na Entrevista Final</div>
            <div
              class="text-sm font-bold"
              :class="
                questResolution.outcome === 'completed_full'
                  ? 'text-emerald-300'
                  : questResolution.outcome === 'completed_mvp'
                    ? 'text-sky-300'
                    : questResolution.outcome === 'completed_partial'
                      ? 'text-amber-300'
                      : 'text-rose-400'
              "
            >
              {{
                questResolution.outcome === 'completed_full'
                  ? '+1.0 Artefato Lendário (Redução Total)'
                  : questResolution.outcome === 'completed_mvp'
                    ? '+0.8 Artefato MVP (Redução Forte)'
                    : questResolution.outcome === 'completed_partial'
                      ? '+0.5 Protótipo (Redução Parcial)'
                      : 'Boss ganha +1 Carga de Pressão (+25%)'
              }}
            </div>
            <div
              v-if="questResolution.bonusConsumableName"
              class="text-[11px] text-violet-300"
            >
              Cortesia: {{ questResolution.bonusConsumableName }}
            </div>
          </div>
        </div>

        <!-- Artefato / MVP / Protótipo & Skills -->
        <div
          v-if="questResolution.primaryArtifact"
          class="p-4 rounded-xl bg-[#151836] border border-[#7c3aed]/70 space-y-2"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="text-sm font-bold text-[#00ffff]">
              {{ questResolution.primaryArtifact.name }}
            </span>
            <span
              class="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-xs border"
              :class="
                questResolution.primaryArtifact.isPrototype
                  ? 'border-amber-400/60 bg-amber-500/15 text-amber-300'
                  : questResolution.primaryArtifact.isMvp
                    ? 'border-sky-400/60 bg-sky-500/15 text-sky-300'
                    : 'border-[#00ffff]/60 bg-[#00ffff]/15 text-[#00ffff]'
              "
            >
              {{
                questResolution.primaryArtifact.isPrototype
                  ? 'Protótipo'
                  : questResolution.primaryArtifact.isMvp
                    ? 'MVP'
                    : 'Lendário'
              }}
            </span>
          </div>
          <p class="text-xs text-slate-300">{{ questResolution.smartMatchReason }}</p>
          <div class="flex flex-wrap gap-2 pt-1 text-xs">
            <span
              v-if="questResolution.activeSkillId && SKILLS[questResolution.activeSkillId]"
              class="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#0c0f24] border border-[#00ffff]/40 text-[#00ffff] font-semibold"
            >
              <Zap class="w-3 h-3" />
              Ativa: {{ SKILLS[questResolution.activeSkillId].name }}
            </span>
            <span
              v-if="questResolution.passiveSkillId && SKILLS[questResolution.passiveSkillId]"
              class="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#0c0f24] border border-violet-500/40 text-violet-200 font-semibold"
            >
              <Sparkles class="w-3 h-3" />
              Passiva: {{ SKILLS[questResolution.passiveSkillId].name }}
            </span>
          </div>
        </div>

        <div
          v-else
          class="p-4 rounded-xl bg-rose-950/35 border border-rose-500/50 text-xs text-rose-200 leading-relaxed"
        >
          Nenhum artefato ou skill foi desbloqueado. Janyel registrou a ocorrência e iniciará o combate final com
          <strong>+25% na barra de Pressão da Entrevista</strong>.
        </div>

        <button
          type="button"
          @click="game.dismissQuestResolution()"
          class="w-full py-3 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-bold text-sm transition-colors cursor-pointer"
        >
          Continuar Exploração
        </button>
      </div>
    </div>

    <!-- MODAL DE PAUSA (ESC / P) -->
    <div
      v-if="game.isPaused.value"
      class="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Jogo Pausado"
      data-testid="rpg-pause-modal"
    >
      <div class="w-full max-w-md rounded-2xl bg-[#0f1224] border border-[#7c3aed]/70 shadow-[0_24px_60px_rgba(0,0,0,0.85)] p-6 space-y-5">
        <div class="text-center space-y-1">
          <div class="text-xs font-bold tracking-widest uppercase text-[#00ffff]">
            Orion Corp · Pausa
          </div>
          <h2 class="font-elden text-2xl font-bold text-white">
            Entrevista Pausada
          </h2>
          <p class="text-xs text-slate-400">
            Pressione Esc ou P para continuar sua jornada.
          </p>
        </div>

        <div class="space-y-2.5">
          <button
            type="button"
            @click="game.togglePause()"
            class="w-full py-3 px-4 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Play class="w-4 h-4" />
            <span>Retomar Jogo</span>
          </button>

          <button
            type="button"
            @click="game.saveToLocalStorage(false)"
            class="w-full py-2.5 px-4 rounded-xl bg-[#181c36] hover:bg-[#22274a] border border-slate-700 text-slate-100 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Save class="w-4 h-4 text-[#00ffff]" />
            <span>Salvar Progresso Agora</span>
          </button>

          <button
            type="button"
            @click="handleRestartRun"
            class="w-full py-2.5 px-4 rounded-xl bg-[#181c36] hover:bg-[#22274a] border border-slate-700 text-violet-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw class="w-4 h-4" />
            <span>Reiniciar com Nova Run</span>
          </button>

          <button
            type="button"
            @click="handleOpenExpressCv"
            class="w-full py-2.5 px-4 rounded-xl bg-[#00ffff] hover:bg-cyan-300 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <FileText class="w-4 h-4" />
            <span>Voltar ao Portfólio (Modo Express)</span>
          </button>

          <button
            type="button"
            @click="handleReturnTitle"
            class="w-full py-2.5 px-4 rounded-xl bg-transparent hover:bg-white/5 border border-slate-700 text-slate-300 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Home class="w-3.5 h-3.5" />
            <span>Voltar à Tela Inicial</span>
          </button>
        </div>
      </div>
    </div>

    <!-- TOASTS DE FEEDBACK -->
    <div
      v-if="game.toasts.value.length > 0"
      class="fixed top-16 right-4 z-[60] flex flex-col gap-2 max-w-sm pointer-events-none"
      aria-live="polite"
    >
      <div
        v-for="toast in game.toasts.value"
        :key="toast.id"
        class="px-4 py-2.5 rounded-xl border text-xs font-semibold shadow-lg flex items-center gap-2"
        :class="
          toast.tone === 'reward'
            ? 'bg-[#171232] border-[#00ffff] text-white'
            : toast.tone === 'warning'
              ? 'bg-[#2a121d] border-rose-500/80 text-rose-100'
              : 'bg-[#12152b] border-[#7c3aed]/80 text-slate-100'
        "
      >
        <Sparkles
          v-if="toast.tone === 'reward'"
          class="w-4 h-4 text-[#00ffff] shrink-0"
        />
        <span>{{ toast.text }}</span>
      </div>
    </div>
  </div>
</template>
