<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { Music, SlidersHorizontal, Volume2, VolumeX } from 'lucide-vue-next';
import { BGM_TRACK_META, useSoundEngine } from '../../game/engine/soundEngine';

withDefaults(
  defineProps<{
    compact?: boolean;
  }>(),
  {
    compact: false,
  },
);

const audio = useSoundEngine();
const popoverOpen = ref(false);
const rootRef = ref<HTMLDivElement | null>(null);

const currentTrackMeta = computed(() =>
  audio.state.currentTrack ? BGM_TRACK_META[audio.state.currentTrack] : null,
);

const masterPct = computed(() => Math.round(audio.state.masterVolume * 100));
const bgmPct = computed(() => Math.round(audio.state.bgmVolume * 100));
const sfxPct = computed(() => Math.round(audio.state.sfxVolume * 100));

function handleToggleMute() {
  audio.toggleMute();
  if (!audio.state.muted) {
    audio.uiConfirm();
  }
}

function handleTogglePanel() {
  popoverOpen.value = !popoverOpen.value;
  if (!audio.state.muted) {
    audio.uiHover();
  }
}

function onMasterInput(e: Event) {
  const val = Number((e.target as HTMLInputElement).value) / 100;
  audio.setMasterVolume(val);
}

function onBgmInput(e: Event) {
  const val = Number((e.target as HTMLInputElement).value) / 100;
  audio.setBgmVolume(val);
}

function onSfxInput(e: Event) {
  const val = Number((e.target as HTMLInputElement).value) / 100;
  audio.setSfxVolume(val);
}

function onSfxRelease() {
  audio.uiConfirm();
}

function onDocumentClick(e: MouseEvent) {
  if (!popoverOpen.value) return;
  const target = e.target as Node | null;
  if (rootRef.value && target && !rootRef.value.contains(target)) {
    popoverOpen.value = false;
  }
}

onMounted(() => {
  document.addEventListener('mousedown', onDocumentClick);
});

onUnmounted(() => {
  document.removeEventListener('mousedown', onDocumentClick);
});
</script>

