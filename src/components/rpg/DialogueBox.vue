<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { ChevronRight, MessageSquareText } from 'lucide-vue-next';
import type { DialogueChoice, DialogueLine } from '../../game/types';
import { PROTAGONIST_ASSETS } from '../../game/data/assets';
import { NPCS } from '../../game/data/npcs';
import { soundEngine } from '../../game/engine/soundEngine';
import { useGameState } from '../../game/engine/useGameState';
import PortraitCrop from './PortraitCrop.vue';

const game = useGameState();

const session = computed(() => game.activeDialogue.value);
const currentLine = computed(() => {
  if (!session.value) return null;
  return session.value.lines[session.value.currentIndex] ?? null;
});

const fullText = computed(() =>
  currentLine.value ? game.formatDialogueText(currentLine.value.text) : '',
);

const revealedCount = ref(0);
let typingTimer: ReturnType<typeof setInterval> | null = null;
let typingTickCount = 0;

const displayedText = computed(() => fullText.value.slice(0, revealedCount.value));
const isFinishedTyping = computed(() => revealedCount.value >= fullText.value.length);

function resolveSpeakerVoiceId(line: DialogueLine | null): string {
  if (!line) return 'system';
  if (line.speakerType === 'boss') return 'boss';
  if (line.speakerType === 'npc' && line.speakerId) return line.speakerId;
  if (line.speakerType === 'player') return 'player';
  return 'system';
}

function startTypewriter() {
  if (typingTimer) clearInterval(typingTimer);
  revealedCount.value = 0;
  typingTickCount = 0;
  const text = fullText.value;
  const total = text.length;
  if (total === 0) return;

  const speakerVoiceId = resolveSpeakerVoiceId(currentLine.value);

  typingTimer = setInterval(() => {
    const prev = revealedCount.value;
    revealedCount.value = Math.min(total, prev + 2);
    typingTickCount += 1;

    // Dispara blip de voz único do personagem a cada ~2-3 caracteres alfanuméricos
    if (typingTickCount % 2 === 1) {
      const ch = text[prev] ?? '';
      if (/[a-zA-ZÀ-ÿ0-9]/.test(ch)) {
        soundEngine.playVoiceBlip(speakerVoiceId);
      }
    }

    if (revealedCount.value >= total && typingTimer) {
      clearInterval(typingTimer);
      typingTimer = null;
    }
  }, 20);
}

watch(
  () => [session.value?.id, session.value?.currentIndex],
  () => {
    startTypewriter();
  },
  { immediate: true },
);

const portraitSpec = computed<{
  sheet: 'protagonists' | 'boss' | 'npcs';
  index: number;
  moodLabel?: string;
} | null>(() => {
  const line = currentLine.value;
  if (!line) return null;
  if (line.speakerType === 'boss') {
    const expr = line.bossExpression ?? 0;
    return {
      sheet: 'boss',
      index: expr,
    };
  }
  if (line.speakerType === 'npc' && line.speakerId) {
    const npc = NPCS[line.speakerId];
    return {
      sheet: 'npcs',
      index: npc.faceIndex,
      moodLabel: npc.roleTitle,
    };
  }
  if (line.speakerType === 'player' && game.player.value) {
    const pAsset = PROTAGONIST_ASSETS[game.player.value.protagonistId];
    return {
      sheet: 'protagonists',
      index: pAsset.faceIndex,
      moodLabel: game.currentClass.value?.name,
    };
  }
  return null;
});

function handleAdvance() {
  if (!currentLine.value) return;
  if (!isFinishedTyping.value) {
    revealedCount.value = fullText.value.length;
    if (typingTimer) {
      clearInterval(typingTimer);
      typingTimer = null;
    }
    return;
  }
  if (currentLine.value.choices && currentLine.value.choices.length > 0) {
    return;
  }
  soundEngine.uiConfirm();
  game.advanceDialogue();
}

function handleChoice(choice: DialogueChoice) {
  soundEngine.uiConfirm();
  game.advanceDialogue(choice);
}

function onKeydown(e: KeyboardEvent) {
  if (!session.value || game.isPaused.value) return;
  if (e.key === 'Enter' || e.key === ' ' || e.key === 'e' || e.key === 'E') {
    if (currentLine.value?.choices?.length && isFinishedTyping.value) {
      return;
    }
    e.preventDefault();
    handleAdvance();
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
  if (typingTimer) clearInterval(typingTimer);
});
</script>

