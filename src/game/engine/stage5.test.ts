import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BOSS_COMBAT_TRACKS,
  COMBAT_SHEET_BOUNDS,
  PROTAGONIST_COMBAT_TRACKS,
  resolveCombatFrameCrop,
  type CombatSheetKey,
} from '../data/assets';
import { EXPLORATION_LOOT_POOL, rollRandomExplorationLoot } from '../data/artifacts';
import {
  BOSS_BASE_STATS,
  getScaledBossStats,
  selectAdaptiveBossMove,
} from '../data/boss';
import { NPC_QUEST_OUTCOME_SCRIPTS } from '../data/dialogues';
import { MAP_DOORS } from '../data/mapConfig';
import { NPC_LIST } from '../data/npcs';
import {
  computeApproachModifier,
  computeEffectivePlayerStats,
  createInitialCombatState,
  createInitialRunState,
  deserializeSaveState,
  discoverExplorationSpot,
  equipItemFromStash,
  evaluateSavingThrow,
  executeBossTurn,
  executePlayerDefend,
  getVisibleInteractables,
  isPositionBlocked,
  movePlayerWithCollisions,
  resolveMysteryInvestigation,
  serializeSaveState,
  unequipItem,
} from './gameEngineLogic';
import { MYSTERY_SPOT_MAP } from '../data/explorationEvents';

test('Map Collisions: corridors between all 4 open-space desk islands are smoothly walkable', () => {
  const allDoorsUnlocked = MAP_DOORS.map((d) => d.id);

  // Corredor horizontal central entre as ilhas de cima e de baixo (y = 0.398)
  let pos = { x: 0.25, y: 0.398 };
  assert.equal(isPositionBlocked(pos.x, pos.y, allDoorsUnlocked).blocked, false);
  for (let step = 0; step < 30; step++) {
    const res = movePlayerWithCollisions(pos, 0.016, 0, allDoorsUnlocked);
    assert.equal(res.moved, true, `Horizontal aisle blocked at x=${pos.x.toFixed(3)}`);
    pos = { x: res.x, y: res.y };
  }
  assert.ok(pos.x > 0.72, `Expected player to cross open-space horizontal aisle, got x=${pos.x}`);

  // Corredor vertical esquerdo da floreira central (x = 0.448)
  let vLeft = { x: 0.448, y: 0.33 };
  assert.equal(isPositionBlocked(vLeft.x, vLeft.y, allDoorsUnlocked).blocked, false);
  for (let step = 0; step < 12; step++) {
    const res = movePlayerWithCollisions(vLeft, 0, 0.012, allDoorsUnlocked);
    assert.equal(res.moved, true, `Vertical left aisle blocked at y=${vLeft.y.toFixed(3)}`);
    vLeft = { x: res.x, y: res.y };
  }
  assert.ok(vLeft.y > 0.46, `Expected vertical left passage through desks, got y=${vLeft.y}`);

  // Corredor vertical direito da floreira central (x = 0.499)
  let vRight = { x: 0.499, y: 0.33 };
  assert.equal(isPositionBlocked(vRight.x, vRight.y, allDoorsUnlocked).blocked, false);
  for (let step = 0; step < 12; step++) {
    const res = movePlayerWithCollisions(vRight, 0, 0.012, allDoorsUnlocked);
    assert.equal(res.moved, true, `Vertical right aisle blocked at y=${vRight.y.toFixed(3)}`);
    vRight = { x: res.x, y: res.y };
  }
  assert.ok(vRight.y > 0.46, `Expected vertical right passage through desks, got y=${vRight.y}`);
});

test('Map Collisions: walls and desk islands strictly block movement', () => {
  const allDoorsUnlocked = MAP_DOORS.map((d) => d.id);

  // Parede de madeira da recepção (ORION CORP)
  assert.equal(isPositionBlocked(0.5, 0.565, allDoorsUnlocked).blocked, true);
  // Parede norte do lounge (TV/estantes)
  assert.equal(isPositionBlocked(0.14, 0.295, allDoorsUnlocked).blocked, true);
  // Parede externa superior
  assert.equal(isPositionBlocked(0.5, 0.015, allDoorsUnlocked).blocked, true);
  // Ilha de mesas superior esquerda
  assert.equal(isPositionBlocked(0.35, 0.355, allDoorsUnlocked).blocked, true);
  // Ilha de mesas inferior direita
  assert.equal(isPositionBlocked(0.62, 0.445, allDoorsUnlocked).blocked, true);
});