<template>
  <div
    ref="rootRef"
    class="relative inline-flex items-center gap-1.5"
    data-testid="rpg-audio-controls"
  >
    <!-- Current Track Indicator Pill (hidden in compact mode on small screens) -->
    <button
      v-if="!compact"
      type="button"
      tabindex="-1"
      @click="handleTogglePanel"
      class="hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#14172b] hover:bg-[#1e2240] border border-slate-700/90 text-[11px] text-slate-200 transition-colors cursor-pointer"
      :title="currentTrackMeta ? `${currentTrackMeta.title} (${currentTrackMeta.bpm} BPM)` : 'Motor de Áudio Web Audio'"
    >
      <Music
        class="w-3.5 h-3.5 shrink-0"
        :class="audio.state.muted || !audio.state.isPlaying ? 'text-slate-500' : 'text-[#00ffff]'"
      />
      <span class="font-semibold max-w-[130px] truncate">
        {{ currentTrackMeta ? currentTrackMeta.title : 'Áudio Procedural' }}
      </span>
      <span
        v-if="currentTrackMeta"
        class="text-[10px] text-violet-300 tabular-nums shrink-0"
      >
        {{ currentTrackMeta.bpm }} BPM
      </span>
    </button>

    <!-- Mute Toggle Button -->
    <button
      type="button"
      tabindex="-1"
      :aria-label="audio.state.muted ? 'Ativar áudio do RPG' : 'Silenciar áudio do RPG'"
      :aria-pressed="audio.state.muted"
      :title="audio.state.muted ? 'Ativar Áudio' : 'Silenciar Áudio'"
      @click="handleToggleMute"
      class="p-2 rounded-lg bg-[#14172b] hover:bg-[#1e2240] border transition-colors cursor-pointer"
      :class="
        audio.state.muted
          ? 'border-rose-500/60 text-rose-400'
          : 'border-slate-700 text-[#00ffff] hover:border-[#00ffff]/70'
      "
      data-testid="audio-mute-btn"
    >
      <VolumeX v-if="audio.state.muted" class="w-4 h-4" />
      <Volume2 v-else class="w-4 h-4" />
    </button>

    <!-- Mixer Popover Toggle -->
    <button
      type="button"
      tabindex="-1"
      aria-label="Ajustar volumes Master, BGM e SFX"
      :aria-expanded="popoverOpen"
      title="Mixer de Áudio (Master / BGM / SFX)"
      @click="handleTogglePanel"
      class="p-2 rounded-lg bg-[#14172b] hover:bg-[#1e2240] border transition-colors cursor-pointer"
      :class="
        popoverOpen
          ? 'border-[#7c3aed] text-violet-200 bg-[#1e1842]'
          : 'border-slate-700 text-slate-200 hover:text-[#00ffff]'
      "
      data-testid="audio-mixer-btn"
    >
      <SlidersHorizontal class="w-4 h-4" />
    </button>

    <!-- Mixer Dropdown Popover -->
    <div
      v-if="popoverOpen"
      class="absolute right-0 top-full mt-2 z-[80] w-68 rounded-xl bg-[#0c0e1e] border border-[#7c3aed]/75 shadow-[0_18px_48px_rgba(0,0,0,0.88)] p-4 space-y-3.5 text-left"
      role="dialog"
      aria-label="Controles de Áudio"
      data-testid="audio-mixer-popover"
    >
      <div class="flex items-start justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div class="min-w-0">
          <div class="text-[11px] font-bold uppercase tracking-wider text-[#00ffff]">
            Web Audio Synth
          </div>
          <div class="text-xs font-bold text-white truncate mt-0.5">
            {{ currentTrackMeta ? currentTrackMeta.title : 'Aguardando faixa' }}
          </div>
          <div
            v-if="currentTrackMeta"
            class="text-[11px] text-slate-400 truncate"
          >
            {{ currentTrackMeta.subtitle }} · {{ currentTrackMeta.bpm }} BPM
          </div>
        </div>

        <span
          class="text-[10px] font-bold px-1.5 py-0.5 rounded-xs border shrink-0"
          :class="
            audio.state.muted
              ? 'border-rose-500/50 bg-rose-500/15 text-rose-300'
              : audio.state.isPlaying
                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                : 'border-slate-700 bg-slate-800 text-slate-400'
          "
        >
          {{ audio.state.muted ? 'MUDO' : audio.state.isPlaying ? 'ATIVO' : 'PAUSA' }}
        </span>
      </div>

      <!-- Master Volume -->
      <label class="block space-y-1">
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold text-slate-200">Master</span>
          <span class="text-[#00ffff] font-bold tabular-nums">{{ masterPct }}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          :value="masterPct"
          aria-label="Volume Master"
          @input="onMasterInput"
          class="w-full accent-[#00ffff] cursor-pointer h-1.5 bg-slate-800 rounded-lg"
        />
      </label>

      <!-- BGM Volume -->
      <label class="block space-y-1">
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold text-slate-200">Música (BGM)</span>
          <span class="text-violet-300 font-bold tabular-nums">{{ bgmPct }}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          :value="bgmPct"
          aria-label="Volume da Música"
          @input="onBgmInput"
          class="w-full accent-[#7c3aed] cursor-pointer h-1.5 bg-slate-800 rounded-lg"
        />
      </label>

      <!-- SFX Volume -->
      <label class="block space-y-1">
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold text-slate-200">Efeitos & Vozes (SFX)</span>
          <span class="text-amber-300 font-bold tabular-nums">{{ sfxPct }}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          :value="sfxPct"
          aria-label="Volume dos Efeitos Sonoros"
          @input="onSfxInput"
          @change="onSfxRelease"
          class="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
        />
      </label>
    </div>
  </div>
</template>
