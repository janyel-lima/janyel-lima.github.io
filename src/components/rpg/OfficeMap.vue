<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import {
  Backpack,
  Compass,
  FileText,
  Save,
  ScrollText,
  ShoppingBag,
  Sparkles,
} from 'lucide-vue-next';
import {
  BOSS_ASSETS,
  NPC_STATIC_SHEET,
  PROTAGONIST_ASSETS,
  resolveBossWalkFrame,
  resolveProtagonistWalkFrame,
} from '../../game/data/assets';
import {
  MAP_CONFIG,
  MAP_DOORS,
  resolveMapZone,
} from '../../game/data/mapConfig';
import { NPCS } from '../../game/data/npcs';
import {
  findNearestInteraction,
  getVisibleInteractables,
  movePlayerWithCollisions,
  type NearbyTarget,
} from '../../game/engine/gameEngineLogic';
import { getCachedImage, preloadAllGameAssets } from '../../game/engine/spriteCache';
import { soundEngine } from '../../game/engine/soundEngine';
import { useGameState } from '../../game/engine/useGameState';
import AudioControls from './AudioControls.vue';
import PortraitCrop from './PortraitCrop.vue';

const emit = defineEmits<{
  (e: 'open-express-cv'): void;
}>();

const game = useGameState();

const containerRef = ref<HTMLDivElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);
const nearbyTarget = ref<NearbyTarget | null>(null);
const assetsReady = ref(false);

const player = computed(() => game.player.value);
const stats = computed(() => game.effectiveStats.value);
const playerFaceIndex = computed(() =>
  player.value ? PROTAGONIST_ASSETS[player.value.protagonistId].faceIndex : 0,
);

// --- Estado mutável fora da reatividade Vue para loop 60fps suave ---
const keysHeld = new Set<string>();
let clickTarget: { x: number; y: number } | null = null;
let walkDistanceAccum = 0;
let walkFrameStep = 0;
let lastBumpedDoorAt = 0;
let rafId: number | null = null;
let lastTime = 0;
let lastNearbyCheckAt = 0;

// Câmera e projeção de coordenadas tela <-> mapa
const viewport = {
  cssW: 1280,
  cssH: 720,
  mapW: 1057,
  mapH: 1488,
  camX: 0,
  camY: 0,
  scale: 1,
};

// Pool pré-alocado (zero GC) para partículas roxas de teleporte do Boss
interface VortexParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: 'violet' | 'cyan';
}
const PARTICLE_POOL_SIZE = 72;
const particles: VortexParticle[] = Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
  active: false,
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  life: 0,
  maxLife: 0.6,
  size: 3,
  hue: 'violet',
}));
let particleCursor = 0;

function spawnTeleportParticle(wx: number, wy: number) {
  const p = particles[particleCursor];
  particleCursor = (particleCursor + 1) % PARTICLE_POOL_SIZE;
  const angle = Math.random() * Math.PI * 2;
  const radius = 6 + Math.random() * 24;
  p.active = true;
  p.x = wx + Math.cos(angle) * radius;
  p.y = wy + Math.sin(angle) * (radius * 0.6);
  p.vx = Math.cos(angle + Math.PI / 2) * (18 + Math.random() * 24);
  p.vy = -30 - Math.random() * 45;
  p.life = 0;
  p.maxLife = 0.45 + Math.random() * 0.4;
  p.size = 2 + Math.random() * 3.5;
  p.hue = Math.random() < 0.78 ? 'violet' : 'cyan';
}

function updateViewportMetrics() {
  const container = containerRef.value;
  const canvas = canvasRef.value;
  if (!container || !canvas) return;
  const rect = container.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  viewport.cssW = Math.max(320, rect.width);
  viewport.cssH = Math.max(320, rect.height);
  canvas.width = Math.round(viewport.cssW * dpr);
  canvas.height = Math.round(viewport.cssH * dpr);

  const mapImg = getCachedImage(MAP_CONFIG.imageSrc);
  const natW = mapImg?.naturalWidth || 1057;
  const natH = mapImg?.naturalHeight || 1488;
  // Escala responsiva: mostra uma boa porção do escritório com leitura nítida
  const targetWidth = Math.min(1120, Math.max(viewport.cssW * 0.96, 780));
  viewport.scale = targetWidth / natW;
  viewport.mapW = natW * viewport.scale;
  viewport.mapH = natH * viewport.scale;
}

function screenToNormalizedMap(clientX: number, clientY: number): { x: number; y: number } | null {
  const canvas = canvasRef.value;
  if (!canvas) return null;
  const rect = canvas.getBoundingClientRect();
  const sx = clientX - rect.left;
  const sy = clientY - rect.top;
  const wx = sx + viewport.camX;
  const wy = sy + viewport.camY;
  const nx = wx / viewport.mapW;
  const ny = wy / viewport.mapH;
  if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return null;
  return { x: nx, y: ny };
}

