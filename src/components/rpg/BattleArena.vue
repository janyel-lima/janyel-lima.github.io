<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import {
  Backpack,
  Flame,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-vue-next';
import type { CombatAnimTrack } from '../../game/types';
import {
  BOSS_ASSETS,
  BOSS_COMBAT_TRACKS,
  PROTAGONIST_ASSETS,
  PROTAGONIST_COMBAT_TRACKS,
  resolveCombatFrameCrop,
  type CombatSheetKey,
} from '../../game/data/assets';
import { SKILLS } from '../../game/data/classesAndSkills';
import { SHOP_ITEM_MAP } from '../../game/data/shop';
import {
  computeEffectivePlayerStats,
  type CombatActionResult,
} from '../../game/engine/gameEngineLogic';
import { getCachedImage, preloadAllGameAssets } from '../../game/engine/spriteCache';
import { soundEngine } from '../../game/engine/soundEngine';
import { useGameState } from '../../game/engine/useGameState';
import AudioControls from './AudioControls.vue';
import PortraitCrop from './PortraitCrop.vue';

const game = useGameState();

const stageContainerRef = ref<HTMLDivElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);
const activeDeckTab = ref<'actions' | 'skills' | 'items'>('actions');
const isBusy = ref(false);

const combat = computed(() => game.combatState.value);
const player = computed(() => game.player.value);
const playerStats = computed(() => {
  if (!player.value || !combat.value) return null;
  const mods = combat.value.playerEffects.reduce(
    (acc, ef) => ({
      atkPct: (acc.atkPct ?? 0) + (ef.atkPct ?? 0),
      magPct: (acc.magPct ?? 0) + (ef.magPct ?? 0),
      defPct: (acc.defPct ?? 0) + (ef.defPct ?? 0),
      spdPct: (acc.spdPct ?? 0) + (ef.spdPct ?? 0),
    }),
    {} as { atkPct?: number; magPct?: number; defPct?: number; spdPct?: number },
  );
  return computeEffectivePlayerStats(player.value, mods);
});

const playerFaceIndex = computed(() =>
  player.value ? PROTAGONIST_ASSETS[player.value.protagonistId].faceIndex : 0,
);

const unlockedActiveSkills = computed(() => {
  if (!player.value) return [];
  return player.value.skills
    .map((id) => SKILLS[id])
    .filter((s) => s && s.kind === 'active');
});

const usableConsumables = computed(() => {
  if (!player.value) return [];
  return player.value.inventory
    .map((entry) => ({
      entry,
      item: SHOP_ITEM_MAP[entry.itemId],
    }))
    .filter((x) => x.item && x.item.category !== 'gear' && x.entry.quantity > 0);
});

// Delayed trailing ghost bars for Boss & Player HP
const bossHpGhostPct = ref(100);
const playerHpGhostPct = ref(100);
watch(
  () => combat.value?.bossHp,
  (hp) => {
    if (hp === undefined || !combat.value) return;
    const pct = Math.max(0, Math.min(100, (hp / combat.value.bossStats.maxHp) * 100));
    setTimeout(() => {
      bossHpGhostPct.value = pct;
    }, 340);
  },
  { immediate: true },
);
watch(
  () => player.value?.hp,
  (hp) => {
    if (hp === undefined || !playerStats.value) return;
    const pct = Math.max(0, Math.min(100, (hp / playerStats.value.maxHp) * 100));
    setTimeout(() => {
      playerHpGhostPct.value = pct;
    }, 340);
  },
  { immediate: true },
);

// --- Canvas 2D Battle Animation State (60fps, sem reatividade Vue) ---
interface ActorAnimState {
  track: CombatAnimTrack;
  frameElapsed: number;
  lungeOffset: number;
  flashTimer: number;
}

const bossAnim: ActorAnimState = {
  track: 'idle',
  frameElapsed: 0,
  lungeOffset: 0,
  flashTimer: 0,
};
const playerAnim: ActorAnimState = {
  track: 'idle',
  frameElapsed: 0,
  lungeOffset: 0,
  flashTimer: 0,
};

interface FloatingNumber {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}
const FLOAT_POOL = 18;
const floatingNums: FloatingNumber[] = Array.from({ length: FLOAT_POOL }, () => ({
  active: false,
  x: 0,
  y: 0,
  vy: -55,
  text: '',
  color: '#ffffff',
  life: 0,
  maxLife: 1.0,
  scale: 1,
}));
let floatCursor = 0;

interface BattleParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}
const VFX_POOL = 96;
const vfxParticles: BattleParticle[] = Array.from({ length: VFX_POOL }, () => ({
  active: false,
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  size: 4,
  color: '#7c3aed',
  life: 0,
  maxLife: 0.55,
}));
let vfxCursor = 0;

let trauma = 0;
let hitstopTimer = 0;
let beamEffect: { active: boolean; fromX: number; toX: number; y: number; color: string; life: number } = {
  active: false,
  fromX: 0,
  toX: 0,
  y: 0,
  color: '#00ffff',
  life: 0,
};