test('Combat Sprites: all 5 combat sheets have non-overlapping pixel crop rows (zero row bleed)', () => {
  const keys: CombatSheetKey[] = ['boss', 'protag-f-a', 'protag-f-b', 'protag-m-a', 'protag-m-b'];
  for (const key of keys) {
    const bounds = COMBAT_SHEET_BOUNDS[key];
    assert.equal(bounds.rowBounds.length, 6, `${key} should have 6 rows`);
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 9; c++) {
        const crop = resolveCombatFrameCrop(key, r, c);
        assert.ok(crop.sw > 60 && crop.sh > 80, `${key} r${r}c${c} invalid size`);
        assert.ok(crop.sx >= 0 && crop.sx + crop.sw <= 1536, `${key} r${r}c${c} x out of bounds`);
        assert.ok(crop.sy >= 0 && crop.sy + crop.sh <= 1024, `${key} r${r}c${c} y out of bounds`);
      }
      if (r < 5) {
        const cur = resolveCombatFrameCrop(key, r, 0);
        const next = resolveCombatFrameCrop(key, r + 1, 0);
        assert.ok(
          cur.sy + cur.sh <= next.sy,
          `${key} row ${r} (${cur.sy}..${cur.sy + cur.sh}) bleeds into row ${r + 1} (${next.sy})`,
        );
      }
    }
  }
});

test('Equipment: protagonist can equip, swap, and unequip items across slots with Save/Load persistence', () => {
  const save = createInitialRunState('Astarte', 'protag-m-a', 42);
  const baseAtk = computeEffectivePlayerStats(save.player).atk;

  const sword = EXPLORATION_LOOT_POOL.find((i) => i.slot === 'mainHand' && i.affinity === 'melee')!;
  const staff = EXPLORATION_LOOT_POOL.find((i) => i.slot === 'mainHand' && i.affinity === 'magic')!;
  const offHandDagger = EXPLORATION_LOOT_POOL.find(
    (i) => i.slot === 'offHand' && i.weaponStyle === 'one-handed',
  )!;

  save.player.gearStash.push(sword, staff, offHandDagger);

  // Equipar arma 1 da mochila
  const eq1 = equipItemFromStash(save.player, sword.id);
  assert.equal(eq1.ok, true);
  assert.equal(save.player.equipment.mainHand?.id, sword.id);
  assert.equal(
    computeEffectivePlayerStats(save.player).atk,
    baseAtk + (sword.statBonuses.atk ?? 0),
  );

  // Trocar para arma 2 devolve arma 1 para a mochila
  const eq2 = equipItemFromStash(save.player, staff.id);
  assert.equal(eq2.ok, true);
  assert.equal(save.player.equipment.mainHand?.id, staff.id);
  assert.ok(save.player.gearStash.some((g) => g.id === sword.id));

  // Desequipar arma 2 esvazia o slot e guarda na mochila
  const unEq = unequipItem(save.player, 'mainHand');
  assert.equal(unEq.ok, true);
  assert.equal(save.player.equipment.mainHand, null);
  assert.ok(save.player.gearStash.some((g) => g.id === staff.id));
  assert.equal(computeEffectivePlayerStats(save.player).atk, baseAtk);

  // Mão 2 arma one-handed exige Empunhadura Dupla
  const blockedOff = equipItemFromStash(save.player, offHandDagger.id);
  assert.equal(blockedOff.ok, false);
  save.player.skills.push('passive-dual-wield');
  const allowedOff = equipItemFromStash(save.player, offHandDagger.id);
  assert.equal(allowedOff.ok, true);
  assert.equal(save.player.equipment.offHand?.id, offHandDagger.id);

  // Persistência em Save/Load
  const restored = deserializeSaveState(serializeSaveState(save));
  assert.ok(restored);
  assert.equal(restored.player.gearStash.length, save.player.gearStash.length);
  assert.equal(restored.player.equipment.offHand?.id, offHandDagger.id);
});