function triggerCurrentInteraction() {
  const target = nearbyTarget.value;
  if (!target || game.activeDialogue.value || game.menuOpen.value || game.isPaused.value) {
    return;
  }
  clickTarget = null;
  keysHeld.clear();
  soundEngine.uiConfirm();
  if (target.kind === 'npc') {
    game.interactWithNpc(target.id);
  } else if (target.kind === 'interactable') {
    game.interactWithMapObject(target.id);
  } else if (target.kind === 'locked-door') {
    game.inspectLockedDoor(target.door);
  }
}

function handleCanvasPointerDown(e: PointerEvent) {
  if (game.activeDialogue.value || game.menuOpen.value || game.isPaused.value) return;
  const save = game.saveState.value;
  if (!save) return;

  const norm = screenToNormalizedMap(e.clientX, e.clientY);
  if (!norm) return;

  // Se clicou diretamente em um NPC próximo, interage já!
  for (const npcId of save.activeNpcIds) {
    const npc = NPCS[npcId];
    const clickDist = Math.hypot(norm.x - npc.spawnPosition.x, norm.y - npc.spawnPosition.y);
    if (clickDist < 0.045) {
      const playerDist = Math.hypot(
        save.player.position.x - npc.spawnPosition.x,
        save.player.position.y - npc.spawnPosition.y,
      );
      if (playerDist < 0.095) {
        soundEngine.uiConfirm();
        game.interactWithNpc(npcId);
        return;
      }
    }
  }

  // Se clicou diretamente em objeto interativo próximo, interage!
  const visibleObjects = getVisibleInteractables(
    save.activeNpcIds,
    save.quests,
    save.discoveredSpotIds,
    save.runExplorationEvents,
  );
  for (const obj of visibleObjects) {
    const clickDist = Math.hypot(norm.x - obj.position.x, norm.y - obj.position.y);
    if (clickDist < 0.045) {
      const playerDist = Math.hypot(
        save.player.position.x - obj.position.x,
        save.player.position.y - obj.position.y,
      );
      if (playerDist < obj.radius + 0.04) {
        soundEngine.uiConfirm();
        game.interactWithMapObject(obj.id);
        return;
      }
    }
  }

  clickTarget = norm;
}

function clearInputs() {
  keysHeld.clear();
  clickTarget = null;
}

function onKeydown(e: KeyboardEvent) {
  if (game.screen.value !== 'overworld' || game.menuOpen.value || game.isPaused.value) {
    return;
  }
  const key = e.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
    e.preventDefault();
    keysHeld.add(key);
    clickTarget = null;
  } else if (key === 'e' || key === 'enter' || key === ' ') {
    if (nearbyTarget.value) {
      e.preventDefault();
      triggerCurrentInteraction();
    }
  } else if (key === 'm' || key === 'i') {
    e.preventDefault();
    clearInputs();
    game.openMenu('inventory');
  } else if (key === 'f5') {
    e.preventDefault();
    game.saveToLocalStorage(false);
  }
}

function onKeyup(e: KeyboardEvent) {
  keysHeld.delete(e.key.toLowerCase());
}