let cssW = 1100;
let cssH = 420;
let rafId: number | null = null;
let lastFrameTime = 0;
let turnTimerId: ReturnType<typeof setTimeout> | null = null;

function spawnFloat(x: number, y: number, text: string, color: string, scale = 1) {
  const f = floatingNums[floatCursor];
  floatCursor = (floatCursor + 1) % FLOAT_POOL;
  f.active = true;
  f.x = x;
  f.y = y;
  f.vy = -52;
  f.text = text;
  f.color = color;
  f.life = 0;
  f.maxLife = 1.05;
  f.scale = scale;
}

function spawnBurst(x: number, y: number, color: string, count = 20) {
  for (let i = 0; i < count; i++) {
    const p = vfxParticles[vfxCursor];
    vfxCursor = (vfxCursor + 1) % VFX_POOL;
    const angle = Math.random() * Math.PI * 2;
    const spd = 65 + Math.random() * 195;
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = Math.cos(angle) * spd;
    p.vy = Math.sin(angle) * spd - 20;
    p.size = 2.5 + Math.random() * 4.5;
    p.color = color;
    p.life = 0;
    p.maxLife = 0.35 + Math.random() * 0.4;
  }
}

function playTrack(actor: ActorAnimState, track: CombatAnimTrack) {
  actor.track = track;
  actor.frameElapsed = 0;
}

function getBossAnchor() {
  return { x: cssW * 0.27, y: cssH * 0.62 };
}

function getPlayerAnchor() {
  return { x: cssW * 0.73, y: cssH * 0.62 };
}

function playActionVisuals(res: CombatActionResult) {
  const bossPos = getBossAnchor();
  const playerPos = getPlayerAnchor();
  const protagColor = player.value
    ? PROTAGONIST_ASSETS[player.value.protagonistId].accentHex
    : '#00ffff';

  if (res.actor === 'player') {
    playTrack(playerAnim, res.animTrack);
    if (res.animTrack === 'meleeAttack' || res.animTrack === 'limitBreak') {
      playerAnim.lungeOffset = -Math.min(180, cssW * 0.22);
    }
    if (res.animTrack === 'rangedAttack' || res.animTrack === 'magicCast' || res.isLimitBreak) {
      beamEffect = {
        active: true,
        fromX: playerPos.x - 40,
        toX: bossPos.x + 30,
        y: bossPos.y - 45,
        color: res.isLimitBreak ? '#f59e0b' : protagColor,
        life: 0.36,
      };
    }

    if (res.totalDamage > 0) {
      if (res.isLimitBreak) {
        soundEngine.limitBreak();
      } else if (res.animTrack === 'rangedAttack') {
        soundEngine.attackBow(res.hitCount ?? 1);
      } else if (res.animTrack === 'magicCast') {
        soundEngine.attackMagic();
      } else {
        soundEngine.attackMelee();
      }

      setTimeout(() => {
        if (res.isCrit || res.isLimitBreak) {
          soundEngine.hitCrit();
        } else {
          soundEngine.hitDamage();
        }
        playTrack(bossAnim, res.targetAnimTrack ?? 'hurt');
        bossAnim.flashTimer = 0.08;
        hitstopTimer = res.isLimitBreak ? 0.075 : res.isCrit ? 0.055 : 0.035;
        trauma = Math.min(1, trauma + (res.isLimitBreak ? 0.85 : res.isCrit ? 0.55 : 0.32));
        spawnBurst(bossPos.x, bossPos.y - 35, res.isLimitBreak ? '#f59e0b' : protagColor, res.isLimitBreak ? 34 : 22);
        spawnFloat(
          bossPos.x,
          bossPos.y - 105,
          `${res.isCrit ? 'CRIT! ' : ''}-${res.totalDamage}`,
          res.isLimitBreak ? '#fbbf24' : res.isCrit ? '#00ffff' : '#f8fafc',
          res.isLimitBreak ? 1.35 : res.isCrit ? 1.18 : 1.0,
        );
      }, 220);
    } else {
      if (res.healHp > 0 || res.healMp > 0) {
        soundEngine.heal();
      } else {
        soundEngine.buff();
      }
      if (res.healHp > 0) {
        spawnBurst(playerPos.x, playerPos.y - 35, '#34d399', 18);
        spawnFloat(playerPos.x, playerPos.y - 105, `+${res.healHp} HP`, '#34d399', 1.1);
      }
      if (res.healMp > 0) {
        spawnFloat(playerPos.x + 28, playerPos.y - 80, `+${res.healMp} MP`, '#00ffff', 0.95);
      }
      if (res.healHp === 0 && res.healMp === 0) {
        spawnBurst(playerPos.x, playerPos.y - 35, '#a855f7', 16);
        spawnFloat(playerPos.x, playerPos.y - 105, 'BUFF ATIVO', '#c4b5fd', 1.0);
      }
    }
  } else {
    // Turno do Boss
    playTrack(bossAnim, res.animTrack);
    if (res.animTrack === 'meleeAttack' || res.isLimitBreak) {
      bossAnim.lungeOffset = Math.min(180, cssW * 0.22);
    }
    if (res.animTrack === 'magicCast' || res.animTrack === 'rangedAttack' || res.isLimitBreak) {
      beamEffect = {
        active: true,
        fromX: bossPos.x + 40,
        toX: playerPos.x - 30,
        y: playerPos.y - 45,
        color: '#a855f7',
        life: 0.38,
      };
    }

    if (res.wasDodged) {
      soundEngine.bossSlash();
      setTimeout(() => {
        soundEngine.dodge();
        playTrack(playerAnim, 'dodge');
        spawnFloat(playerPos.x, playerPos.y - 105, 'ESQUIVOU!', '#00ffff', 1.1);
      }, 220);
    } else if (res.totalDamage > 0) {
      if (res.isLimitBreak) {
        soundEngine.limitBreak();
      } else if (res.animTrack === 'magicCast' || res.animTrack === 'rangedAttack') {
        soundEngine.attackMagic();
      } else {
        soundEngine.bossSlash();
      }
      setTimeout(() => {
        if (res.isLimitBreak) {
          soundEngine.hitCrit();
        } else {
          soundEngine.hitDamage();
        }
        playTrack(playerAnim, res.targetAnimTrack ?? 'hurt');
        playerAnim.flashTimer = 0.08;
        hitstopTimer = res.isLimitBreak ? 0.075 : 0.045;
        trauma = Math.min(1, trauma + (res.isLimitBreak ? 0.9 : 0.45));
        spawnBurst(playerPos.x, playerPos.y - 35, '#a855f7', res.isLimitBreak ? 32 : 20);
        spawnFloat(
          playerPos.x,
          playerPos.y - 105,
          `${res.isCrit ? 'CRIT! ' : ''}-${res.totalDamage}`,
          res.isLimitBreak ? '#f43f5e' : '#fb7185',
          res.isLimitBreak ? 1.3 : res.isCrit ? 1.15 : 1.05,
        );
        if (res.mpDrained && res.mpDrained > 0) {
          spawnFloat(playerPos.x + 26, playerPos.y - 78, `-${res.mpDrained} MP`, '#38bdf8', 0.92);
        }
      }, 240);
    } else if (res.healHp > 0) {
      soundEngine.heal();
      spawnBurst(bossPos.x, bossPos.y - 35, '#a855f7', 22);
      spawnFloat(bossPos.x, bossPos.y - 105, `+${res.healHp} HP · OVERCLOCK`, '#c084fc', 1.02);
    } else {
      soundEngine.debuff();
      spawnBurst(bossPos.x, bossPos.y - 35, '#a855f7', 18);
      spawnFloat(bossPos.x, bossPos.y - 105, 'DOCKER SHIELD', '#d8b4fe', 1.0);
    }
  }
}