test('Exploration Interactables: mysterious ??? spots grant rewards once and hide after investigation', () => {
  const save = createInitialRunState('Astarte', 'protag-f-a', 99);
  const assignedSpotIds = Object.keys(save.runExplorationEvents ?? {});
  assert.equal(assignedSpotIds.length, 10);

  const visibleBefore = getVisibleInteractables(
    save.activeNpcIds,
    save.quests,
    save.discoveredSpotIds,
    save.runExplorationEvents,
  );
  const firstSpotId = assignedSpotIds[0];
  assert.ok(visibleBefore.some((i) => i.id === firstSpotId && i.kind === 'mystery-event'));

  const spotTemplate = MYSTERY_SPOT_MAP[firstSpotId];
  assert.ok(spotTemplate && spotTemplate.options.length === 3);

  const res = resolveMysteryInvestigation(save, firstSpotId, spotTemplate.options[0], 20);
  assert.ok(res && res.passed);
  assert.ok(save.discoveredSpotIds.includes(firstSpotId));
  // Não pode investigar duas vezes
  assert.equal(resolveMysteryInvestigation(save, firstSpotId, spotTemplate.options[0], 20), null);

  const visibleAfter = getVisibleInteractables(
    save.activeNpcIds,
    save.quests,
    save.discoveredSpotIds,
    save.runExplorationEvents,
  );
  assert.equal(
    visibleAfter.some((i) => i.id === firstSpotId),
    false,
  );

  // rollRandomExplorationLoot evita duplicatas quando há outros itens disponíveis
  const rolled = rollRandomExplorationLoot([EXPLORATION_LOOT_POOL[0].id], () => 0);
  assert.notEqual(rolled.id, EXPLORATION_LOOT_POOL[0].id);
});

test('D20 Saving Throws: all 8 NPCs have 3 tactical approaches and luck + modifier resolves Full/Partial/Fail', () => {
  for (const npc of NPC_LIST) {
    const script = NPC_QUEST_OUTCOME_SCRIPTS[npc.id];
    assert.equal(script.approaches.length, 3, `${npc.id} should have 3 tactical approaches`);
    for (const opt of script.approaches) {
      assert.ok(['atk', 'mag', 'spd'].includes(opt.statKey));
      assert.ok(opt.dc >= 10 && opt.dc <= 16);
    }
  }

  const save = createInitialRunState('Recrutador', 'protag-m-b', 123);
  const mod = computeApproachModifier(save.player, 'mag');
  assert.ok(mod >= 2 && mod <= 8);

  // 20 natural -> sucesso crítico + boss impressed
  const nat20 = evaluateSavingThrow(20, 0, 18, false);
  assert.equal(nat20.outcome, 'completed_full');
  assert.equal(nat20.isCriticalSuccess, true);
  assert.equal(nat20.bossImpressed, true);

  // Sucesso normal atingindo CD
  const pass = evaluateSavingThrow(10, 3, 13, true);
  assert.equal(pass.outcome, 'completed_full');
  assert.equal(pass.bossImpressed, true);

  // Sucesso parcial (dentro da margem CD - 4 .. CD - 1)
  const partial = evaluateSavingThrow(7, 3, 13, true);
  assert.equal(partial.outcome, 'completed_partial');
  assert.equal(partial.bossImpressed, false);

  // Falha normal (abaixo de CD - 4)
  const fail = evaluateSavingThrow(4, 3, 13, true);
  assert.equal(fail.outcome, 'failed');

  // 1 natural -> falha crítica mesmo se total >= CD
  const nat1 = evaluateSavingThrow(1, 20, 11, true);
  assert.equal(nat1.outcome, 'failed');
  assert.equal(nat1.isCriticalFailure, true);
});

test('Map Collisions: right printer alcove descends cleanly to JZargo objective and south reception wall blocks stepping onto gray wall', () => {
  const allDoorsUnlocked = MAP_DOORS.map((d) => d.id);

  // Caminhar da área direita superior (x=0.85, y=0.365) descendo direto até o objetivo da impressora (x=0.88, y=0.46)
  let pos = { x: 0.85, y: 0.365 };
  assert.equal(isPositionBlocked(pos.x, pos.y, allDoorsUnlocked).blocked, false);
  for (let step = 0; step < 10; step++) {
    const res = movePlayerWithCollisions(pos, 0, 0.01, allDoorsUnlocked);
    assert.equal(res.moved, true, `Blocked descending into printer alcove at y=${pos.y.toFixed(3)}`);
    pos = { x: res.x, y: res.y };
  }
  assert.ok(pos.y >= 0.46, `Expected player to descend to printer objective y>=0.46, got y=${pos.y}`);
  const moveRightToObj = movePlayerWithCollisions(pos, 0.025, 0, allDoorsUnlocked);
  assert.equal(moveRightToObj.moved, true);
  assert.ok(moveRightToObj.x >= 0.87);

  // Parede sul da recepção bloqueia antes da faixa cinza (y >= 0.884 - halfH)
  assert.equal(isPositionBlocked(0.35, 0.882, allDoorsUnlocked).blocked, true);
  assert.equal(isPositionBlocked(0.35, 0.865, allDoorsUnlocked).blocked, false);
});

