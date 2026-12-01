<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { getFaceGridCoord } from '../../game/data/assets';
import { loadSpriteImage } from '../../game/engine/spriteCache';

const props = withDefaults(
  defineProps<{
    sheet: 'protagonists' | 'boss' | 'npcs';
    index: number;
    size?: number;
    alt?: string;
  }>(),
  {
    size: 96,
    alt: 'Retrato do personagem',
  },
);

const canvasRef = ref<HTMLCanvasElement | null>(null);
const loaded = ref(false);

async function drawPortrait() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const coord = getFaceGridCoord(props.sheet, props.index);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const px = props.size;
  canvas.width = Math.round(px * dpr);
  canvas.height = Math.round(px * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, px, px);

  try {
    const img = await loadSpriteImage(coord.src);
    loaded.value = true;

    const cellW = img.naturalWidth / coord.cols;
    const cellH = img.naturalHeight / coord.rows;
    const sx = coord.col * cellW;
    const sy = coord.row * cellH;

    // Cover-crop preservando proporção original centrada no topo/rosto
    const scale = Math.max(px / cellW, px / cellH);
    const drawW = cellW * scale;
    const drawH = cellH * scale;
    const dx = (px - drawW) / 2;
    const dy = (px - drawH) * 0.16;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, cellW, cellH, dx, dy, drawW, drawH);
  } catch {
    loaded.value = false;
  }
}

onMounted(drawPortrait);
watch(() => [props.sheet, props.index, props.size], drawPortrait);
</script>

<template>
  <div
    class="relative overflow-hidden bg-[#121426] shrink-0 select-none"
    :style="{ width: `${size}px`, height: `${size}px` }"
    role="img"
    :aria-label="alt"
  >
    <canvas
      ref="canvasRef"
      class="block w-full h-full"
    />
    <div
      v-if="!loaded"
      class="absolute inset-0 flex items-center justify-center text-xs text-slate-400 font-semibold"
    >
      {{ alt.slice(0, 2).toUpperCase() }}
    </div>
  </div>
</template>