function executePlayerTurnFlow(action: () => CombatActionResult | null) {
  if (isBusy.value || !combat.value || combat.value.phase !== 'player-turn') return;
  isBusy.value = true;
  activeDeckTab.value = 'actions';

  const playerRes = action();
  if (!playerRes) {
    isBusy.value = false;
    return;
  }

  playActionVisuals(playerRes);

  turnTimerId = setTimeout(() => {
    if (!combat.value) {
      isBusy.value = false;
      return;
    }

    if (combat.value.phase === 'victory') {
      soundEngine.artifactGet();
      turnTimerId = setTimeout(() => {
        isBusy.value = false;
        game.finishCombatAndShowEnding(true);
      }, 780);
      return;
    }

    // Turno automático do Boss
    const bossRes = game.runBossCombatTurn();
    if (bossRes) {
      playActionVisuals(bossRes);
    }

    turnTimerId = setTimeout(() => {
      if (!combat.value) {
        isBusy.value = false;
        return;
      }
      if (combat.value.phase === 'defeat') {
        soundEngine.debuff();
        turnTimerId = setTimeout(() => {
          isBusy.value = false;
          game.finishCombatAndShowEnding(false);
        }, 780);
        return;
      }
      isBusy.value = false;
    }, 820);
  }, 780);
}

function handleAttack() {
  executePlayerTurnFlow(() => game.playerCombatAttack());
}
function handleDefend() {
  executePlayerTurnFlow(() => game.playerCombatDefend());
}
function handleLimitBreak() {
  executePlayerTurnFlow(() => game.playerCombatLimitBreak());
}
function handleUseSkill(skillId: string) {
  executePlayerTurnFlow(() => game.playerCombatSkill(skillId));
}
function handleUseItem(itemId: string) {
  executePlayerTurnFlow(() => game.playerCombatUseItem(itemId));
}

function updateCanvasSize() {
  const el = stageContainerRef.value;
  const canvas = canvasRef.value;
  if (!el || !canvas) return;
  const rect = el.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cssW = Math.max(320, rect.width);
  cssH = Math.max(240, rect.height);
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
}