<template>
  <div
    v-if="session && currentLine"
    class="fixed inset-x-0 bottom-0 z-40 p-3 sm:p-5 pointer-events-none flex justify-center"
    data-testid="rpg-dialogue-box"
  >
    <div
      class="pointer-events-auto w-full max-w-[920px] rounded-xl bg-[#0c0e1d] border border-[#7c3aed]/80 shadow-[0_16px_48px_rgba(0,0,0,0.92)] overflow-hidden"
    >
      <!-- Header strip -->
      <div
        class="px-4 py-2 border-b border-slate-800/90 flex items-center justify-between gap-3 text-xs"
        :class="session.isCrossTalk ? 'bg-[#1a1038]' : 'bg-[#111327]'"
      >
        <div class="flex items-center gap-2 min-w-0">
          <MessageSquareText
            class="w-3.5 h-3.5 shrink-0"
            :class="session.isCrossTalk ? 'text-[#00ffff]' : 'text-violet-400'"
          />
          <span class="font-semibold text-slate-200 truncate">
            {{ session.title || currentLine.speakerName }}
          </span>
        </div>
        <span class="text-slate-400 tabular-nums shrink-0">
          {{ session.currentIndex + 1 }} / {{ session.lines.length }}
        </span>
      </div>

      <!-- Portrait + Speech Content -->
      <div
        class="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-5 items-start"
        @click="handleAdvance"
      >
        <div
          v-if="portraitSpec"
          class="shrink-0 flex flex-col items-center gap-1.5"
        >
          <PortraitCrop
            :sheet="portraitSpec.sheet"
            :index="portraitSpec.index"
            :size="108"
            :alt="currentLine.speakerName"
            class="rounded-lg border-2"
            :class="
              currentLine.speakerType === 'boss'
                ? 'border-[#7c3aed] shadow-[0_0_20px_rgba(124,58,237,0.35)]'
                : 'border-[#00ffff]/60'
            "
          />
          <span
            v-if="portraitSpec.moodLabel"
            class="text-[11px] text-slate-400 text-center max-w-[116px] leading-tight"
          >
            {{ portraitSpec.moodLabel }}
          </span>
        </div>

        <div class="flex-1 min-w-0 w-full space-y-3">
          <div class="flex items-baseline justify-between gap-2">
            <h3
              class="font-elden text-base sm:text-lg font-bold tracking-wide"
              :class="
                currentLine.speakerType === 'boss'
                  ? 'text-violet-300'
                  : currentLine.speakerType === 'system'
                    ? 'text-[#00ffff]'
                    : 'text-white'
              "
            >
              {{ currentLine.speakerName }}
            </h3>
          </div>

          <p class="text-slate-100 text-base leading-relaxed min-h-[3.5rem] select-none">
            {{ displayedText }}
          </p>

          <!-- Choices when present and typing finished -->
          <div
            v-if="currentLine.choices && currentLine.choices.length > 0 && isFinishedTyping"
            class="pt-1 flex flex-col gap-2"
            @click.stop
          >
            <button
              v-for="(choice, idx) in currentLine.choices"
              :key="idx"
              type="button"
              @mouseenter="soundEngine.uiHover()"
              @click="handleChoice(choice)"
              class="w-full text-left px-4 py-2.5 rounded-lg bg-[#151833] hover:bg-[#1f234a] border border-slate-700 hover:border-[#00ffff] text-sm font-semibold text-white flex items-center justify-between gap-3 transition-colors cursor-pointer"
            >
              <span>{{ choice.label }}</span>
              <ChevronRight class="w-4 h-4 text-[#00ffff] shrink-0" />
            </button>
          </div>

          <!-- Continue Prompt -->
          <div
            v-else
            class="pt-1 flex justify-end"
          >
            <button
              type="button"
              @click.stop="handleAdvance"
              class="px-4 py-2 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold tracking-wide flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>
                {{
                  !isFinishedTyping
                    ? 'Mostrar tudo'
                    : session.currentIndex + 1 < session.lines.length
                      ? 'Continuar'
                      : 'Fechar'
                }}
              </span>
              <ChevronRight class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