function stepSimulation(dt: number, now: number) {
  const save = game.saveState.value;
  if (!save) return;

  const canMove =
    game.screen.value === 'overworld' &&
    !game.activeDialogue.value &&
    !game.menuOpen.value &&
    !game.isPaused.value &&
    !game.bossTeleport.active &&
    !game.pendingSavingThrow.value;

  let vx = 0;
  let vy = 0;

  if (canMove) {
    if (keysHeld.has('w') || keysHeld.has('arrowup')) vy -= 1;
    if (keysHeld.has('s') || keysHeld.has('arrowdown')) vy += 1;
    if (keysHeld.has('a') || keysHeld.has('arrowleft')) vx -= 1;
    if (keysHeld.has('d') || keysHeld.has('arrowright')) vx += 1;

    if (vx === 0 && vy === 0 && clickTarget) {
      const dx = clickTarget.x - save.player.position.x;
      const dy = clickTarget.y - save.player.position.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.012) {
        clickTarget = null;
      } else {
        vx = dx / dist;
        vy = dy / dist;
      }
    }

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      vx /= len;
      vy /= len;

      // Atualiza direção de facing
      if (Math.abs(vx) > Math.abs(vy)) {
        save.player.facing = vx > 0 ? 'right' : 'left';
      } else {
        save.player.facing = vy > 0 ? 'down' : 'up';
      }

      // Velocidade compensada pelo aspect ratio do mapa para movimento uniforme
      const speedX = MAP_CONFIG.playerSpeed / MAP_CONFIG.aspectRatio;
      const speedY = MAP_CONFIG.playerSpeed;
      const stepX = vx * speedX * dt;
      const stepY = vy * speedY * dt;

      const res = movePlayerWithCollisions(
        save.player.position,
        stepX,
        stepY,
        save.unlockedDoorIds,
      );

      if (res.moved) {
        const distMoved = Math.hypot(
          res.x - save.player.position.x,
          res.y - save.player.position.y,
        );
        save.player.position.x = res.x;
        save.player.position.y = res.y;
        save.player.currentZone = resolveMapZone(res.x, res.y);

        // Gait sync à distância percorrida + SFX sutil de passos
        walkDistanceAccum += distMoved;
        if (walkDistanceAccum >= 0.022) {
          walkDistanceAccum = 0;
          walkFrameStep = (walkFrameStep + 1) % 4;
          if (walkFrameStep === 1 || walkFrameStep === 3) {
            soundEngine.footstep();
          }
        }
      } else {
        clickTarget = null;
        if (res.bumpedDoor && now - lastBumpedDoorAt > 1800) {
          lastBumpedDoorAt = now;
          soundEngine.doorLocked();
          game.pushToast(`${res.bumpedDoor.name}: Trancada`, 'warning');
        }
      }
    } else {
      walkFrameStep = 0;
    }
  } else {
    walkFrameStep = 0;
  }

  // Atualiza câmera suave centrada no jogador (sobe ligeiramente durante diálogo para manter personagens visíveis)
  const dialogueOffsetY = game.activeDialogue.value || game.bossTeleport.active ? 105 : 0;
  const targetCamX = save.player.position.x * viewport.mapW - viewport.cssW / 2;
  const targetCamY = save.player.position.y * viewport.mapH - viewport.cssH / 2 + dialogueOffsetY;
  const maxCamX = Math.max(0, viewport.mapW - viewport.cssW);
  const maxCamY = Math.max(0, viewport.mapH - viewport.cssH + (dialogueOffsetY > 0 ? 120 : 0));

  const clampedX =
    viewport.mapW <= viewport.cssW
      ? -(viewport.cssW - viewport.mapW) / 2
      : Math.max(0, Math.min(maxCamX, targetCamX));
  const clampedY =
    viewport.mapH <= viewport.cssH
      ? -(viewport.cssH - viewport.mapH) / 2
      : Math.max(0, Math.min(maxCamY, targetCamY));

  const lerp = 1 - Math.exp(-10 * dt);
  viewport.camX += (clampedX - viewport.camX) * lerp;
  viewport.camY += (clampedY - viewport.camY) * lerp;

  // Partículas do teleporte roxo do Boss
  if (game.bossTeleport.active) {
    const bx = game.bossTeleport.position.x * viewport.mapW;
    const by = game.bossTeleport.position.y * viewport.mapH;
    const burst = game.bossTeleport.phase === 'present' ? 1 : 4;
    for (let i = 0; i < burst; i++) {
      spawnTeleportParticle(bx, by);
    }
  }

  for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
    const p = particles[i];
    if (!p.active) continue;
    p.life += dt;
    if (p.life >= p.maxLife) {
      p.active = false;
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }

  // Checa proximidade de interações a ~10Hz (fora do loop reativo 60Hz)
  if (now - lastNearbyCheckAt > 100) {
    lastNearbyCheckAt = now;
    const found = findNearestInteraction(
      save.player.position,
      save.activeNpcIds,
      save.unlockedDoorIds,
      save.quests,
      save.discoveredSpotIds,
      save.runExplorationEvents,
    );
    if (found?.id !== nearbyTarget.value?.id || found?.label !== nearbyTarget.value?.label) {
      nearbyTarget.value = found;
    }
  }
}

