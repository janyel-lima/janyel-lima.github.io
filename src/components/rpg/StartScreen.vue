<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { ArrowRight, FileText, RotateCcw, Sparkles, Trash2, UserCheck } from 'lucide-vue-next';
import type { ProtagonistId } from '../../game/types';
import { PROTAGONIST_LIST } from '../../game/data/assets';
import { soundEngine } from '../../game/engine/soundEngine';
import { useGameState } from '../../game/engine/useGameState';
import AudioControls from './AudioControls.vue';
import PortraitCrop from './PortraitCrop.vue';

const emit = defineEmits<{
  (e: 'open-express-cv'): void;
}>();

const game = useGameState();

const recruiterName = ref('');
const selectedProtag = ref<ProtagonistId>('protag-m-a');
const nameError = ref('');
const nameInputRef = ref<HTMLInputElement | null>(null);

const selectedAsset = computed(
  () => PROTAGONIST_LIST.find((p) => p.id === selectedProtag.value) ?? PROTAGONIST_LIST[0],
);

const savedInfo = computed(() => game.savedSnapshotMeta.value);
const profileMeta = computed(() => game.profileMeta.value);
const confirmDeleteSave = ref(false);
const confirmClearHistory = ref(false);

function selectAvatar(id: ProtagonistId) {
  selectedProtag.value = id;
  soundEngine.uiConfirm();
}

function handleStartGame() {
  const trimmed = recruiterName.value.trim();
  if (!trimmed) {
    nameError.value = 'Digite seu nome de recrutador para iniciar a entrevista.';
    nameInputRef.value?.focus();
    soundEngine.uiCancel();
    return;
  }
  nameError.value = '';
  soundEngine.uiConfirm();
  (document.activeElement as HTMLElement | null)?.blur?.();
  game.startNewRun(trimmed, selectedProtag.value);
}

function handleContinueSave() {
  soundEngine.uiConfirm();
  (document.activeElement as HTMLElement | null)?.blur?.();
  game.loadFromLocalStorage();
}

function handleConfirmDeleteSave() {
  game.deleteSavedGame(true);
  confirmDeleteSave.value = false;
}

function handleConfirmClearHistory() {
  game.clearProfileMemory(true);
  confirmClearHistory.value = false;
}

function handleExpressCv() {
  soundEngine.uiCancel();
  emit('open-express-cv');
}

function formatSavedDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function onKeydown(e: KeyboardEvent) {
  const isTyping = document.activeElement === nameInputRef.value;
  if (e.key === 'Enter' && (isTyping || recruiterName.value.trim().length > 0)) {
    e.preventDefault();
    handleStartGame();
  } else if (e.key === ' ' && !isTyping) {
    e.preventDefault();
    if (!recruiterName.value.trim()) {
      recruiterName.value = 'Recrutador';
    }
    handleStartGame();
  }
}

