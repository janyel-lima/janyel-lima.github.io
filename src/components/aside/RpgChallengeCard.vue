<script setup lang="ts">
import { Swords, Shield } from 'lucide-vue-next';
import { useI18n } from '../../composables/useI18n';
import { useSfx } from '../../composables/useSfx';
import { useTheme } from '../../composables/useTheme';
import { useRpgModal } from '../../composables/useRpgModal';

const { lang } = useI18n();
const sfx = useSfx();
const { isEldenMode } = useTheme();
const { openRpgModal } = useRpgModal();

function launchRpg() {
  sfx.play('gamepad');
  openRpgModal();
}
</script>

<template>
  <div id="rpg-challenge" data-interactive data-testid="rpg-challenge-card">
    <div
      @mouseenter="sfx.play('hover')"
      class="mt-6 relative animate-fade-in"
    >
      <div
        class="absolute -inset-1 blur-xl pointer-events-none rounded-sm"
        :class="isEldenMode ? 'bg-[#7c3aed]/15' : 'bg-[#7c3aed]/15'"
      ></div>

      <div
        class="rpg-card relative border bg-black/65 overflow-hidden transition-all duration-300"
        :class="
          isEldenMode
            ? 'border-[#c9a84c]/55 shadow-[0_0_22px_rgba(124,58,237,0.22)]'
            : 'border-[#7c3aed]/70 shadow-[0_0_22px_rgba(124,58,237,0.24)]'
        "
        :style="
          isEldenMode
            ? ''
            : 'clip-path: polygon(0 0, 100% 0, 100% 88%, 94% 100%, 0 100%)'
        "
      >
        <div
          class="absolute inset-x-0 top-0 h-px"
          :class="isEldenMode ? 'bg-[#c9a84c]/55' : 'bg-[#00ffff]/55'"
        ></div>
        <div
          v-if="!isEldenMode"
          class="absolute left-0 top-0 bottom-0 w-1 bg-[#7c3aed] shadow-[2px_0_10px_rgba(124,58,237,0.7)]"
        ></div>

        <div class="p-4 pl-5">
          <div class="flex justify-between items-center mb-3">
            <span
              class="text-[length:var(--text-micro)] uppercase tracking-[0.15em] font-bold"
              :class="isEldenMode ? 'text-[#c9a84c]' : 'text-[#00ffff]/85'"
            >
              {{ lang === 'en' ? 'INTERACTIVE INTERVIEW · RPG' : 'ENTREVISTA INTERATIVA · RPG' }}
            </span>
            <Shield
              class="w-3.5 h-3.5 shrink-0"
              :class="isEldenMode ? 'text-[#c9a84c]' : 'text-[#7c3aed]'"
            />
          </div>

          <div class="flex items-center gap-3 mb-2">
            <div
              class="w-2 h-2 rotate-45 shrink-0"
              :class="
                isEldenMode
                  ? 'bg-[#c9a84c] shadow-[0_0_6px_#c9a84c]'
                  : 'bg-[#00ffff] shadow-[0_0_6px_#00ffff]'
              "
            ></div>
            <h4
              class="text-[length:var(--text-md)] font-black uppercase tracking-[0.1em]"
              :class="isEldenMode ? 'font-elden text-[#e2c777]' : 'text-white'"
            >
              {{ lang === 'en' ? 'Recruiter Challenge RPG' : 'Desafio ao Recrutador' }}
            </h4>
          </div>

          <p
            class="text-[length:var(--text-sm)] text-gray-300 leading-relaxed mb-1.5 ml-[3.5px] pl-3.5 tracking-[0.04em]"
            :class="isEldenMode ? 'border-l border-[#c9a84c]/45' : 'border-l border-[#7c3aed]/65'"
          >
            {{
              lang === 'en'
                ? 'Explore Orion Corp, complete 3 randomized colleague quests, gather legendary artifacts and face Janyel in a turn-based Final Fantasy interview.'
                : 'Explore a Orion Corp, cumpra quests com 3 colegas sorteados, reúna artefatos lendários e enfrente Janyel numa entrevista turn-based estilo Final Fantasy.'
            }}
          </p>

          <p class="text-[length:var(--text-micro)] text-gray-400 ml-[3.5px] pl-3.5 mb-4 uppercase tracking-widest leading-relaxed">
            {{
              lang === 'en'
                ? 'FULLSCREEN OVERLAY · WEB AUDIO SYNTH · RETURN ANYTIME'
                : 'TELA CHEIA · TRILHA WEB AUDIO · VOLTE AO PORTFÓLIO QUANDO QUISER'
            }}
          </p>

          <button
            id="launch-rpg-aside-btn"
            type="button"
            @click="launchRpg"
            class="w-full rpg-button py-2.5 px-4 flex items-center justify-center gap-2.5 text-[length:var(--text-xs)] uppercase tracking-widest transition-all duration-200 group cursor-pointer text-center leading-snug"
            :class="
              isEldenMode
                ? 'border-[#c9a84c]/70 hover:border-[#e2c777] bg-[#7c3aed]/20 hover:bg-[#7c3aed]/35 text-[#f3efe6]'
                : 'border-[#7c3aed]/80 hover:border-[#00ffff] bg-[#7c3aed]/20 hover:bg-[#7c3aed]/35 text-white'
            "
            data-testid="launch-rpg-aside-btn"
          >
            <Swords
              class="w-4 h-4 shrink-0 group-hover:scale-110 transition-transform"
              :class="isEldenMode ? 'text-[#e2c777]' : 'text-[#00ffff]'"
            />
            <span class="font-black">
              {{ lang === 'en' ? 'Play RPG Interview' : 'Desafio RPG · Jogar Agora' }}
            </span>
          </button>
        </div>

        <div
          v-if="!isEldenMode"
          class="absolute bottom-0 right-0 w-3 h-3 bg-[#7c3aed]/30"
          style="clip-path: polygon(100% 0, 100% 100%, 0 100%)"
        ></div>
      </div>
    </div>
  </div>
</template>
