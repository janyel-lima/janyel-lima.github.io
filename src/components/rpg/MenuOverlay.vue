<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  Award,
  Backpack,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Lock,
  MessageSquare,
  RotateCcw,
  Save,
  ScrollText,
  Settings,
  ShoppingBag,
  Sparkles,
  Swords,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-vue-next';
import type { EquipSlot, ShopCategoryTab } from '../../game/types';
import { PROTAGONIST_ASSETS } from '../../game/data/assets';
import { SKILLS } from '../../game/data/classesAndSkills';
import { ENDINGS } from '../../game/data/dialogues';
import { NPCS } from '../../game/data/npcs';
import { SHOP_CATEGORY_TABS, SHOP_ITEM_MAP, getShopItemTab } from '../../game/data/shop';
import { devStats, myData } from '../../data/portfolioData';
import { soundEngine, useSoundEngine } from '../../game/engine/soundEngine';
import { useGameState, type MenuTabId } from '../../game/engine/useGameState';
import PortraitCrop from './PortraitCrop.vue';

const props = withDefaults(
  defineProps<{
    mode?: 'menu' | 'ending';
  }>(),
  {
    mode: 'menu',
  },
);

const emit = defineEmits<{
  (e: 'open-express-cv'): void;
}>();

const game = useGameState();
const audio = useSoundEngine();

const selectedShopCategory = ref<'all' | ShopCategoryTab>('all');
const confirmDeleteSave = ref(false);
const confirmClearMemory = ref(false);

const player = computed(() => game.player.value);
const stats = computed(() => game.effectiveStats.value);
const save = computed(() => game.saveState.value);
const currentEnding = computed(() =>
  game.endingType.value ? ENDINGS[game.endingType.value] : null,
);

const filteredShopCatalog = computed(() => {
  const catalog = game.dynamicShopCatalog.value;
  if (selectedShopCategory.value === 'all') return catalog;
  return catalog.filter((item) => getShopItemTab(item) === selectedShopCategory.value);
});

const npcSeals = computed(() => {
  if (!save.value) return [];
  return save.value.activeNpcIds.map((npcId) => {
    const npc = NPCS[npcId];
    const quest = save.value!.quests[npc.questId];
    const st = quest?.status ?? 'available';
    if (st === 'completed_full' || st === 'completed') {
      return {
        npc,
        quest,
        seal: 'Lendário 3/3',
        tone: 'emerald' as const,
        detail: quest?.bossImpressed
          ? 'Sucesso Total + Bônus Boss (+50 G)'
          : 'Sucesso Total · Artefato Lendário (+1.0)',
      };
    }
    if (st === 'completed_mvp') {
      return {
        npc,
        quest,
        seal: 'MVP 2/3',
        tone: 'sky' as const,
        detail: 'Entrega MVP · Active+Passive (+0.8)',
      };
    }
    if (st === 'completed_partial') {
      return {
        npc,
        quest,
        seal: 'Protótipo 1/3',
        tone: 'amber' as const,
        detail: 'Cumprimento Parcial · Protótipo (+0.5)',
      };
    }
    if (st === 'failed') {
      return {
        npc,
        quest,
        seal: 'Crítico 0/3',
        tone: 'rose' as const,
        detail: quest?.outcomeNote ?? 'Quest falhou · +1 Pressão no Boss',
      };
    }
    return {
      npc,
      quest,
      seal: 'Não Concluído',
      tone: 'slate' as const,
      detail: 'Quest não finalizada antes da entrevista',
    };
  });
});

const wonWithAdversity = computed(() => {
  if (!currentEnding.value || currentEnding.value.type === 'defeat') return false;
  return npcSeals.value.some((s) => s.tone === 'rose' || s.tone === 'amber');
});

const slotDefs: Array<{ slot: EquipSlot; label: string }> = [
  { slot: 'mainHand', label: 'Mão 1 (Arma Principal)' },
  { slot: 'offHand', label: 'Mão 2 (Secundária / Foco)' },
  { slot: 'armor', label: 'Armadura' },
  { slot: 'accessory', label: 'Acessório' },
  { slot: 'gloves', label: 'Luvas' },
  { slot: 'boots', label: 'Botas' },
];

const slotShortLabels: Record<EquipSlot, string> = {
  mainHand: 'Mão 1',
  offHand: 'Mão 2',
  armor: 'Armadura',
  accessory: 'Acessório',
  gloves: 'Luvas',
  boots: 'Botas',
};

const tabs: Array<{ id: MenuTabId; label: string; icon: typeof Backpack }> = [
  { id: 'inventory', label: 'Equipamentos (6 Slots)', icon: Backpack },
  { id: 'shop', label: 'Loja Dinâmica', icon: ShoppingBag },
  { id: 'quests', label: 'Quests & Equipe', icon: ScrollText },
  { id: 'system', label: 'Salvar / Sistema', icon: Settings },
];

const unlockedSkillsList = computed(() => {
  if (!player.value) return [];
  return player.value.skills.map((id) => SKILLS[id]).filter(Boolean);
});

const inventoryConsumables = computed(() => {
  if (!player.value) return [];
  return player.value.inventory
    .map((entry) => ({ entry, item: SHOP_ITEM_MAP[entry.itemId] }))
    .filter((x) => x.item && x.entry.quantity > 0);
});

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

function selectTab(tab: MenuTabId) {
  soundEngine.uiConfirm();
  game.menuTab.value = tab;
}

function handleBuy(itemId: string) {
  game.buyFromShop(itemId);
}

function handlePlayCrossTalk(pairKey: string) {
  soundEngine.uiConfirm();
  game.playCrossTalk(pairKey);
}

function handleNewRandomRun() {
  if (!player.value) return;
  soundEngine.uiConfirm();
  game.startNewRun(player.value.name, player.value.protagonistId);
}

function handleRematchBoss() {
  soundEngine.uiConfirm();
  game.rematchBossWithCurrentSpecs();
}