onMounted(() => {
  game.refreshSavedMeta();
  window.addEventListener('keydown', onKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <section
    class="min-h-screen w-full bg-[#0a0b14] text-[#f3f4f8] relative overflow-x-hidden flex flex-col justify-between"
    data-testid="rpg-start-screen"
  >
    <!-- Top HUD Audio Controls -->
    <div class="relative z-20 w-full max-w-[1260px] mx-auto px-6 sm:px-10 pt-5 flex items-center justify-end">
      <AudioControls />
    </div>

    <!-- Subtle architectural blueprint grid & arcane top wash (60% calm obsidian negative space) -->
    <div
      class="pointer-events-none absolute inset-0 opacity-35"
      aria-hidden="true"
      style="
        background-image:
          radial-gradient(ellipse 68% 50% at 72% 28%, rgba(124, 58, 237, 0.24), transparent 70%),
          radial-gradient(ellipse 46% 36% at 18% 82%, rgba(0, 255, 255, 0.08), transparent 68%),
          linear-gradient(rgba(124, 58, 237, 0.06) 1px, transparent 1px),
          linear-gradient(90deg, rgba(124, 58, 237, 0.06) 1px, transparent 1px);
        background-size: 100% 100%, 100% 100%, 48px 48px, 48px 48px;
      "
    />

    <!-- Main 2-column desktop stage -->
    <main class="relative z-10 flex-1 w-full max-w-[1260px] mx-auto px-6 sm:px-10 py-6 lg:py-8 flex items-center">
      <div class="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <!-- LEFT COLUMN: Custom SVG Title Emblem + Recruiter Form + Primary Actions -->
        <div class="lg:col-span-6 space-y-7">
          <!-- Bespoke Inline SVG Title Lockup -->
          <div class="space-y-3">
            <svg
              viewBox="0 0 420 84"
              class="w-full max-w-[400px] h-auto"
              role="img"
              aria-label="Orion Corp — Desafio ao Recrutador"
            >
              <!-- Arcane Corporate Crest Emblem -->
              <g transform="translate(4, 6)">
                <polygon
                  points="32,2 60,18 60,52 32,68 4,52 4,18"
                  fill="#121428"
                  stroke="#7c3aed"
                  stroke-width="2"
                />
                <polygon
                  points="32,10 52,22 52,48 32,60 12,48 12,22"
                  fill="none"
                  stroke="#00ffff"
                  stroke-opacity="0.55"
                  stroke-width="1.2"
                />
                <path
                  d="M32 18 L42 35 L32 52 L22 35 Z"
                  fill="#7c3aed"
                  fill-opacity="0.35"
                  stroke="#00ffff"
                  stroke-width="1.5"
                />
                <circle cx="32" cy="35" r="4" fill="#00ffff" />
              </g>
              <!-- Wordmark -->
              <text
                x="82"
                y="26"
                fill="#00ffff"
                font-family="Orbitron, Rajdhani, sans-serif"
                font-size="11"
                font-weight="700"
                letter-spacing="4"
              >
                ORION CORP · ENTREVISTA RPG
              </text>
              <text
                x="82"
                y="55"
                fill="#f3f4f8"
                font-family="Cinzel, Georgia, serif"
                font-size="27"
                font-weight="800"
                letter-spacing="1.2"
              >
                DESAFIO AO
              </text>
              <text
                x="82"
                y="79"
                fill="#c4b5fd"
                font-family="Cinzel, Georgia, serif"
                font-size="25"
                font-weight="700"
                letter-spacing="1.5"
              >
                RECRUTADOR
              </text>
            </svg>

            <p class="text-slate-300 text-base leading-relaxed max-w-[50ch]">
              Explore o escritório da Orion Corp, converse com 3 colegas sorteados nesta run,
              reúna artefatos lendários (e <strong class="text-[#00ffff] font-semibold">Créditos G</strong>) e enfrente
              <strong class="text-white font-semibold">Janyel Lima</strong> na entrevista técnica final.
            </p>
          </div>

          <!-- Recruiter Name Input -->
          <div class="space-y-2 max-w-md">
            <label
              for="recruiter-name-input"
              class="block text-sm font-semibold text-slate-200 tracking-wide"
            >
              Nome do Recrutador
            </label>
            <input
              id="recruiter-name-input"
              ref="nameInputRef"
              v-model="recruiterName"
              type="text"
              maxlength="24"
              autocomplete="name"
              placeholder="Ex: Marina, Rafael, Tech Recruiter..."
              class="w-full px-4 py-3 bg-[#111324] border border-slate-700/80 rounded-lg text-white placeholder:text-slate-500 text-base focus:outline-none focus:border-[#00ffff] focus:ring-2 focus:ring-[#00ffff]/25 transition-colors"
              @input="nameError = ''"
            />
            <p
              v-if="nameError"
              role="alert"
              class="text-sm text-rose-400 font-medium"
            >
              {{ nameError }}
            </p>
          </div>

          <!-- Primary & Secondary Menu Actions -->
          <div class="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
            <button
              type="button"
              data-start="true"
              @mouseenter="soundEngine.uiHover()"
              @click="handleStartGame"
              class="px-6 py-3.5 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] active:scale-[0.99] text-white font-bold text-base tracking-wide flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-[0_0_24px_rgba(124,58,237,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00ffff] whitespace-nowrap shrink-0"
            >
              <span>Iniciar Entrevista</span>
              <ArrowRight class="w-4 h-4 shrink-0" />
            </button>

            <button
              v-if="savedInfo"
              type="button"
              @mouseenter="soundEngine.uiHover()"
              @click="handleContinueSave"
              class="px-5 py-3.5 rounded-lg bg-[#15182e] hover:bg-[#1d2140] border border-[#00ffff]/45 text-[#00ffff] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw class="w-4 h-4 shrink-0" />
              <span>Continuar ({{ savedInfo.playerName }})</span>
            </button>

            <button
              type="button"
              @mouseenter="soundEngine.uiHover()"
              @click="handleExpressCv"
              class="px-5 py-3.5 rounded-lg bg-transparent hover:bg-white/5 border border-slate-700 text-slate-200 hover:text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              data-testid="start-express-cv-btn"
            >
              <FileText class="w-4 h-4 text-[#00ffff] shrink-0" />
              <span>Modo Express (Voltar ao Portfólio)</span>
            </button>
          </div>

          <!-- Save Management & Run History Card -->
          <div
            v-if="savedInfo || profileMeta.totalRunsStarted > 0"
            class="p-3.5 rounded-xl bg-[#111324] border border-slate-800/90 space-y-2.5 max-w-xl"
            data-testid="start-save-manager"
          >
            <div v-if="savedInfo" class="flex flex-wrap items-start justify-between gap-2.5">
              <div class="text-xs text-slate-300 space-y-0.5 tabular-nums min-w-0">
                <div class="font-bold text-white flex flex-wrap items-center gap-x-2">
                  <span>Save gravado: {{ savedInfo.playerName }}</span>
                  <span class="text-violet-300 font-semibold">{{ savedInfo.className }}</span>
                </div>
                <div class="text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>{{ savedInfo.artifactWeight.toFixed(1) }}/3.0 Artefatos</span>
                  <span aria-hidden="true">·</span>
                  <span class="text-[#00ffff]">{{ savedInfo.gold }} G</span>
                  <span v-if="savedInfo.savedAt" aria-hidden="true">·</span>
                  <span v-if="savedInfo.savedAt">{{ formatSavedDate(savedInfo.savedAt) }}</span>
                </div>
                <div
                  v-if="savedInfo.activeNpcNames.length > 0"
                  class="text-[11px] text-slate-400 truncate"
                >
                  Equipe na sala: {{ savedInfo.activeNpcNames.join(', ') }}
                </div>
              </div>

              <div class="flex items-center gap-1.5 shrink-0">
                <template v-if="!confirmDeleteSave">
                  <button
                    type="button"
                    data-testid="delete-save-btn"
                    @click="confirmDeleteSave = true"
                    class="px-2.5 py-1.5 rounded-lg bg-rose-950/50 hover:bg-rose-900/70 border border-rose-500/45 text-rose-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                    <span>Apagar Save</span>
                  </button>
                </template>
                <template v-else>
                  <button
                    type="button"
                    data-testid="confirm-delete-save-btn"
                    @click="handleConfirmDeleteSave"
                    class="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Confirmar Exclusão
                  </button>
                  <button
                    type="button"
                    @click="confirmDeleteSave = false"
                    class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                </template>
              </div>
            </div>

            <div
              v-if="profileMeta.totalRunsStarted > 0"
              class="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 tabular-nums"
            >
              <span>
                Histórico de Runs: <strong class="text-slate-200">{{ profileMeta.totalRunsStarted }}</strong>
                · Vitórias: <strong class="text-emerald-300">{{ profileMeta.totalVictories }}</strong>
                · NPCs que já te conhecem: <strong class="text-violet-300">{{ profileMeta.knownNpcIds.length }}/8</strong>
              </span>
              <div class="flex items-center gap-1.5">
                <template v-if="!confirmClearHistory">
                  <button
                    type="button"
                    data-testid="clear-history-btn"
                    @click="confirmClearHistory = true"
                    class="text-slate-400 hover:text-rose-300 underline cursor-pointer"
                  >
                    Resetar histórico
                  </button>
                </template>
                <template v-else>
                  <button
                    type="button"
                    data-testid="confirm-clear-history-btn"
                    @click="handleConfirmClearHistory"
                    class="text-rose-300 font-bold hover:underline cursor-pointer"
                  >
                    Confirmar reset
                  </button>
                  <button
                    type="button"
                    @click="confirmClearHistory = false"
                    class="text-slate-400 hover:text-white cursor-pointer"
                  >
                    Cancelar
                  </button>
                </template>
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT COLUMN: Interactive 4-Protagonist Selector -->
        <div class="lg:col-span-6 space-y-5">
          <div class="flex items-baseline justify-between gap-4 border-b border-slate-800 pb-3">
            <h2 class="font-elden text-lg font-bold text-white tracking-wide">
              Escolha seu Avatar
            </h2>
            <span class="text-xs text-slate-400 tabular-nums">
              4 Protagonistas · 56 Runs possíveis
            </span>
          </div>

          <div
            class="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
            role="radiogroup"
            aria-label="Selecionar protagonista"
          >
            <button
              v-for="protag in PROTAGONIST_LIST"
              :key="protag.id"
              type="button"
              role="radio"
              :aria-checked="selectedProtag === protag.id"
              @mouseenter="soundEngine.uiHover()"
              @click="selectAvatar(protag.id)"
              class="group text-left p-3.5 rounded-xl border transition-all cursor-pointer flex items-center gap-3.5 focus-visible:outline-2 focus-visible:outline-[#00ffff]"
              :class="
                selectedProtag === protag.id
                  ? 'bg-[#161830] border-[#00ffff] shadow-[0_0_20px_rgba(0,255,255,0.14)]'
                  : 'bg-[#101222] border-slate-800 hover:border-[#7c3aed]/70 hover:bg-[#14172b]'
              "
            >
              <PortraitCrop
                sheet="protagonists"
                :index="protag.faceIndex"
                :size="72"
                :alt="protag.label"
                class="rounded-lg border border-slate-700/80"
              />
              <div class="min-w-0 flex-1 space-y-1">
                <div class="flex items-center justify-between gap-1">
                  <span class="font-bold text-sm text-white truncate">
                    {{ protag.label }}
                  </span>
                  <UserCheck
                    v-if="selectedProtag === protag.id"
                    class="w-4 h-4 text-[#00ffff] shrink-0"
                  />
                </div>
                <p class="text-xs text-violet-300 font-medium truncate">
                  {{ protag.shortTitle }}
                </p>
                <p class="text-xs text-slate-400 line-clamp-2 leading-snug">
                  {{ protag.combatSheet.vfxTheme }}
                </p>
              </div>
            </button>
          </div>

          <!-- Selected Protagonist Highlight Strip -->
          <div class="p-4 rounded-xl bg-[#111324] border border-slate-800/90 flex items-center gap-4">
            <PortraitCrop
              sheet="protagonists"
              :index="selectedAsset.faceIndex"
              :size="64"
              :alt="selectedAsset.label"
              class="rounded-lg border border-[#7c3aed]/60"
            />
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2 text-sm font-bold text-white">
                <Sparkles class="w-4 h-4 text-[#00ffff] shrink-0" />
                <span>{{ selectedAsset.label }}</span>
                <span class="text-slate-500 font-normal">·</span>
                <span class="text-violet-300 font-semibold">{{ selectedAsset.shortTitle }}</span>
              </div>
              <p class="text-xs text-slate-300 mt-1 leading-relaxed">
                {{ selectedAsset.outfitNote }}. Combate em 9x6 frames com {{ selectedAsset.combatSheet.vfxTheme.toLowerCase() }}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Single flat, borderless control hint line in bottom safe margin -->
    <footer class="relative z-10 w-full max-w-[1260px] mx-auto px-6 sm:px-10 py-4 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-3">
      <span>WASD / Setas / Clique para andar · E para interagir · M para Menu · Esc para Pausar</span>
      <span>Portfólio Interativo de Janyel B. Lima</span>
    </footer>
  </section>
</template>