function advanceActorAnim(
  actor: ActorAnimState,
  tracks: typeof PROTAGONIST_COMBAT_TRACKS,
  _isLowHp: boolean,
  isDefeated: boolean,
  dt: number,
) {
  const cfg = tracks[actor.track];
  const frameCount = cfg.endCol - cfg.startCol + 1;
  actor.frameElapsed += dt;
  const duration = frameCount / cfg.fps;

  if (!cfg.loop && actor.frameElapsed >= duration) {
    if (actor.track === 'defeated') {
      actor.frameElapsed = duration - 0.001;
    } else {
      actor.track = isDefeated ? 'defeated' : 'idle';
      actor.frameElapsed = 0;
    }
  } else if (cfg.loop && isDefeated && actor.track !== 'defeated') {
    actor.track = 'defeated';
    actor.frameElapsed = 0;
  }

  // Retorno suave do lunge
  actor.lungeOffset *= Math.exp(-7.5 * dt);
  if (actor.flashTimer > 0) {
    actor.flashTimer = Math.max(0, actor.flashTimer - dt);
  }
}

function drawCombatSprite(
  ctx: CanvasRenderingContext2D,
  sheetKey: CombatSheetKey,
  sheetSrc: string,
  tracks: typeof PROTAGONIST_COMBAT_TRACKS,
  actor: ActorAnimState,
  x: number,
  y: number,
  mirrorX: boolean,
  auraColor: string,
) {
  const img = getCachedImage(sheetSrc);
  const cfg = tracks[actor.track];
  const frameCount = cfg.endCol - cfg.startCol + 1;
  const rawIdx = Math.floor(actor.frameElapsed * cfg.fps);
  const localIdx = cfg.loop
    ? ((rawIdx % frameCount) + frameCount) % frameCount
    : Math.min(frameCount - 1, rawIdx);
  const col = cfg.startCol + localIdx;
  const row = cfg.row;

  const drawX = x + actor.lungeOffset;
  const baseSpriteH = Math.min(200, Math.max(132, cssH * 0.48));

  ctx.save();
  // Pedestal arcano no chão
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.beginPath();
  ctx.ellipse(drawX, y + 18, baseSpriteH * 0.34, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = auraColor;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(drawX, y + 18, baseSpriteH * 0.38, 16, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  if (img) {
    const crop = resolveCombatFrameCrop(sheetKey, row, col);
    const scale = baseSpriteH / crop.refRowH;
    const drawW = crop.sw * scale;
    const drawH = crop.sh * scale;
    const footY = y + 14;

    ctx.translate(drawX, footY);
    if (mirrorX) ctx.scale(-1, 1);
    if (actor.flashTimer > 0) {
      ctx.filter = 'brightness(2.4) contrast(1.2)';
    }
    ctx.drawImage(
      img,
      crop.sx,
      crop.sy,
      crop.sw,
      crop.sh,
      -drawW / 2,
      -drawH,
      drawW,
      drawH,
    );
  }
  ctx.restore();
}

function renderBattle(now: number) {
  const rawDt = lastFrameTime ? (now - lastFrameTime) / 1000 : 0.016;
  lastFrameTime = now;
  const dt = Math.min(rawDt, 0.05);

  const simDt = hitstopTimer > 0 ? 0 : dt;
  if (hitstopTimer > 0) {
    hitstopTimer = Math.max(0, hitstopTimer - dt);
  }
  trauma = Math.max(0, trauma - dt * 1.9);

  if (combat.value && player.value && playerStats.value) {
    advanceActorAnim(
      bossAnim,
      BOSS_COMBAT_TRACKS,
      combat.value.bossHp > 0 && combat.value.bossHp <= combat.value.bossStats.maxHp * 0.28,
      combat.value.bossHp <= 0,
      simDt,
    );
    advanceActorAnim(
      playerAnim,
      PROTAGONIST_COMBAT_TRACKS,
      player.value.hp > 0 && player.value.hp <= playerStats.value.maxHp * 0.28,
      player.value.hp <= 0,
      simDt,
    );
  }

  for (let i = 0; i < VFX_POOL; i++) {
    const p = vfxParticles[i];
    if (!p.active) continue;
    p.life += dt;
    if (p.life >= p.maxLife) {
      p.active = false;
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 180 * dt;
  }

  for (let i = 0; i < FLOAT_POOL; i++) {
    const f = floatingNums[i];
    if (!f.active) continue;
    f.life += dt;
    if (f.life >= f.maxLife) {
      f.active = false;
      continue;
    }
    f.y += f.vy * dt;
    f.vy *= Math.exp(-2.8 * dt);
  }

  if (beamEffect.active) {
    beamEffect.life -= dt;
    if (beamEffect.life <= 0) beamEffect.active = false;
  }

  const canvas = canvasRef.value;
  if (!canvas || !combat.value || !player.value) {
    rafId = requestAnimationFrame(renderBattle);
    return;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Camera shake
  const shakeMag = trauma * trauma * 14;
  const shakeX = (Math.random() * 2 - 1) * shakeMag;
  const shakeY = (Math.random() * 2 - 1) * shakeMag;

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // Fundo Arena Corporativo-Arcana da Sala do Final Boss
  const grad = ctx.createLinearGradient(0, 0, 0, cssH);
  grad.addColorStop(0, '#090a16');
  grad.addColorStop(0.58, '#120d26');
  grad.addColorStop(1, '#080912');
  ctx.fillStyle = grad;
  ctx.fillRect(-20, -20, cssW + 40, cssH + 40);

  // Janelas panorâmicas sutis e piso em perspectiva
  const horizonY = cssH * 0.44;
  ctx.strokeStyle = 'rgba(124, 58, 237, 0.18)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    const y = horizonY + ((cssH - horizonY) * (i * i)) / 25;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(cssW, y);
    ctx.stroke();
  }
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(cssW / 2 + i * 52, horizonY);
    ctx.lineTo(cssW / 2 + i * 190, cssH);
    ctx.stroke();
  }

  // Halo central da mesa de entrevista arcana
  const radial = ctx.createRadialGradient(cssW * 0.5, horizonY, 10, cssW * 0.5, horizonY, cssW * 0.42);
  radial.addColorStop(0, 'rgba(124, 58, 237, 0.22)');
  radial.addColorStop(0.6, 'rgba(0, 255, 255, 0.04)');
  radial.addColorStop(1, 'transparent');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, cssW, cssH);

  // Desenha Boss (Esquerda, espelhado horizontalmente para encarar a direita!)
  const bossPos = getBossAnchor();
  drawCombatSprite(
    ctx,
    'boss',
    BOSS_ASSETS.combatSheet.src,
    BOSS_COMBAT_TRACKS,
    bossAnim,
    bossPos.x,
    bossPos.y,
    true,
    '#7c3aed',
  );

  // Desenha Protagonista (Direita, encarando a esquerda naturalmente!)
  const playerPos = getPlayerAnchor();
  const protagAsset = PROTAGONIST_ASSETS[player.value.protagonistId];
  drawCombatSprite(
    ctx,
    player.value.protagonistId,
    protagAsset.combatSheet.src,
    PROTAGONIST_COMBAT_TRACKS,
    playerAnim,
    playerPos.x,
    playerPos.y,
    false,
    protagAsset.accentHex,
  );

  // Feixe / projétil de ataque à distância ou magia
  if (beamEffect.active) {
    ctx.save();
    ctx.strokeStyle = beamEffect.color;
    ctx.lineWidth = 6 * (beamEffect.life / 0.38);
    ctx.shadowColor = beamEffect.color;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(beamEffect.fromX, beamEffect.y);
    ctx.lineTo(beamEffect.toX, beamEffect.y);
    ctx.stroke();
    ctx.restore();
  }

  // Partículas de impacto
  for (let i = 0; i < VFX_POOL; i++) {
    const p = vfxParticles[i];
    if (!p.active) continue;
    const alpha = 1 - p.life / p.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Números flutuantes de dano / cura
  for (let i = 0; i < FLOAT_POOL; i++) {
    const f = floatingNums[i];
    if (!f.active) continue;
    const alpha = Math.min(1, (1 - f.life / f.maxLife) * 1.6);
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.font = `800 ${Math.round(22 * f.scale)}px Orbitron, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#070811';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
  }

  ctx.restore();
  rafId = requestAnimationFrame(renderBattle);
}

let resizeObserver: ResizeObserver | null = null;

onMounted(async () => {
  await preloadAllGameAssets();
  updateCanvasSize();
  if (stageContainerRef.value) {
    resizeObserver = new ResizeObserver(updateCanvasSize);
    resizeObserver.observe(stageContainerRef.value);
  }
  lastFrameTime = performance.now();
  rafId = requestAnimationFrame(renderBattle);
});

onUnmounted(() => {
  if (rafId !== null) cancelAnimationFrame(rafId);
  if (turnTimerId) clearTimeout(turnTimerId);
  resizeObserver?.disconnect();
});
</script>

<template>
  <section
    v-if="combat && player && playerStats"
    class="h-screen w-full bg-[#0a0b14] text-[#f3f4f8] flex flex-col overflow-hidden"
    data-testid="rpg-battle-arena"
  >
    <!-- TOP BOSS HUD STRIP -->
    <header class="shrink-0 bg-[#0f1122] border-b border-slate-800 px-4 sm:px-6 py-3">
      <div class="max-w-[1280px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <!-- Boss Identity + Portrait reacting to BossExpression [0..11] -->
        <div class="flex items-center gap-3.5 min-w-0 flex-1">
          <PortraitCrop
            sheet="boss"
            :index="combat.bossExpression"
            :size="64"
            alt="Janyel Lima"
            class="rounded-lg border-2 border-[#7c3aed] shrink-0"
          />
          <div class="min-w-0 flex-1 space-y-1.5">
            <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <h2 class="font-elden text-base sm:text-lg font-bold text-white">
                {{ BOSS_ASSETS.name }}
              </h2>
              <span class="text-xs text-violet-300 font-semibold">
                {{ BOSS_ASSETS.title }}
              </span>
              <span class="text-xs text-slate-400">
                · Turno {{ combat.turnNumber }} · {{ combat.difficultyLabel }}
              </span>
            </div>

            <!-- Boss HP, MP & Limit Gauge Bars -->
            <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
              <div class="sm:col-span-6 space-y-1">
                <div class="flex justify-between text-xs tabular-nums">
                  <span class="font-semibold text-rose-300">HP DO CANDIDATO</span>
                  <span class="font-bold text-white" data-testid="boss-hp-readout">
                    {{ combat.bossHp }} / {{ combat.bossStats.maxHp }}
                  </span>
                </div>
                <div class="relative h-2.5 w-full bg-slate-900 rounded-xs overflow-hidden border border-slate-800">
                  <div
                    class="absolute inset-y-0 left-0 bg-amber-400/70 transition-all duration-500"
                    :style="{ width: `${bossHpGhostPct}%` }"
                  />
                  <div
                    class="absolute inset-y-0 left-0 bg-violet-500 transition-all duration-200"
                    :style="{ width: `${(combat.bossHp / combat.bossStats.maxHp) * 100}%` }"
                  />
                </div>
              </div>

              <div class="sm:col-span-3 space-y-1">
                <div class="flex justify-between text-[11px] tabular-nums">
                  <span class="text-[#00ffff] font-semibold">MP BOSS</span>
                  <span class="text-slate-200" data-testid="boss-mp-readout">
                    {{ combat.bossMp }} / {{ combat.bossStats.maxMp }}
                  </span>
                </div>
                <div class="h-2 w-full bg-slate-900 rounded-xs overflow-hidden border border-slate-800">
                  <div
                    class="h-full bg-[#00ffff] transition-all duration-200"
                    :style="{ width: `${(combat.bossMp / Math.max(1, combat.bossStats.maxMp)) * 100}%` }"
                  />
                </div>
              </div>

              <div class="sm:col-span-3 space-y-1">
                <div class="flex justify-between text-[11px] tabular-nums">
                  <span class="text-fuchsia-300 font-semibold">LIMIT BOSS</span>
                  <span class="text-slate-200">{{ combat.bossLimitGauge }}%</span>
                </div>
                <div class="h-2 w-full bg-slate-900 rounded-xs overflow-hidden border border-slate-800">
                  <div
                    class="h-full bg-fuchsia-500 transition-all duration-200"
                    :style="{ width: `${combat.bossLimitGauge}%` }"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Boss Quote Bark + AudioControls -->
        <div class="flex items-start gap-2.5 w-full md:w-auto">
          <div class="md:max-w-[330px] flex-1 px-3.5 py-2 rounded-lg bg-[#15172e] border border-[#7c3aed]/40">
            <p class="text-xs text-slate-200 italic leading-snug line-clamp-2">
              "{{ combat.bossQuote }}"
            </p>
            <div class="mt-1 flex flex-wrap gap-x-2 gap-y-0.5 text-[11px]">
              <span
                v-if="combat.bossFailedCharges > 0"
                class="text-rose-400 font-semibold"
              >
                +{{ combat.bossFailedCharges }} Pressão Inicial (Quest Falhou)
              </span>
              <span
                v-for="ef in combat.bossEffects"
                :key="ef.id"
                class="text-[#00ffff]"
              >
                {{ ef.label }} ({{ ef.turnsRemaining }}t)
              </span>
            </div>
          </div>
          <AudioControls compact class="shrink-0" />
        </div>
      </div>
    </header>

    <!-- CENTER STAGE: 9x6 SPRITE CANVAS ARENA -->
    <div
      ref="stageContainerRef"
      class="flex-1 min-h-[220px] relative w-full overflow-hidden"
    >
      <canvas
        ref="canvasRef"
        class="block w-full h-full"
        data-testid="battle-arena-canvas"
      />
    </div>

    <!-- BOTTOM TACTICAL COMMAND DECK -->
    <footer class="shrink-0 bg-[#0f1122] border-t border-slate-800 px-4 sm:px-6 py-3.5">
      <div class="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <!-- LEFT: Player Status & Pressão da Entrevista (Limit Gauge) -->
        <div class="lg:col-span-4 p-3.5 rounded-xl bg-[#13162b] border border-slate-800 flex flex-col justify-between gap-2.5">
          <div class="flex items-center gap-3">
            <PortraitCrop
              sheet="protagonists"
              :index="playerFaceIndex"
              :size="56"
              :alt="player.name"
              class="rounded-lg border border-[#00ffff]/60"
            />
            <div class="min-w-0 flex-1">
              <div class="font-bold text-sm text-white truncate">{{ player.name }}</div>
              <div class="text-xs text-violet-300 font-medium truncate">
                {{ game.currentClass.value?.name }}
              </div>
              <div
                v-if="combat.playerEffects.length > 0"
                class="text-[11px] text-amber-300 truncate mt-0.5"
              >
                {{ combat.playerEffects.map((e) => `${e.label} (${e.turnsRemaining}t)`).join(' · ') }}
              </div>
            </div>
          </div>

          <div class="space-y-2">
            <!-- Player HP -->
            <div>
              <div class="flex justify-between text-xs tabular-nums mb-0.5">
                <span class="text-emerald-300 font-semibold">HP</span>
                <span class="font-bold text-white">{{ player.hp }} / {{ playerStats.maxHp }}</span>
              </div>
              <div class="relative h-2 bg-slate-900 rounded-xs overflow-hidden">
                <div
                  class="absolute inset-y-0 left-0 bg-amber-300/65 transition-all duration-500"
                  :style="{ width: `${playerHpGhostPct}%` }"
                />
                <div
                  class="absolute inset-y-0 left-0 bg-emerald-400 transition-all duration-200"
                  :style="{ width: `${(player.hp / playerStats.maxHp) * 100}%` }"
                />
              </div>
            </div>

            <!-- Player MP -->
            <div>
              <div class="flex justify-between text-xs tabular-nums mb-0.5">
                <span class="text-[#00ffff] font-semibold">MP</span>
                <span class="font-bold text-white">{{ player.mp }} / {{ playerStats.maxMp }}</span>
              </div>
              <div class="h-2 bg-slate-900 rounded-xs overflow-hidden">
                <div
                  class="h-full bg-[#00ffff] transition-all duration-200"
                  :style="{ width: `${(player.mp / playerStats.maxMp) * 100}%` }"
                />
              </div>
            </div>

            <!-- Pressão da Entrevista (Limit Gauge) -->
            <div>
              <div class="flex justify-between text-xs tabular-nums mb-0.5">
                <span class="text-amber-300 font-semibold">Pressão da Entrevista</span>
                <span class="font-bold text-amber-200">{{ player.limitGauge }}%</span>
              </div>
              <div class="h-2 bg-slate-900 rounded-xs overflow-hidden">
                <div
                  class="h-full transition-all duration-200"
                  :class="player.limitGauge >= 100 ? 'bg-amber-400' : 'bg-[#7c3aed]'"
                  :style="{ width: `${player.limitGauge}%` }"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- CENTER: Command Controls & Sub-menus -->
        <div class="lg:col-span-5 p-3.5 rounded-xl bg-[#13162b] border border-slate-800 flex flex-col justify-between gap-3">
          <!-- Mode tabs -->
          <div class="flex items-center gap-1.5 border-b border-slate-800 pb-2">
            <button
              type="button"
              @click="activeDeckTab = 'actions'"
              class="px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              :class="
                activeDeckTab === 'actions'
                  ? 'bg-[#7c3aed] text-white'
                  : 'text-slate-300 hover:bg-white/5'
              "
            >
              Comandos
            </button>
            <button
              type="button"
              @click="activeDeckTab = 'skills'"
              class="px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              :class="
                activeDeckTab === 'skills'
                  ? 'bg-[#7c3aed] text-white'
                  : 'text-slate-300 hover:bg-white/5'
              "
            >
              Skills ({{ unlockedActiveSkills.length }})
            </button>
            <button
              type="button"
              @click="activeDeckTab = 'items'"
              class="px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              :class="
                activeDeckTab === 'items'
                  ? 'bg-[#7c3aed] text-white'
                  : 'text-slate-300 hover:bg-white/5'
              "
            >
              Itens ({{ usableConsumables.length }})
            </button>

            <span class="ml-auto text-[11px] font-semibold" :class="isBusy ? 'text-amber-300' : 'text-[#00ffff]'">
              {{ isBusy ? 'Executando turno...' : 'Seu turno' }}
            </span>
          </div>

          <!-- PRIMARY COMMANDS -->
          <div v-if="activeDeckTab === 'actions'" class="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              :disabled="isBusy"
              @click="handleAttack"
              class="px-4 py-3 rounded-lg bg-[#1c2040] hover:bg-[#252a54] disabled:opacity-45 border border-slate-700 hover:border-[#00ffff] text-left transition-colors cursor-pointer flex items-center gap-2.5"
            >
              <Swords class="w-4 h-4 text-[#00ffff] shrink-0" />
              <div class="min-w-0">
                <div class="text-sm font-bold text-white">Atacar</div>
                <div class="text-[11px] text-slate-400 truncate">Golpe base · +Pressão</div>
              </div>
            </button>

            <button
              type="button"
              :disabled="isBusy"
              @click="handleDefend"
              class="px-4 py-3 rounded-lg bg-[#1c2040] hover:bg-[#252a54] disabled:opacity-45 border border-slate-700 hover:border-[#00ffff] text-left transition-colors cursor-pointer flex items-center gap-2.5"
            >
              <Shield class="w-4 h-4 text-emerald-400 shrink-0" />
              <div class="min-w-0">
                <div class="text-sm font-bold text-white">Defender</div>
                <div class="text-[11px] text-slate-400 truncate">-50% Dano · +14 MP</div>
              </div>
            </button>

            <button
              type="button"
              :disabled="isBusy"
              @click="activeDeckTab = 'skills'"
              class="px-4 py-3 rounded-lg bg-[#1c2040] hover:bg-[#252a54] disabled:opacity-45 border border-slate-700 hover:border-violet-400 text-left transition-colors cursor-pointer flex items-center gap-2.5"
            >
              <Sparkles class="w-4 h-4 text-violet-400 shrink-0" />
              <div class="min-w-0">
                <div class="text-sm font-bold text-white">Skills</div>
                <div class="text-[11px] text-slate-400 truncate">{{ unlockedActiveSkills.length }} desbloqueadas</div>
              </div>
            </button>

            <button
              type="button"
              :disabled="isBusy"
              @click="activeDeckTab = 'items'"
              class="px-4 py-3 rounded-lg bg-[#1c2040] hover:bg-[#252a54] disabled:opacity-45 border border-slate-700 hover:border-amber-300 text-left transition-colors cursor-pointer flex items-center gap-2.5"
            >
              <Backpack class="w-4 h-4 text-amber-300 shrink-0" />
              <div class="min-w-0">
                <div class="text-sm font-bold text-white">Itens</div>
                <div class="text-[11px] text-slate-400 truncate">Poções & Elixires</div>
              </div>
            </button>

            <!-- LIMIT BREAK CTA -->
            <button
              v-if="player.limitGauge >= 100"
              type="button"
              :disabled="isBusy"
              @click="handleLimitBreak"
              class="col-span-2 px-4 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-45 text-slate-950 font-extrabold text-sm tracking-wide flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-[0_0_24px_rgba(245,158,11,0.45)]"
            >
              <Flame class="w-4 h-4 shrink-0" />
              <span>LIMIT BREAK: Contraproposta Irrecusável (Ignora Escudo)</span>
            </button>
          </div>

          <!-- SKILLS LIST -->
          <div v-else-if="activeDeckTab === 'skills'" class="space-y-2 max-h-[144px] overflow-y-auto pr-1">
            <p v-if="unlockedActiveSkills.length === 0" class="text-xs text-slate-400 py-4 text-center">
              Nenhuma skill de quest desbloqueada nesta run. Complete quests no escritório para aprender habilidades únicas!
            </p>
            <button
              v-for="skill in unlockedActiveSkills"
              :key="skill.id"
              type="button"
              :disabled="isBusy || player.mp < skill.mpCost || (combat.skillCooldowns[skill.id] ?? 0) > 0"
              @click="handleUseSkill(skill.id)"
              class="w-full px-3 py-2.5 rounded-lg bg-[#1a1e3b] hover:bg-[#23284f] disabled:opacity-40 border border-slate-700 hover:border-[#00ffff] text-left transition-colors cursor-pointer"
            >
              <div class="flex items-center justify-between gap-2 text-xs font-bold">
                <span class="text-white flex items-center gap-1.5">
                  <Zap class="w-3.5 h-3.5 text-[#00ffff]" />
                  {{ skill.name }}
                </span>
                <span class="tabular-nums text-[#00ffff]">
                  <template v-if="(combat.skillCooldowns[skill.id] ?? 0) > 0">
                    Recarga: {{ combat.skillCooldowns[skill.id] }}t
                  </template>
                  <template v-else>{{ skill.mpCost }} MP</template>
                </span>
              </div>
              <p class="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                {{ skill.description }}
              </p>
            </button>
          </div>

          <!-- ITEMS LIST -->
          <div v-else class="space-y-2 max-h-[144px] overflow-y-auto pr-1">
            <p v-if="usableConsumables.length === 0" class="text-xs text-slate-400 py-4 text-center">
              Sem consumíveis no inventário. Visite a loja antes da entrevista!
            </p>
            <button
              v-for="{ entry, item } in usableConsumables"
              :key="entry.itemId"
              type="button"
              :disabled="isBusy"
              @click="handleUseItem(entry.itemId)"
              class="w-full px-3 py-2.5 rounded-lg bg-[#1a1e3b] hover:bg-[#23284f] disabled:opacity-40 border border-slate-700 hover:border-amber-300 text-left transition-colors cursor-pointer"
            >
              <div class="flex items-center justify-between gap-2 text-xs font-bold">
                <span class="text-white">{{ item.name }}</span>
                <span class="tabular-nums text-amber-300">x{{ entry.quantity }}</span>
              </div>
              <p class="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                {{ item.description }}
              </p>
            </button>
          </div>
        </div>

        <!-- RIGHT: Live Combat Log -->
        <div class="lg:col-span-3 p-3.5 rounded-xl bg-[#13162b] border border-slate-800 flex flex-col">
          <div class="text-xs font-bold text-slate-300 border-b border-slate-800 pb-1.5 mb-2">
            Registro da Entrevista
          </div>
          <div class="flex-1 max-h-[126px] overflow-y-auto space-y-1.5 pr-1 text-xs">
            <p
              v-for="line in combat.log.slice(-6).reverse()"
              :key="line.id"
              class="leading-snug"
              :class="
                line.actor === 'player'
                  ? 'text-[#00ffff]'
                  : line.actor === 'boss'
                    ? 'text-violet-300'
                    : 'text-slate-400'
              "
            >
              {{ line.text }}
            </p>
          </div>
        </div>
      </div>
    </footer>
  </section>
</template>