function handleDeleteSave() {
  game.deleteSavedGame(true);
  confirmDeleteSave.value = false;
}

function handleClearMemory() {
  game.clearProfileMemory(true);
  confirmClearMemory.value = false;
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
</script>

<template>
  <!-- ENDING & DOSSIÊ DE CONTRATAÇÃO (FULL SCREEN) -->
  <section
    v-if="props.mode === 'ending' && currentEnding && player && save"
    class="min-h-screen w-full bg-[#0a0b14] text-[#f3f4f8] p-4 sm:p-8 overflow-y-auto"
    data-testid="rpg-ending-dossier"
  >
    <div class="max-w-[1100px] mx-auto space-y-6">
      <!-- Outcome Header Card -->
      <div class="rounded-2xl bg-[#111326] border border-slate-800 p-6 sm:p-8 flex flex-col md:flex-row gap-6 items-start md:items-center">
        <PortraitCrop
          sheet="boss"
          :index="currentEnding.type === 'defeat' ? 7 : 10"
          :size="120"
          alt="Janyel Lima"
          class="rounded-xl border-2 shrink-0"
          :style="{ borderColor: currentEnding.badgeColor }"
        />
        <div class="flex-1 min-w-0 space-y-2">
          <div class="text-xs font-bold tracking-widest uppercase" :style="{ color: currentEnding.badgeColor }">
            {{ currentEnding.recruiterRank }}
          </div>
          <h1 class="font-elden text-2xl sm:text-3xl font-bold text-white leading-tight">
            {{ currentEnding.title }}
          </h1>
          <p class="text-sm text-slate-300">
            {{ currentEnding.subtitle }}
          </p>
          <p class="text-sm text-slate-400 leading-relaxed pt-1">
            {{ currentEnding.dossierSummary }}
          </p>
        </div>
      </div>

      <!-- Run Summary Metrics (3 clean tabular-nums tiles) -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="p-4 rounded-xl bg-[#111326] border border-slate-800">
          <div class="text-xs text-slate-400">Recrutador & Classe</div>
          <div class="text-lg font-bold text-white mt-1">{{ player.name }}</div>
          <div class="text-xs text-violet-300 mt-0.5">{{ game.currentClass.value?.name }}</div>
        </div>
        <div class="p-4 rounded-xl bg-[#111326] border border-slate-800">
          <div class="text-xs text-slate-400">Peso de Artefatos & Relíquias</div>
          <div class="text-2xl font-bold text-[#00ffff] tabular-nums mt-1">
            {{ game.artifactWeight.value.toFixed(1) }} / 3.0
          </div>
          <div class="text-xs text-slate-400 mt-0.5">
            NPCs: {{ save.activeNpcIds.map((id) => NPCS[id].name).join(', ') }}
          </div>
        </div>
        <div class="p-4 rounded-xl bg-[#111326] border border-slate-800">
          <div class="text-xs text-slate-400">Tempo & Saldo Final</div>
          <div class="text-2xl font-bold text-white tabular-nums mt-1">
            {{ formatDuration(save.playTimeSeconds) }}
          </div>
          <div class="text-xs text-slate-400 mt-0.5 tabular-nums">
            {{ player.gold }} G · Seed #{{ save.runSeed }}
          </div>
        </div>
      </div>

      <!-- SELOS DOS 3 NPCS VISITADOS + RESILIÊNCIA SOB PRESSÃO -->
      <div class="rounded-2xl bg-[#111326] border border-slate-800 p-5 sm:p-6 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-sm font-bold uppercase tracking-wider text-violet-300">
            Selos de Avaliação da Equipe Orion Corp
          </h2>
          <span
            v-if="wonWithAdversity"
            class="text-xs font-bold text-amber-300 bg-amber-500/15 border border-amber-400/50 px-2.5 py-1 rounded-md"
          >
            Destaque: Recuperação Sob Pressão na Entrevista Final!
          </span>
        </div>

        <p
          v-if="wonWithAdversity"
          class="text-xs text-amber-200/90 leading-relaxed bg-amber-950/25 border border-amber-500/30 rounded-xl p-3"
        >
          Mesmo enfrentando contratempos ou entregas parciais no escritório, {{ player.name }} manteve a calma,
          compensou em combate técnico e superou a pressão extra do candidato!
        </p>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div
            v-for="item in npcSeals"
            :key="item.npc.id"
            class="p-3.5 rounded-xl bg-[#0c0e1c] border flex items-center gap-3"
            :class="
              item.tone === 'emerald'
                ? 'border-emerald-500/55'
                : item.tone === 'sky'
                  ? 'border-sky-400/60'
                  : item.tone === 'amber'
                    ? 'border-amber-400/55'
                    : item.tone === 'rose'
                      ? 'border-rose-500/55'
                      : 'border-slate-800'
            "
          >
            <PortraitCrop
              sheet="npcs"
              :index="item.npc.faceIndex"
              :size="48"
              :alt="item.npc.name"
              class="rounded-lg border border-slate-700 shrink-0"
            />
            <div class="min-w-0 flex-1 space-y-0.5">
              <div class="flex items-center justify-between gap-2">
                <span class="text-sm font-bold text-white truncate">{{ item.npc.name }}</span>
                <span
                  class="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-xs border shrink-0"
                  :class="
                    item.tone === 'emerald'
                      ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-300'
                      : item.tone === 'sky'
                        ? 'border-sky-400/60 bg-sky-500/15 text-sky-300'
                        : item.tone === 'amber'
                          ? 'border-amber-400/60 bg-amber-500/15 text-amber-300'
                          : item.tone === 'rose'
                            ? 'border-rose-400/60 bg-rose-500/15 text-rose-300'
                            : 'border-slate-700 bg-slate-800 text-slate-400'
                  "
                >
                  {{ item.seal }}
                </span>
              </div>
              <p class="text-[11px] text-slate-400 leading-snug">
                {{ item.detail }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- DOSSIÊ DE CONTRATAÇÃO DO CANDIDATO (JANYEL B. LIMA) -->
      <div class="rounded-2xl bg-[#111326] border border-[#7c3aed]/50 p-6 sm:p-8 space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div class="flex items-center gap-3">
            <Award class="w-6 h-6 text-[#00ffff] shrink-0" />
            <div>
              <h2 class="font-elden text-xl font-bold text-white">
                Dossiê de Contratação — {{ devStats.name }}
              </h2>
              <p class="text-xs text-slate-400">
                Desenvolvedor Fullstack Sênior · Java / Spring Boot · Node.js / TypeScript · Vue 3 · PostgreSQL · Docker · AWS
              </p>
            </div>
          </div>

          <div class="flex flex-wrap gap-2">
            <a
              href="/cv/cv-br.pdf"
              download="Janyel-Lima-CV-PTBR.pdf"
              class="px-4 py-2 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Download class="w-3.5 h-3.5" />
              <span>Baixar CV (PT-BR)</span>
            </a>
            <a
              href="/cv/cv-en.pdf"
              download="Janyel-Lima-CV-EN.pdf"
              class="px-4 py-2 rounded-lg bg-[#181c36] hover:bg-[#22274a] border border-slate-700 text-slate-100 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Download class="w-3.5 h-3.5 text-[#00ffff]" />
              <span>Download CV (EN)</span>
            </a>
          </div>
        </div>

        <!-- Projetos em Produção & Links Diretos -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            v-for="proj in myData.projects.slice(0, 4)"
            :key="proj.title"
            class="p-4 rounded-xl bg-[#0c0e1c] border border-slate-800 space-y-1.5"
          >
            <div class="text-sm font-bold text-white">{{ proj.title }}</div>
            <div class="text-xs text-[#00ffff]">{{ proj.type['pt-br'] }}</div>
            <p class="text-xs text-slate-300 leading-relaxed line-clamp-3">
              {{ proj.about['pt-br'] }}
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
          <div class="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <a
              :href="devStats.social_links.linkedin"
              target="_blank"
              rel="noopener noreferrer"
              class="text-[#00ffff] hover:underline flex items-center gap-1"
            >
              <span>LinkedIn</span>
              <ExternalLink class="w-3.5 h-3.5" />
            </a>
            <a
              :href="devStats.social_links.github"
              target="_blank"
              rel="noopener noreferrer"
              class="text-violet-300 hover:underline flex items-center gap-1"
            >
              <span>GitHub</span>
              <ExternalLink class="w-3.5 h-3.5" />
            </a>
            <a
              :href="devStats.social_links.whatsapp"
              target="_blank"
              rel="noopener noreferrer"
              class="text-emerald-400 hover:underline flex items-center gap-1"
            >
              <span>WhatsApp Direto</span>
              <ExternalLink class="w-3.5 h-3.5" />
            </a>
          </div>

          <div class="flex flex-wrap gap-2.5">
            <button
              type="button"
              @click="emit('open-express-cv')"
              class="px-4 py-2.5 rounded-lg bg-[#00ffff] hover:bg-cyan-300 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <FileText class="w-4 h-4" />
              <span>Abrir Portfólio Completo</span>
            </button>
            <button
              type="button"
              data-testid="boss-rematch-btn"
              @click="handleRematchBoss"
              class="px-4 py-2.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/70 text-amber-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Swords class="w-3.5 h-3.5 text-amber-300" />
              <span>Tentar Revanche (Mesmas Specs)</span>
            </button>
            <button
              type="button"
              data-start="true"
              @click="game.retryFromBeforeBoss()"
              class="px-4 py-2.5 rounded-lg bg-[#1c2040] hover:bg-[#262b54] border border-slate-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw class="w-3.5 h-3.5" />
              <span>{{ currentEnding.type === 'defeat' ? 'Explorar & Ajustar Build' : 'Voltar ao Escritório' }}</span>
            </button>
            <button
              type="button"
              @click="handleNewRandomRun"
              class="px-4 py-2.5 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles class="w-3.5 h-3.5" />
              <span>Nova Run Aleatória (Rerun)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- IN-GAME MODAL OVERLAY (INVENTORY / SHOP / QUESTS / SYSTEM) -->
  <div
    v-else-if="props.mode === 'menu' && game.menuOpen.value && player && stats && save"
    class="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 sm:p-6"
    role="dialog"
    aria-modal="true"
    aria-label="Menu do Jogo"
    data-testid="rpg-menu-overlay"
    @click.self="game.closeMenu()"
  >
    <div class="w-full max-w-[1040px] max-h-[88vh] rounded-2xl bg-[#0d0f1f] border border-slate-700/90 shadow-[0_24px_64px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden text-[#f3f4f8]">
      <!-- Top Bar Tabs -->
      <div class="px-4 sm:px-6 py-3.5 bg-[#12152b] border-b border-slate-800 flex items-center justify-between gap-3 flex-wrap">
        <div class="flex items-center gap-1.5 flex-wrap">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            type="button"
            @click="selectTab(tab.id)"
            class="px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            :class="
              game.menuTab.value === tab.id
                ? 'bg-[#7c3aed] text-white'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            "
          >
            <component :is="tab.icon" class="w-4 h-4 shrink-0" />
            <span>{{ tab.label }}</span>
          </button>
        </div>

        <div class="flex items-center gap-3">
          <span class="text-xs font-bold text-[#00ffff] tabular-nums" data-testid="menu-player-gold">
            {{ player.gold }} G
          </span>
          <button
            type="button"
            aria-label="Fechar menu"
            @click="game.closeMenu()"
            class="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 hover:text-white transition-colors cursor-pointer"
          >
            <X class="w-4 h-4" />
          </button>
        </div>
      </div>

      <!-- Scrollable Tab Body -->
      <div class="flex-1 overflow-y-auto p-4 sm:p-6">
        <!-- TAB 1: INVENTÁRIO & 6 SLOTS DE EQUIPAMENTO -->
        <div v-if="game.menuTab.value === 'inventory'" class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <!-- Left: Character Summary & Stats -->
          <div class="lg:col-span-5 space-y-4">
            <div class="p-4 rounded-xl bg-[#13162d] border border-slate-800 flex items-center gap-4">
              <PortraitCrop
                sheet="protagonists"
                :index="PROTAGONIST_ASSETS[player.protagonistId].faceIndex"
                :size="72"
                :alt="player.name"
                class="rounded-lg border border-[#00ffff]/50"
              />
              <div class="min-w-0">
                <div class="text-base font-bold text-white truncate">{{ player.name }}</div>
                <div class="text-xs font-semibold text-violet-300">
                  {{ game.currentClass.value?.name }}
                </div>
                <p class="text-[11px] text-slate-400 mt-1 leading-snug">
                  {{ game.currentClass.value?.description }}
                </p>
              </div>
            </div>

            <!-- Effective Stats Grid -->
            <div class="p-4 rounded-xl bg-[#13162d] border border-slate-800 space-y-3">
              <div class="text-xs font-bold text-slate-300">Atributos Efetivos</div>
              <div class="grid grid-cols-2 gap-2 text-xs tabular-nums">
                <div class="flex justify-between py-1 border-b border-slate-800/80">
                  <span class="text-slate-400">HP Máx</span>
                  <span class="font-bold text-emerald-400">{{ player.hp }} / {{ stats.maxHp }}</span>
                </div>
                <div class="flex justify-between py-1 border-b border-slate-800/80">
                  <span class="text-slate-400">MP Máx</span>
                  <span class="font-bold text-[#00ffff]">{{ player.mp }} / {{ stats.maxMp }}</span>
                </div>
                <div class="flex justify-between py-1 border-b border-slate-800/80">
                  <span class="text-slate-400">ATK (Físico)</span>
                  <span class="font-bold text-white">{{ stats.atk }}</span>
                </div>
                <div class="flex justify-between py-1 border-b border-slate-800/80">
                  <span class="text-slate-400">MAG (Arcano)</span>
                  <span class="font-bold text-violet-300">{{ stats.mag }}</span>
                </div>
                <div class="flex justify-between py-1 border-b border-slate-800/80">
                  <span class="text-slate-400">DEF</span>
                  <span class="font-bold text-white">{{ stats.def }}</span>
                </div>
                <div class="flex justify-between py-1 border-b border-slate-800/80">
                  <span class="text-slate-400">SPD</span>
                  <span class="font-bold text-white">{{ stats.spd }}</span>
                </div>
                <div class="flex justify-between py-1">
                  <span class="text-slate-400">CRIT</span>
                  <span class="font-bold text-amber-300">{{ stats.crit }}%</span>
                </div>
                <div class="flex justify-between py-1">
                  <span class="text-slate-400">EVA</span>
                  <span class="font-bold text-cyan-300">{{ stats.eva }}%</span>
                </div>
              </div>
            </div>

            <!-- Skills Desbloqueadas -->
            <div class="p-4 rounded-xl bg-[#13162d] border border-slate-800 space-y-2">
              <div class="text-xs font-bold text-slate-300">
                Skills Desbloqueadas ({{ unlockedSkillsList.length }})
              </div>
              <p v-if="unlockedSkillsList.length === 0" class="text-xs text-slate-400">
                Conclua quests com os NPCs da run para desbloquear skills ativas e passivas exclusivas.
              </p>
              <div v-else class="space-y-2">
                <div
                  v-for="skill in unlockedSkillsList"
                  :key="skill.id"
                  class="text-xs border-b border-slate-800/70 pb-1.5 last:border-b-0 last:pb-0"
                >
                  <div class="flex justify-between gap-2">
                    <span class="font-bold text-white">{{ skill.name }}</span>
                    <span class="text-[11px]" :class="skill.kind === 'active' ? 'text-[#00ffff]' : 'text-violet-300'">
                      {{ skill.kind === 'active' ? `Ativa · ${skill.mpCost} MP` : 'Passiva' }}
                    </span>
                  </div>
                  <p class="text-[11px] text-slate-400 mt-0.5">{{ skill.description }}</p>
                </div>
              </div>
            </div>

            <!-- Bênçãos & Maldições Ativas -->
            <div
              class="p-4 rounded-xl bg-[#13162d] border border-slate-800 space-y-2.5"
              data-testid="blessings-curses-panel"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-slate-300">
                  Bênçãos & Maldições ({{ game.blessingsAndCurses.value.length }})
                </span>
                <span v-if="game.playerCurses.value.length > 0" class="text-[10px] text-rose-300 font-semibold">
                  Use Amuleto de Hotfix na Loja p/ purificar
                </span>
              </div>
              <p v-if="game.blessingsAndCurses.value.length === 0" class="text-xs text-slate-400">
                Investigue os pontos misteriosos "???" no escritório para descobrir bênçãos arcanas — mas cuidado com maldições em caso de falha!
              </p>
              <div v-else class="space-y-2">
                <div
                  v-for="entry in game.blessingsAndCurses.value"
                  :key="entry.id"
                  class="p-2.5 rounded-lg border text-xs space-y-0.5"
                  :class="
                    entry.kind === 'blessing'
                      ? 'bg-emerald-950/25 border-emerald-500/45'
                      : 'bg-rose-950/30 border-rose-500/50'
                  "
                >
                  <div class="flex items-center justify-between gap-2">
                    <span
                      class="font-bold"
                      :class="entry.kind === 'blessing' ? 'text-emerald-300' : 'text-rose-300'"
                    >
                      {{ entry.kind === 'blessing' ? '✦' : '☠' }} {{ entry.name }}
                    </span>
                    <span
                      class="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded-xs"
                      :class="
                        entry.kind === 'blessing'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                      "
                    >
                      {{ entry.kind === 'blessing' ? 'Bênção' : 'Maldição' }}
                    </span>
                  </div>
                  <p class="text-[11px] text-slate-300 leading-snug">{{ entry.description }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Right: 6 Equipment Slots + Consumables -->
          <div class="lg:col-span-7 space-y-5">
            <div class="space-y-3">
              <div class="flex items-baseline justify-between gap-2">
                <h3 class="text-sm font-bold text-white">Equipamento (6 Slots)</h3>
                <span class="text-xs text-slate-400">
                  Empunhadura Dupla:
                  <strong :class="game.canDualWield.value ? 'text-emerald-400' : 'text-slate-400'">
                    {{ game.canDualWield.value ? 'Ativa (Mão 2 liberada para armas)' : 'Inativa (Foco/Escudo)' }}
                  </strong>
                </span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  v-for="{ slot, label } in slotDefs"
                  :key="slot"
                  class="p-3.5 rounded-xl border"
                  :class="
                    player.equipment[slot]
                      ? 'bg-[#171a36] border-[#7c3aed]/70'
                      : 'bg-[#101224] border-slate-800'
                  "
                >
                  <div class="text-[11px] text-slate-400 flex items-center justify-between gap-2">
                    <span>{{ label }}</span>
                    <Lock
                      v-if="slot === 'offHand' && !game.canDualWield.value && !player.equipment.offHand"
                      class="w-3.5 h-3.5 text-slate-500"
                    />
                  </div>
                  <template v-if="player.equipment[slot]">
                    <div class="flex items-center justify-between gap-2 mt-1">
                      <span class="text-sm font-bold text-[#00ffff] truncate">
                        {{ player.equipment[slot]!.name }}
                      </span>
                      <span
                        class="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded-xs border shrink-0"
                        :class="
                          player.equipment[slot]!.isPrototype || player.equipment[slot]!.rarity === 'prototype'
                            ? 'border-amber-400/60 bg-amber-500/15 text-amber-300'
                            : player.equipment[slot]!.isMvp || player.equipment[slot]!.rarity === 'mvp'
                              ? 'border-sky-400/60 bg-sky-500/15 text-sky-300'
                              : player.equipment[slot]!.rarity === 'magic'
                                ? 'border-violet-400/60 bg-violet-500/15 text-violet-200'
                                : player.equipment[slot]!.rarity === 'common'
                                  ? 'border-slate-600 bg-slate-800 text-slate-300'
                                  : 'border-[#00ffff]/60 bg-[#00ffff]/15 text-[#00ffff]'
                        "
                      >
                        {{
                          player.equipment[slot]!.isPrototype || player.equipment[slot]!.rarity === 'prototype'
                            ? 'Protótipo'
                            : player.equipment[slot]!.isMvp || player.equipment[slot]!.rarity === 'mvp'
                              ? 'MVP'
                              : player.equipment[slot]!.rarity === 'magic'
                                ? 'Mágico'
                                : player.equipment[slot]!.rarity === 'common'
                                  ? 'Comum'
                                  : 'Lendário'
                        }}
                      </span>
                    </div>
                    <p
                      v-if="player.equipment[slot]!.passiveTag"
                      class="text-[11px] text-violet-200 mt-1 leading-snug"
                    >
                      {{ player.equipment[slot]!.passiveTag }}
                    </p>
                    <div class="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
                      <div class="text-[11px] text-slate-300 tabular-nums truncate">
                        {{
                          Object.entries(player.equipment[slot]!.statBonuses)
                            .filter(([, v]) => v)
                            .map(([k, v]) => `+${v} ${k.toUpperCase()}`)
                            .join(' · ')
                        }}
                      </div>
                      <button
                        type="button"
                        :data-testid="`unequip-slot-${slot}`"
                        @click="game.unequipSlot(slot)"
                        class="px-2.5 py-1 rounded-md bg-rose-950/60 hover:bg-rose-900/80 border border-rose-500/50 text-[11px] font-bold text-rose-200 transition-colors cursor-pointer shrink-0"
                      >
                        Desequipar
                      </button>
                    </div>
                  </template>
                  <div v-else class="text-xs text-slate-500 mt-2 italic">
                    Slot vazio — conquiste artefatos, explore o mapa ou equipe da mochila
                  </div>
                </div>
              </div>
            </div>

            <!-- Mochila de Equipamentos (Equipar / Trocar) -->
            <div
              class="p-4 rounded-xl bg-[#13162d] border border-slate-800 space-y-2.5"
              data-testid="equipment-stash-panel"
            >
              <div class="flex items-center justify-between gap-2">
                <div class="text-xs font-bold text-slate-200">
                  Mochila de Equipamentos ({{ game.gearStash.value.length }})
                </div>
                <span class="text-[11px] text-slate-400">
                  Troque ou equipe itens encontrados no escritório
                </span>
              </div>
              <p v-if="game.gearStash.value.length === 0" class="text-xs text-slate-500">
                Nenhum equipamento reserva na mochila. Investigue pontos ??? no mapa ou desequipe um slot acima.
              </p>
              <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div
                  v-for="gear in game.gearStash.value"
                  :key="gear.id"
                  class="p-3 rounded-lg bg-[#0d0f20] border border-slate-800 flex flex-col justify-between gap-2"
                >
                  <div class="space-y-1">
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-xs font-bold text-white truncate">{{ gear.name }}</span>
                      <span class="text-[10px] font-bold text-violet-300 shrink-0">
                        {{ slotShortLabels[gear.slot] }}
                      </span>
                    </div>
                    <div class="text-[11px] text-[#00ffff] tabular-nums">
                      {{
                        Object.entries(gear.statBonuses)
                          .filter(([, v]) => v)
                          .map(([k, v]) => `+${v} ${k.toUpperCase()}`)
                          .join(' · ')
                      }}
                    </div>
                  </div>
                  <button
                    type="button"
                    :data-testid="`equip-stash-${gear.id}`"
                    @click="game.equipFromStash(gear.id)"
                    class="w-full py-1.5 rounded-md bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Equipar ({{ slotShortLabels[gear.slot] }})
                  </button>
                </div>
              </div>
            </div>

            <!-- Consumíveis na Mochila -->
            <div class="p-4 rounded-xl bg-[#13162d] border border-slate-800 space-y-2.5">
              <div class="text-xs font-bold text-slate-300">Consumíveis & Relíquias na Mochila</div>
              <p v-if="inventoryConsumables.length === 0" class="text-xs text-slate-500">
                Mochila vazia. Compre cafés e elixires na Loja Dinâmica!
              </p>
              <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div
                  v-for="{ entry, item } in inventoryConsumables"
                  :key="entry.itemId"
                  class="p-2.5 rounded-lg bg-[#0d0f20] border border-slate-800 text-xs"
                >
                  <div class="flex justify-between font-bold text-white">
                    <span>{{ item.name }}</span>
                    <span class="text-amber-300 tabular-nums">x{{ entry.quantity }}</span>
                  </div>
                  <p class="text-[11px] text-slate-400 mt-0.5">{{ item.description }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 2: LOJA DINÂMICA CATEGORIZADA & ROTATIVA -->
        <div v-else-if="game.menuTab.value === 'shop'" class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div>
              <h3 class="text-base font-bold text-white">
                {{ game.hasKaelInRun.value ? 'Empório Arcano do Kael (-10% Desconto VIP)' : 'Vending Machine Arcana da Orion Corp' }}
              </h3>
              <p class="text-xs text-slate-400">
                Catálogo rotativo da Run #{{ save.runSeed }} · Exclusivos de {{ save.activeNpcIds.map((id) => NPCS[id].name).join(', ') }}.
              </p>
            </div>
            <span class="text-sm font-bold text-[#00ffff] tabular-nums">
              Saldo: {{ player.gold }} G
            </span>
          </div>

          <!-- Aviso se houver Maldição ativa -->
          <div
            v-if="game.playerCurses.value.length > 0"
            class="px-3.5 py-2.5 rounded-xl bg-rose-950/35 border border-rose-500/50 text-xs text-rose-200 flex items-center justify-between gap-2"
          >
            <span>
              ☠ Você tem {{ game.playerCurses.value.length }} maldição(ões) ativa(s). Compre o <strong>Amuleto de Hotfix</strong> em Relíquias para purificá-la!
            </span>
          </div>

          <!-- Abas de Categoria da Loja -->
          <div class="flex items-center gap-1.5 flex-wrap" data-testid="shop-category-tabs">
            <button
              v-for="cat in SHOP_CATEGORY_TABS"
              :key="cat.id"
              type="button"
              :data-testid="`shop-cat-${cat.id}`"
              @click="selectedShopCategory = cat.id"
              class="px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer whitespace-nowrap"
              :class="
                selectedShopCategory === cat.id
                  ? 'bg-[#7c3aed] border-[#7c3aed] text-white'
                  : 'bg-[#13162d] border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white'
              "
            >
              {{ cat.label }}
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div
              v-for="item in filteredShopCatalog"
              :key="item.id"
              class="p-4 rounded-xl bg-[#13162d] border flex flex-col justify-between gap-3"
              :class="
                item.requiredNpcId
                  ? 'border-[#7c3aed]/75'
                  : item.rotatingPool
                    ? 'border-cyan-500/40'
                    : 'border-slate-800'
              "
            >
              <div class="space-y-1">
                <div class="flex items-start justify-between gap-2">
                  <span class="text-sm font-bold text-white">{{ item.name }}</span>
                  <span class="text-xs font-bold text-[#00ffff] tabular-nums shrink-0">
                    {{ item.price }} G
                  </span>
                </div>
                <div class="text-[11px] text-violet-300 flex flex-wrap items-center gap-x-1.5">
                  <span>
                    {{ item.category === 'gear' ? 'Equipamento' : item.category === 'relic' ? 'Relíquia' : item.category === 'buff' ? 'Tático' : 'Consumível' }}
                  </span>
                  <span v-if="item.requiredNpcId" class="text-[#00ffff]">
                    · Exclusivo de {{ NPCS[item.requiredNpcId].name }}
                  </span>
                  <span v-else-if="item.rotatingPool" class="text-amber-300">
                    · Rotação da Run
                  </span>
                  <span>· Estoque: {{ save.shopStock[item.id] ?? 0 }}</span>
                </div>
                <p class="text-xs text-slate-300 leading-snug pt-0.5">{{ item.description }}</p>
              </div>

              <button
                type="button"
                :disabled="(save.shopStock[item.id] ?? 0) <= 0 || player.gold < item.price"
                @click="handleBuy(item.id)"
                class="w-full py-2 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                {{
                  (save.shopStock[item.id] ?? 0) <= 0
                    ? 'Esgotado'
                    : player.gold < item.price
                      ? 'G insuficientes'
                      : 'Comprar'
                }}
              </button>
            </div>
          </div>
        </div>

        <!-- TAB 3: QUESTS (3 SUB-OBJETIVOS) & CONVERSAS DE EQUIPE -->
        <div v-else-if="game.menuTab.value === 'quests'" class="space-y-6">
          <div class="space-y-3">
            <h3 class="text-sm font-bold text-white">
              Questlines desta Run (3 Etapas · 1/3 Protótipo · 2/3 MVP · 3/3 Lendário)
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div
                v-for="npc in game.activeNpcs.value"
                :key="npc.id"
                class="p-4 rounded-xl bg-[#13162d] border border-slate-800 space-y-3"
              >
                <div class="flex items-center gap-3">
                  <PortraitCrop
                    sheet="npcs"
                    :index="npc.faceIndex"
                    :size="52"
                    :alt="npc.name"
                    class="rounded-lg border border-slate-700"
                  />
                  <div class="min-w-0">
                    <div class="text-sm font-bold text-white truncate">{{ npc.name }}</div>
                    <div class="text-[11px] text-violet-300 truncate">{{ npc.roleTitle }}</div>
                  </div>
                </div>

                <template v-if="save.quests[npc.questId]">
                  <div class="text-xs font-bold text-[#00ffff]">
                    {{ save.quests[npc.questId].title }}
                  </div>
                  <p class="text-xs text-slate-300 leading-snug">
                    {{ save.quests[npc.questId].summary }}
                  </p>

                  <!-- Lista dos 3 sub-objetivos -->
                  <div class="space-y-1.5 pt-1 border-t border-slate-800/80">
                    <div
                      v-for="(obj, sIdx) in save.quests[npc.questId].objectives"
                      :key="obj.id"
                      class="text-[11px] flex items-start gap-1.5 leading-snug"
                    >
                      <span
                        class="font-bold shrink-0 mt-0.5"
                        :class="
                          obj.result === 'passed'
                            ? 'text-emerald-400'
                            : obj.result === 'failed'
                              ? 'text-rose-400'
                              : 'text-slate-500'
                        "
                      >
                        {{ obj.result === 'passed' ? '✓' : obj.result === 'failed' ? '✕' : `${sIdx + 1}.` }}
                      </span>
                      <span
                        :class="
                          obj.completed
                            ? obj.result === 'passed'
                              ? 'text-emerald-200/90'
                              : 'text-rose-300/85 line-through'
                            : 'text-slate-300'
                        "
                      >
                        {{ obj.description }}
                      </span>
                    </div>
                  </div>

                  <div class="text-[11px] font-semibold flex items-center gap-1.5 pt-1">
                    <CheckCircle2
                      v-if="
                        save.quests[npc.questId].status === 'completed_full' ||
                        save.quests[npc.questId].status === 'completed_mvp' ||
                        save.quests[npc.questId].status === 'completed'
                      "
                      class="w-3.5 h-3.5 text-emerald-400 shrink-0"
                    />
                    <span
                      :class="
                        save.quests[npc.questId].status === 'completed_full' ||
                        save.quests[npc.questId].status === 'completed'
                          ? 'text-emerald-400'
                          : save.quests[npc.questId].status === 'completed_mvp'
                            ? 'text-sky-300'
                            : save.quests[npc.questId].status === 'completed_partial'
                              ? 'text-amber-300'
                              : save.quests[npc.questId].status === 'failed'
                                ? 'text-rose-400'
                                : save.quests[npc.questId].status === 'ready-to-turn-in'
                                  ? 'text-[#00ffff]'
                                  : 'text-violet-300'
                      "
                    >
                      {{
                        save.quests[npc.questId].status === 'completed_full' ||
                        save.quests[npc.questId].status === 'completed'
                          ? `Lendário 3/3 (+${(save.quests[npc.questId].earnedGold ?? 0) + (save.quests[npc.questId].bonusGold ?? 0)} G)`
                          : save.quests[npc.questId].status === 'completed_mvp'
                            ? `MVP 2/3 (+${save.quests[npc.questId].earnedGold ?? 0} G)`
                            : save.quests[npc.questId].status === 'completed_partial'
                              ? `Protótipo 1/3 (+${save.quests[npc.questId].earnedGold ?? 0} G)`
                              : save.quests[npc.questId].status === 'failed'
                                ? 'Falhou 0/3 · Boss +1 Pressão'
                                : save.quests[npc.questId].status === 'ready-to-turn-in'
                                  ? `Entregar ao NPC (${save.quests[npc.questId].subObjectivesPassed ?? 0}/3 aprovadas)`
                                  : save.quests[npc.questId].status === 'active'
                                    ? `Em andamento (${save.quests[npc.questId].subObjectivesPassed ?? 0}/3 aprovadas)`
                                    : `Fale com o NPC (${save.quests[npc.questId].rewardGoldRange[0]}–${save.quests[npc.questId].rewardGoldRange[1]} G)`
                      }}
                    </span>
                  </div>
                </template>
              </div>
            </div>
          </div>

          <!-- Conversas de Equipe entre os 3 colegas presentes nesta Run -->
          <div class="space-y-3 pt-2 border-t border-slate-800">
            <h3 class="text-sm font-bold text-white">
              Conversas de Equipe — Relatos dos Colegas Presentes
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div
                v-for="ct in game.runCrossTalks.value"
                :key="ct.pairKey"
                class="p-4 rounded-xl bg-[#13162d] border border-slate-800 flex flex-col justify-between gap-3"
              >
                <div class="space-y-1">
                  <div class="text-xs font-bold text-violet-300">
                    {{ NPCS[ct.npcA].name }} × {{ NPCS[ct.npcB].name }}
                  </div>
                  <div class="text-sm font-bold text-white">{{ ct.topic }}</div>
                  <div class="text-[11px] text-slate-400">
                    {{ save.triggeredCrossTalks.includes(ct.pairKey) ? 'Descoberto' : 'Disponível para ouvir' }}
                  </div>
                </div>
                <button
                  type="button"
                  @click="handlePlayCrossTalk(ct.pairKey)"
                  class="w-full py-2 rounded-lg bg-[#1c2040] hover:bg-[#252b54] border border-slate-700 hover:border-[#00ffff] text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <MessageSquare class="w-3.5 h-3.5 text-[#00ffff]" />
                  <span>Ouvir Conversa</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 4: SALVAR / SISTEMA -->
        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="p-5 rounded-xl bg-[#13162d] border border-slate-800 space-y-3.5">
            <h3 class="text-sm font-bold text-white">Gerenciamento de Save (localStorage)</h3>
            <p class="text-xs text-slate-400">
              Salve sua run a qualquer momento, carregue o último ponto ou apague o slot salvo. Tempo atual:
              <strong class="text-white tabular-nums">{{ formatDuration(save.playTimeSeconds) }}</strong>.
            </p>

            <!-- Resumo do slot salvo -->
            <div
              class="p-3 rounded-lg bg-[#0d0f20] border border-slate-800 text-xs space-y-1 tabular-nums"
              data-testid="menu-save-slot-summary"
            >
              <template v-if="game.savedSnapshotMeta.value">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-bold text-white">{{ game.savedSnapshotMeta.value.playerName }}</span>
                  <span class="text-[#00ffff] font-bold">{{ game.savedSnapshotMeta.value.gold }} G</span>
                </div>
                <div class="text-[11px] text-slate-400">
                  {{ game.savedSnapshotMeta.value.className }} · {{ game.savedSnapshotMeta.value.artifactWeight.toFixed(1) }}/3.0 Artefatos
                  <span v-if="game.savedSnapshotMeta.value.savedAt">
                    · {{ formatSavedDate(game.savedSnapshotMeta.value.savedAt) }}
                  </span>
                </div>
                <div class="text-[11px] text-violet-300/90">
                  Equipe: {{ game.savedSnapshotMeta.value.activeNpcNames.join(', ') }}
                </div>
              </template>
              <div v-else class="text-slate-500 italic">
                Nenhum save gravado no navegador no momento.
              </div>
            </div>

            <div class="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                @click="game.saveToLocalStorage(false)"
                class="px-4 py-2.5 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Save class="w-4 h-4" />
                <span>Salvar Agora</span>
              </button>
              <button
                type="button"
                :disabled="!game.savedSnapshotMeta.value"
                @click="game.loadFromLocalStorage()"
                class="px-4 py-2.5 rounded-lg bg-[#1c2040] hover:bg-[#262b54] disabled:opacity-40 border border-slate-700 text-white text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
              >
                <RotateCcw class="w-4 h-4 text-[#00ffff]" />
                <span>Carregar Save</span>
              </button>

              <template v-if="game.savedSnapshotMeta.value && !confirmDeleteSave">
                <button
                  type="button"
                  data-testid="menu-delete-save-btn"
                  @click="confirmDeleteSave = true"
                  class="px-3.5 py-2.5 rounded-lg bg-rose-950/50 hover:bg-rose-900/70 border border-rose-500/45 text-rose-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 class="w-4 h-4" />
                  <span>Apagar Save</span>
                </button>
              </template>
              <template v-else-if="game.savedSnapshotMeta.value && confirmDeleteSave">
                <button
                  type="button"
                  data-testid="menu-confirm-delete-save-btn"
                  @click="handleDeleteSave"
                  class="px-3.5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Confirmar Exclusão
                </button>
                <button
                  type="button"
                  @click="confirmDeleteSave = false"
                  class="px-3 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
              </template>
            </div>

            <!-- Histórico cross-run / memória dos NPCs -->
            <div class="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 tabular-nums">
              <span>
                Histórico: <strong class="text-slate-200">{{ game.profileMeta.value.totalRunsStarted }}</strong> runs ·
                <strong class="text-emerald-300">{{ game.profileMeta.value.totalVictories }}</strong> vitórias ·
                <strong class="text-violet-300">{{ game.profileMeta.value.knownNpcIds.length }}/8</strong> NPCs conhecidos
              </span>
              <template v-if="game.profileMeta.value.totalRunsStarted > 0 && !confirmClearMemory">
                <button
                  type="button"
                  data-testid="menu-clear-memory-btn"
                  @click="confirmClearMemory = true"
                  class="text-slate-400 hover:text-rose-300 underline cursor-pointer"
                >
                  Limpar Memória de Runs
                </button>
              </template>
              <div v-else-if="confirmClearMemory" class="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="menu-confirm-clear-memory-btn"
                  @click="handleClearMemory"
                  class="text-rose-300 font-bold hover:underline cursor-pointer"
                >
                  Confirmar Reset
                </button>
                <button
                  type="button"
                  @click="confirmClearMemory = false"
                  class="text-slate-400 hover:text-white cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>

          <div class="p-5 rounded-xl bg-[#13162d] border border-slate-800 space-y-3">
            <h3 class="text-sm font-bold text-white">Opções & Navegação</h3>
            <div class="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                @click="audio.toggleMute()"
                class="px-4 py-2.5 rounded-lg bg-[#1c2040] hover:bg-[#262b54] border border-slate-700 text-white text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
              >
                <VolumeX v-if="audio.state.muted" class="w-4 h-4 text-rose-400" />
                <Volume2 v-else class="w-4 h-4 text-[#00ffff]" />
                <span>{{ audio.state.muted ? 'Áudio RPG Mutado' : 'Áudio RPG Ativo' }}</span>
              </button>
              <button
                type="button"
                @click="emit('open-express-cv')"
                class="px-4 py-2.5 rounded-lg bg-[#00ffff] hover:bg-cyan-300 text-slate-950 text-xs font-extrabold flex items-center gap-2 transition-colors cursor-pointer"
              >
                <FileText class="w-4 h-4" />
                <span>Voltar ao Portfólio (Modo Express)</span>
              </button>
              <button
                type="button"
                @click="handleNewRandomRun"
                class="px-4 py-2.5 rounded-lg bg-[#1c2040] hover:bg-[#262b54] border border-slate-700 text-violet-200 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Sparkles class="w-4 h-4" />
                <span>Nova Run Aleatória</span>
              </button>
              <button
                type="button"
                @click="game.returnToTitle()"
                class="px-4 py-2.5 rounded-lg bg-transparent hover:bg-white/5 border border-slate-700 text-slate-300 text-xs font-bold transition-colors cursor-pointer"
              >
                Voltar à Tela Inicial
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