function renderScene(now: number) {
  const canvas = canvasRef.value;
  const save = game.saveState.value;
  if (!canvas || !save) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Fundo escuro obsidian
  ctx.fillStyle = '#070811';
  ctx.fillRect(0, 0, viewport.cssW, viewport.cssH);

  ctx.save();
  ctx.translate(-viewport.camX, -viewport.camY);

  // 1) Desenha o mapa único da Orion Corp
  const mapImg = getCachedImage(MAP_CONFIG.imageSrc);
  if (mapImg) {
    ctx.drawImage(mapImg, 0, 0, viewport.mapW, viewport.mapH);
  } else {
    ctx.fillStyle = '#121426';
    ctx.fillRect(0, 0, viewport.mapW, viewport.mapH);
  }

  const pulse = 0.5 + 0.5 * Math.sin(now / 280);

  // 2) Indicadores de portas trancadas
  for (const door of MAP_DOORS) {
    if (save.unlockedDoorIds.includes(door.id)) continue;
    const dx = door.position.x * viewport.mapW;
    const dy = door.position.y * viewport.mapH;
    ctx.save();
    ctx.fillStyle = `rgba(239, 68, 68, ${0.22 + pulse * 0.14})`;
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(dx, dy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ícone de cadeado geométrico simples
    ctx.fillStyle = '#fef2f2';
    ctx.fillRect(dx - 4.5, dy - 1, 9, 7);
    ctx.strokeStyle = '#fef2f2';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(dx, dy - 1.5, 3.2, Math.PI, 0);
    ctx.stroke();
    ctx.restore();
  }

  // 3) Objetos interativos visíveis (Quests ativas, Vending Machine, Mesa do Boss e Pontos Misteriosos ???)
  const visibleObjs = getVisibleInteractables(
    save.activeNpcIds,
    save.quests,
    save.discoveredSpotIds,
    save.runExplorationEvents,
  );
  for (const obj of visibleObjs) {
    const ox = obj.position.x * viewport.mapW;
    const oy = obj.position.y * viewport.mapH;
    const isBoss = obj.kind === 'boss-desk';
    const isVending = obj.kind === 'vending-machine';
    const isMystery = obj.kind === 'mystery-event';
    const isLore = obj.kind === 'lore-note';
    const isLoot = obj.kind === 'loot-cache';
    const color = isBoss
      ? '#a855f7'
      : isVending
        ? '#22d3ee'
        : isMystery
          ? '#f59e0b'
          : isLore
            ? '#fbbf24'
            : isLoot
              ? '#34d399'
              : '#00ffff';

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.55 + pulse * 0.4;
    ctx.beginPath();
    ctx.arc(
      ox,
      oy,
      isMystery || isLore || isLoot ? 9 + pulse * 3 : 12 + pulse * 4,
      0,
      Math.PI * 2,
    );
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.arc(ox, oy, isMystery || isLore || isLoot ? 8.5 : 11, 0, Math.PI * 2);
    ctx.fill();

    // Marcador de texto conciso acima do objeto (eventos de exploração SEMPRE exibem "???")
    ctx.globalAlpha = 0.96;
    ctx.font = '700 11px Rajdhani, sans-serif';
    ctx.textAlign = 'center';
    const label = isBoss
      ? 'ENTREVISTA FINAL'
      : isVending
        ? 'LOJA ARCANA'
        : isMystery || isLore || isLoot
          ? '???'
          : 'OBJETIVO';
    const tw = ctx.measureText(label).width + 12;
    ctx.fillStyle = 'rgba(10, 11, 20, 0.9)';
    ctx.fillRect(ox - tw / 2, oy - 30, tw, 17);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.strokeRect(ox - tw / 2, oy - 30, tw, 17);
    ctx.fillStyle = isMystery ? '#fde68a' : '#f8fafc';
    ctx.fillText(label, ox, oy - 18);
    ctx.restore();
  }

  // 4) Indicador de destino de clique
  if (clickTarget) {
    const tx = clickTarget.x * viewport.mapW;
    const ty = clickTarget.y * viewport.mapH;
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(tx, ty, 8 + pulse * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 5) Lista ordenada por Y (depth-sorting) de todos os personagens no mapa
  type RenderActor = { y: number; draw: () => void };
  const actors: RenderActor[] = [];

  // 5a) Boss aguardando na Sala do Final Boss (some da sala enquanto estiver teleportado)
  if (!game.bossTeleport.active) {
    const bossDeskY = MAP_CONFIG.bossPosition.y * viewport.mapH;
    actors.push({
      y: bossDeskY,
      draw: () => {
        const bx = MAP_CONFIG.bossPosition.x * viewport.mapW;
        const by = bossDeskY;
        drawBossOverworldSprite(ctx, bx, by, 'down', 0, 1, 'Janyel Lima');
      },
    });
  }

  // 5b) Os 3 NPCs ativos desta run (estáticos em seu spawn — grid 5x7)
  const npcImg = getCachedImage(NPC_STATIC_SHEET.src);
  for (const npcId of save.activeNpcIds) {
    const npc = NPCS[npcId];
    const nx = npc.spawnPosition.x * viewport.mapW;
    const ny = npc.spawnPosition.y * viewport.mapH;
    const quest = save.quests[npc.questId];

    actors.push({
      y: ny,
      draw: () => {
        ctx.save();
        // Sombra no chão
        ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        ctx.beginPath();
        ctx.ellipse(nx, ny + 18, 17, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        // Anel sutil se perto
        if (nearbyTarget.value?.kind === 'npc' && nearbyTarget.value.id === npcId) {
          ctx.strokeStyle = '#00ffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(nx, ny + 18, 22, 10, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        const spriteSize = 54;
        if (npcImg) {
          const cellW = npcImg.naturalWidth / NPC_STATIC_SHEET.cols;
          const cellH = npcImg.naturalHeight / NPC_STATIC_SHEET.rows;
          const sx = npc.staticSprite.col * cellW;
          const sy = npc.staticSprite.row * cellH;
          ctx.drawImage(
            npcImg,
            sx,
            sy,
            cellW,
            cellH,
            nx - spriteSize / 2,
            ny - spriteSize + 20,
            spriteSize,
            spriteSize * (cellH / cellW),
          );
        }

        // Marcador de Quest (! disponível, ? pronto pra entrega, ✓ 3/3, ★ MVP 2/3, ½ 1/3, ✕ falha)
        const badge =
          quest?.status === 'available'
            ? { text: '!', bg: '#7c3aed', border: '#c4b5fd' }
            : quest?.status === 'ready-to-turn-in'
              ? { text: '?', bg: '#0891b2', border: '#00ffff' }
              : quest?.status === 'completed_full' || quest?.status === 'completed'
                ? { text: '✓', bg: '#065f46', border: '#34d399' }
                : quest?.status === 'completed_mvp'
                  ? { text: '★', bg: '#4c1d95', border: '#38bdf8' }
                  : quest?.status === 'completed_partial'
                    ? { text: '½', bg: '#92400e', border: '#fbbf24' }
                    : quest?.status === 'failed'
                      ? { text: '✕', bg: '#881337', border: '#fb7185' }
                      : null;

        if (badge) {
          const bob = Math.sin(now / 260 + nx) * 2.5;
          ctx.fillStyle = badge.bg;
          ctx.strokeStyle = badge.border;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(nx, ny - 44 + bob, 9.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '800 12px Orbitron, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(badge.text, nx, ny - 40 + bob);
        }

        // Nameplate limpa abaixo do NPC
        ctx.font = '700 11px Rajdhani, sans-serif';
        ctx.textAlign = 'center';
        const tw = ctx.measureText(npc.name).width + 12;
        ctx.fillStyle = 'rgba(10, 11, 20, 0.85)';
        ctx.fillRect(nx - tw / 2, ny + 22, tw, 16);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText(npc.name, nx, ny + 34);
        ctx.restore();
      },
    });
  }

  // 5c) Protagonista jogável (pés ancorados exatamente em px, py = centro da hitbox)
  const px = save.player.position.x * viewport.mapW;
  const py = save.player.position.y * viewport.mapH;
  actors.push({
    y: py,
    draw: () => {
      const frame = resolveProtagonistWalkFrame(
        save.player.protagonistId,
        save.player.facing,
        walkFrameStep,
      );
      const sheetImg = getCachedImage(frame.src);

      ctx.save();
      // Sombra no chão exatamente sob os pés (py)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
      ctx.beginPath();
      ctx.ellipse(px, py + 1, 16, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Anel de destaque ciano do jogador
      ctx.strokeStyle = 'rgba(0, 255, 255, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(px, py + 1, 19, 8, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (sheetImg) {
        const sx = frame.cropRect ? frame.cropRect.sx : frame.col * (sheetImg.naturalWidth / frame.cols);
        const sy = frame.cropRect ? frame.cropRect.sy : frame.row * (sheetImg.naturalHeight / frame.rows);
        const sw = frame.cropRect ? frame.cropRect.sw : sheetImg.naturalWidth / frame.cols;
        const sh = frame.cropRect ? frame.cropRect.sh : sheetImg.naturalHeight / frame.rows;
        const targetH = 58;
        const targetW = targetH * (sw / sh);

        ctx.translate(px, py - targetH / 2 + 1);
        if (frame.flipX) {
          ctx.scale(-1, 1);
        }
        ctx.drawImage(sheetImg, sx, sy, sw, sh, -targetW / 2, -targetH / 2, targetW, targetH);
      }
      ctx.restore();

      // Nome do jogador
      ctx.save();
      ctx.font = '700 11px Rajdhani, sans-serif';
      ctx.textAlign = 'center';
      const label = save.player.name;
      const tw = ctx.measureText(label).width + 12;
      ctx.fillStyle = 'rgba(10, 11, 20, 0.88)';
      ctx.fillRect(px - tw / 2, py + 8, tw, 16);
      ctx.fillStyle = '#00ffff';
      ctx.fillText(label, px, py + 20);
      ctx.restore();
    },
  });

  // 5d) Aparição do Boss com teleporte roxo em questlines
  if (game.bossTeleport.active) {
    const bx = game.bossTeleport.position.x * viewport.mapW;
    const by = game.bossTeleport.position.y * viewport.mapH;
    const elapsed = (now - game.bossTeleport.startedAt) / 420;
    const alpha =
      game.bossTeleport.phase === 'entering'
        ? Math.min(1, Math.max(0.05, elapsed))
        : game.bossTeleport.phase === 'leaving'
          ? Math.max(0, 1 - elapsed)
          : 1;

    actors.push({
      y: by,
      draw: () => {
        // Círculo arcano roxo de teleporte no chão
        ctx.save();
        ctx.strokeStyle = `rgba(124, 58, 237, ${0.85 * alpha})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(bx, by + 18, 28, 12, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(0, 255, 255, ${0.65 * alpha})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(bx, by + 18, 19, 8, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        drawBossOverworldSprite(ctx, bx, by, game.bossTeleport.facing, 0, alpha, 'Janyel Lima');
      },
    });
  }

  actors.sort((a, b) => a.y - b.y);
  for (const actor of actors) {
    actor.draw();
  }

  // 6) Partículas roxas/cianas do teleporte
  for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
    const p = particles[i];
    if (!p.active) continue;
    const ratio = 1 - p.life / p.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, ratio * 0.9);
    ctx.fillStyle = p.hue === 'violet' ? '#a855f7' : '#00ffff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * ratio, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawBossOverworldSprite(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  facing: 'down' | 'left' | 'right' | 'up',
  frameStep: number,
  alpha: number,
  label: string,
) {
  const frame = resolveBossWalkFrame(facing, frameStep);
  const img = getCachedImage(frame.src);

  ctx.save();
  ctx.globalAlpha = alpha;

  // Aura sutil violeta sob o Boss
  ctx.fillStyle = 'rgba(124, 58, 237, 0.32)';
  ctx.beginPath();
  ctx.ellipse(bx, by + 18, 20, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (img) {
    const sx = frame.cropRect ? frame.cropRect.sx : frame.col * (img.naturalWidth / frame.cols);
    const sy = frame.cropRect ? frame.cropRect.sy : frame.row * (img.naturalHeight / frame.rows);
    const sw = frame.cropRect ? frame.cropRect.sw : img.naturalWidth / frame.cols;
    const sh = frame.cropRect ? frame.cropRect.sh : img.naturalHeight / frame.rows;
    const targetH = 60;
    const targetW = targetH * (sw / sh);
    ctx.drawImage(img, sx, sy, sw, sh, bx - targetW / 2, by - targetH + 20, targetW, targetH);
  }

  ctx.font = '700 11px Cinzel, serif';
  ctx.textAlign = 'center';
  const tw = ctx.measureText(label).width + 14;
  ctx.fillStyle = 'rgba(18, 10, 36, 0.92)';
  ctx.fillRect(bx - tw / 2, by - 46, tw, 17);
  ctx.strokeStyle = 'rgba(124, 58, 237, 0.8)';
  ctx.lineWidth = 1;
  ctx.strokeRect(bx - tw / 2, by - 46, tw, 17);
  ctx.fillStyle = '#d8b4fe';
  ctx.fillText(label, bx, by - 34);
  ctx.restore();
}

function loop(now: number) {
  const rawDt = lastTime ? (now - lastTime) / 1000 : 0.016;
  lastTime = now;
  const dt = Math.min(rawDt, 0.05);

  if (!game.menuOpen.value) {
    stepSimulation(dt, now);
    renderScene(now);
  }
  rafId = requestAnimationFrame(loop);
}

let resizeObserver: ResizeObserver | null = null;

onMounted(async () => {
  await preloadAllGameAssets();
  assetsReady.value = true;
  updateViewportMetrics();

  if (containerRef.value) {
    resizeObserver = new ResizeObserver(() => {
      updateViewportMetrics();
    });
    resizeObserver.observe(containerRef.value);
  }

  window.addEventListener('keydown', onKeydown);
  window.addEventListener('keyup', onKeyup);
  window.addEventListener('blur', clearInputs);
  document.addEventListener('visibilitychange', clearInputs);

  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);
});

onUnmounted(() => {
  if (rafId !== null) cancelAnimationFrame(rafId);
  resizeObserver?.disconnect();
  window.removeEventListener('keydown', onKeydown);
  window.removeEventListener('keyup', onKeyup);
  window.removeEventListener('blur', clearInputs);
  document.removeEventListener('visibilitychange', clearInputs);
});

// Controles virtuais para dispositivos touch
function holdVirtualKey(key: string) {
  keysHeld.add(key);
}
function releaseVirtualKey(key: string) {
  keysHeld.delete(key);
}

function openMenuTab(tab: 'inventory' | 'shop' | 'quests' | 'system') {
  clearInputs();
  game.openMenu(tab);
}
</script>

<template>
  <div
    ref="containerRef"
    class="relative w-full h-screen overflow-hidden bg-[#070811] select-none"
    data-testid="rpg-office-map"
  >
    <!-- Live Canvas 2D Map Viewport -->
    <canvas
      ref="canvasRef"
      class="block w-full h-full cursor-crosshair"
      data-testid="office-map-canvas"
      @pointerdown="handleCanvasPointerDown"
    />

    <!-- PERIMETER HUD (pointer-events-none wrapper, ZERO backdrop-blur over live canvas) -->
    <div
      v-if="player && stats"
      class="fixed inset-0 z-20 pointer-events-none p-3 sm:p-4 flex flex-col justify-between"
    >
      <!-- TOP ROW: Left Player Cluster + Right Zone & Utility Cluster -->
      <div class="flex items-start justify-between gap-3">
        <!-- TOP-LEFT: Protagonist Status Cluster -->
        <div
          class="pointer-events-auto rounded-xl bg-[#0a0b14]/92 border border-slate-700/80 shadow-[0_8px_28px_rgba(0,0,0,0.65)] p-2.5 sm:p-3 flex items-center gap-3 max-w-[330px]"
        >
          <PortraitCrop
            sheet="protagonists"
            :index="playerFaceIndex"
            :size="54"
            :alt="player.name"
            class="rounded-lg border border-[#7c3aed]/70"
          />
          <div class="min-w-0 flex-1 space-y-1.5">
            <div class="flex items-baseline justify-between gap-2">
              <span class="font-bold text-sm text-white truncate">{{ player.name }}</span>
              <span class="text-[11px] font-bold text-[#00ffff] tabular-nums shrink-0" data-testid="hud-player-gold">
                {{ player.gold }} G
              </span>
            </div>
            <div class="text-[11px] text-violet-300 font-medium truncate tabular-nums">
              {{ game.currentClass.value?.name }} · {{ game.artifactWeight.value.toFixed(1) }}/3.0 Artefatos
              <span v-if="game.failedQuestsCount.value > 0" class="text-rose-400">
                · {{ game.failedQuestsCount.value }} falha(s)
              </span>
            </div>
            <!-- HP & MP Compact Bars -->
            <div class="grid grid-cols-2 gap-2">
              <div>
                <div class="flex justify-between text-[10px] text-slate-300 tabular-nums">
                  <span>HP</span>
                  <span>{{ Math.round(player.hp) }}/{{ stats.maxHp }}</span>
                </div>
                <div class="h-1.5 w-full bg-slate-900 rounded-xs overflow-hidden">
                  <div
                    class="h-full bg-emerald-400 transition-transform duration-200 origin-left"
                    :style="{ width: `${Math.min(100, (player.hp / stats.maxHp) * 100)}%` }"
                  />
                </div>
              </div>
              <div>
                <div class="flex justify-between text-[10px] text-slate-300 tabular-nums">
                  <span>MP</span>
                  <span>{{ Math.round(player.mp) }}/{{ stats.maxMp }}</span>
                </div>
                <div class="h-1.5 w-full bg-slate-900 rounded-xs overflow-hidden">
                  <div
                    class="h-full bg-[#00ffff] transition-transform duration-200 origin-left"
                    :style="{ width: `${Math.min(100, (player.mp / stats.maxMp) * 100)}%` }"
                  />
                </div>
              </div>
            </div>
            <div
              v-if="game.playerBlessings.value.length > 0 || game.playerCurses.value.length > 0"
              class="flex items-center gap-2 text-[10px] font-bold pt-0.5"
            >
              <span v-if="game.playerBlessings.value.length > 0" class="text-emerald-300">
                ✦ {{ game.playerBlessings.value.length }} Bênção(s)
              </span>
              <span v-if="game.playerCurses.value.length > 0" class="text-rose-400">
                ☠ {{ game.playerCurses.value.length }} Maldição(ões)
              </span>
            </div>
          </div>
        </div>

        <!-- TOP-RIGHT: Zone Readout + Action Icons -->
        <div class="flex flex-col items-end gap-2">
          <div
            class="pointer-events-auto rounded-xl bg-[#0a0b14]/92 border border-slate-700/80 shadow-[0_8px_28px_rgba(0,0,0,0.65)] px-3 py-2 flex items-center gap-2"
          >
            <div class="hidden sm:flex items-center gap-2 pr-2 border-r border-slate-800">
              <Compass class="w-4 h-4 text-[#00ffff] shrink-0" />
              <div class="text-right">
                <div class="text-xs font-bold text-white leading-tight">
                  {{ game.currentZoneMeta.value.name }}
                </div>
                <div class="text-[10px] text-slate-400 leading-tight">
                  {{ game.currentZoneMeta.value.subtitle }}
                </div>
              </div>
            </div>

            <button
              type="button"
              tabindex="-1"
              aria-label="Abrir Inventário e Equipamentos"
              title="Equipamentos [M]"
              @click="openMenuTab('inventory')"
              class="p-2 rounded-lg bg-[#14172b] hover:bg-[#1e2240] border border-slate-700 text-slate-100 hover:text-[#00ffff] transition-colors cursor-pointer"
            >
              <Backpack class="w-4 h-4" />
            </button>

            <button
              type="button"
              tabindex="-1"
              aria-label="Abrir Quests e Conversas da Equipe"
              title="Quests & Equipe"
              @click="openMenuTab('quests')"
              class="p-2 rounded-lg bg-[#14172b] hover:bg-[#1e2240] border border-slate-700 text-slate-100 hover:text-[#00ffff] transition-colors cursor-pointer"
            >
              <ScrollText class="w-4 h-4" />
            </button>

            <button
              type="button"
              tabindex="-1"
              aria-label="Abrir Loja Dinâmica"
              title="Loja"
              @click="openMenuTab('shop')"
              class="p-2 rounded-lg bg-[#14172b] hover:bg-[#1e2240] border border-slate-700 text-slate-100 hover:text-[#00ffff] transition-colors cursor-pointer"
            >
              <ShoppingBag class="w-4 h-4" />
            </button>

            <button
              type="button"
              tabindex="-1"
              aria-label="Salvar Progresso"
              title="Salvar [F5]"
              @click="game.saveToLocalStorage(false)"
              class="p-2 rounded-lg bg-[#14172b] hover:bg-[#1e2240] border border-slate-700 text-slate-100 hover:text-violet-300 transition-colors cursor-pointer"
            >
              <Save class="w-4 h-4" />
            </button>

            <AudioControls compact />

            <button
              type="button"
              tabindex="-1"
              aria-label="Voltar ao Portfólio em Modo Express"
              title="Modo Express (Voltar ao Portfólio)"
              @click="emit('open-express-cv')"
              class="px-2.5 py-2 rounded-lg bg-[#14172b] hover:bg-[#1e2240] border border-[#7c3aed]/60 text-xs font-semibold text-violet-200 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileText class="w-3.5 h-3.5 text-[#00ffff]" />
              <span class="hidden md:inline">Portfólio</span>
            </button>
          </div>

          <!-- Compact Active Quest Tracker (desktop) -->
          <div
            class="hidden lg:block pointer-events-auto rounded-xl bg-[#0a0b14]/88 border border-slate-800 px-3 py-2.5 max-w-[290px] space-y-1.5"
          >
            <div class="text-[11px] font-bold text-violet-300 flex items-center justify-between gap-2">
              <span>NPCs desta Run</span>
              <span class="text-slate-400 tabular-nums">{{ game.artifactWeight.value.toFixed(1) }}/3.0</span>
            </div>
            <div
              v-for="npc in game.activeNpcs.value"
              :key="npc.id"
              class="text-xs flex items-center justify-between gap-2"
            >
              <span class="text-slate-200 font-medium truncate">{{ npc.name }}</span>
              <span
                class="text-[11px] shrink-0 tabular-nums"
                :class="
                  game.saveState.value?.quests[npc.questId]?.status === 'completed_full' ||
                  game.saveState.value?.quests[npc.questId]?.status === 'completed'
                    ? 'text-emerald-400'
                    : game.saveState.value?.quests[npc.questId]?.status === 'completed_mvp'
                      ? 'text-sky-300'
                      : game.saveState.value?.quests[npc.questId]?.status === 'completed_partial'
                        ? 'text-amber-300'
                        : game.saveState.value?.quests[npc.questId]?.status === 'failed'
                          ? 'text-rose-400'
                          : game.saveState.value?.quests[npc.questId]?.status === 'ready-to-turn-in'
                            ? 'text-[#00ffff]'
                            : game.saveState.value?.quests[npc.questId]?.status === 'active'
                              ? 'text-violet-300'
                              : 'text-slate-400'
                "
              >
                {{
                  game.saveState.value?.quests[npc.questId]?.status === 'completed_full' ||
                  game.saveState.value?.quests[npc.questId]?.status === 'completed'
                    ? 'Lendário (3/3)'
                    : game.saveState.value?.quests[npc.questId]?.status === 'completed_mvp'
                      ? 'MVP (2/3)'
                      : game.saveState.value?.quests[npc.questId]?.status === 'completed_partial'
                        ? 'Protótipo (1/3)'
                        : game.saveState.value?.quests[npc.questId]?.status === 'failed'
                          ? 'Falhou (0/3)'
                          : game.saveState.value?.quests[npc.questId]?.status === 'ready-to-turn-in'
                            ? `Entregar (${game.saveState.value?.quests[npc.questId]?.subObjectivesPassed ?? 0}/3)`
                            : game.saveState.value?.quests[npc.questId]?.status === 'active'
                              ? `Etapa ${Math.min(3, (game.saveState.value?.quests[npc.questId]?.objectives.filter((o) => o.completed).length ?? 0) + 1)}/3`
                              : 'Disponível'
                }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- BOTTOM ROW: Interaction Prompt + Mobile D-Pad -->
      <div class="flex items-end justify-between gap-3">
        <!-- Mobile Touch D-Pad (shown only on small screens) -->
        <div
          v-if="!game.activeDialogue.value && !game.menuOpen.value"
          class="sm:hidden pointer-events-auto grid grid-cols-3 gap-1 w-[124px]"
        >
          <div />
          <button
            type="button"
            aria-label="Mover para cima"
            @pointerdown.prevent="holdVirtualKey('w')"
            @pointerup="releaseVirtualKey('w')"
            @pointerleave="releaseVirtualKey('w')"
            class="h-10 rounded-lg bg-[#0a0b14]/90 border border-slate-700 text-white font-bold"
          >
            ▲
          </button>
          <div />
          <button
            type="button"
            aria-label="Mover para esquerda"
            @pointerdown.prevent="holdVirtualKey('a')"
            @pointerup="releaseVirtualKey('a')"
            @pointerleave="releaseVirtualKey('a')"
            class="h-10 rounded-lg bg-[#0a0b14]/90 border border-slate-700 text-white font-bold"
          >
            ◀
          </button>
          <button
            type="button"
            aria-label="Mover para baixo"
            @pointerdown.prevent="holdVirtualKey('s')"
            @pointerup="releaseVirtualKey('s')"
            @pointerleave="releaseVirtualKey('s')"
            class="h-10 rounded-lg bg-[#0a0b14]/90 border border-slate-700 text-white font-bold"
          >
            ▼
          </button>
          <button
            type="button"
            aria-label="Mover para direita"
            @pointerdown.prevent="holdVirtualKey('d')"
            @pointerup="releaseVirtualKey('d')"
            @pointerleave="releaseVirtualKey('d')"
            class="h-10 rounded-lg bg-[#0a0b14]/90 border border-slate-700 text-white font-bold"
          >
            ▶
          </button>
        </div>

        <!-- Dynamic Contextual Interaction Prompt -->
        <div
          v-if="nearbyTarget && !game.activeDialogue.value && !game.menuOpen.value"
          class="mx-auto pointer-events-auto"
        >
          <button
            type="button"
            @click="triggerCurrentInteraction"
            class="px-5 py-2.5 rounded-xl bg-[#0a0b14]/95 border border-[#00ffff] text-white font-bold text-sm flex items-center gap-2.5 shadow-[0_8px_28px_rgba(0,0,0,0.75)] hover:bg-[#131730] transition-colors cursor-pointer"
          >
            <Sparkles class="w-4 h-4 text-[#00ffff] shrink-0" />
            <span>{{ nearbyTarget.label }}</span>
            <span class="text-xs font-mono text-[#00ffff] pl-1">[E]</span>
          </button>
        </div>

        <div class="hidden sm:block w-[124px]" aria-hidden="true" />
      </div>
    </div>
  </div>
</template>