test('Combat Idle Stance: idle remains clean single static frame while attack tracks animate', () => {
  assert.equal(PROTAGONIST_COMBAT_TRACKS.idle.row, 0);
  assert.equal(PROTAGONIST_COMBAT_TRACKS.idle.startCol, 0);
  assert.equal(PROTAGONIST_COMBAT_TRACKS.idle.endCol, 0);

  assert.equal(BOSS_COMBAT_TRACKS.idle.row, 0);
  assert.equal(BOSS_COMBAT_TRACKS.idle.startCol, 0);
  assert.equal(BOSS_COMBAT_TRACKS.idle.endCol, 0);

  assert.ok(PROTAGONIST_COMBAT_TRACKS.meleeAttack.endCol > PROTAGONIST_COMBAT_TRACKS.meleeAttack.startCol);
  assert.ok(BOSS_COMBAT_TRACKS.meleeAttack.endCol > BOSS_COMBAT_TRACKS.meleeAttack.startCol);
});

test('Balanced Challenging Boss: high HP/MP, attack variance, Phase 2 trigger, and semi-adaptive AI counterplay', () => {
  assert.ok(BOSS_BASE_STATS.maxHp >= 1400 && BOSS_BASE_STATS.maxHp <= 1600);
  assert.ok(BOSS_BASE_STATS.maxMp >= 500 && BOSS_BASE_STATS.maxMp <= 600);
  const s3 = getScaledBossStats(3);
  assert.ok(s3.maxHp >= 750, `Even at 3 artifacts Boss HP should be challenging, got ${s3.maxHp}`);
  assert.ok(s3.maxMp >= 280, `Even at 3 artifacts Boss MP should be substantial, got ${s3.maxMp}`);

  // Semi-adaptive AI strongly favors guard-breaker against defending recruiter
  let guardBreakHits = 0;
  for (let i = 0; i < 40; i++) {
    const move = selectAdaptiveBossMove(
      {
        bossHpRatio: 0.75,
        bossMp: 400,
        bossLimitGauge: 20,
        bossHasShield: false,
        playerHpRatio: 0.8,
        playerIsBuffed: false,
        playerDefending: true,
        consecutiveDefends: 2,
        playerRecentActions: ['defend', 'defend'],
        turnNumber: 3,
      },
      () => i / 40,
    );
    if (move.id === 'boss-guard-breaker') guardBreakHits++;
  }
  assert.ok(guardBreakHits >= 12, `Expected frequent Guard Breaker vs defending player, got ${guardBreakHits}/40`);

  // Semi-adaptive AI favors mana siphon against magic-spamming recruiter
  let siphonHits = 0;
  for (let i = 0; i < 40; i++) {
    const move = selectAdaptiveBossMove(
      {
        bossHpRatio: 0.75,
        bossMp: 100,
        bossLimitGauge: 20,
        bossHasShield: false,
        playerHpRatio: 0.85,
        playerMpRatio: 0.75,
        playerIsBuffed: false,
        playerPrimaryStyle: 'magic',
        playerRecentActions: ['skill-magic', 'skill-magic'],
        turnNumber: 4,
      },
      () => i / 40,
    );
    if (move.id === 'boss-mana-siphon') siphonHits++;
  }
  assert.ok(siphonHits >= 12, `Expected frequent Mana Siphon vs magic caster, got ${siphonHits}/40`);

  // Phase 2 trigger & damage variance in live executeBossTurn
  const runA = createInitialRunState('Recrutador', 'protag-m-a', 77);
  const runB = createInitialRunState('Recrutador', 'protag-m-a', 77);
  const combatA = createInitialCombatState(runA.player);
  const combatB = createInitialCombatState(runB.player);

  combatA.bossHp = Math.round(combatA.bossStats.maxHp * 0.4);
  combatB.bossHp = Math.round(combatB.bossStats.maxHp * 0.4);
  executePlayerDefend(combatA, runA.player);
  executePlayerDefend(combatB, runB.player);

  // Force low vs high variance on same attack
  combatA.bossMp = 0;
  combatB.bossMp = 0;
  const lowRoll = executeBossTurn(combatA, runA.player, () => 0.05);
  const highRoll = executeBossTurn(combatB, runB.player, () => 0.99);
  assert.equal(combatA.bossPhaseTwoTriggered, true);
  assert.ok(highRoll.totalDamage !== lowRoll.totalDamage || highRoll.wasDodged !== lowRoll.wasDodged);
});
