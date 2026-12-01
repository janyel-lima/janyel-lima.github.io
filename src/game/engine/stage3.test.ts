import test from 'node:test';
import assert from 'node:assert/strict';

import {
  applyQuestCompletionRewards,
  computeEffectivePlayerStats,
  createInitialCombatState,
  createInitialRunState,
  deserializeSaveState,
  executeBossTurn,
  executePlayerBasicAttack,
  executePlayerDefend,
  executePlayerLimitBreak,
  executePlayerSkill,
  executePlayerUseItem,
  findNearestInteraction,
  getEffectiveArtifactCountForBoss,
  movePlayerWithCollisions,
  purchaseShopItem,
  resolveEndingType,
  serializeSaveState,
} from './gameEngineLogic';
import { MAP_CONFIG } from '../data/mapConfig';
import { NPCS } from '../data/npcs';

test('createInitialRunState is deterministic with seed and produces valid 3-NPC run', () => {
  const runA = createInitialRunState('Marina', 'protag-f-a', 12345);
  const runB = createInitialRunState('Marina', 'protag-f-a', 12345);

  assert.deepEqual(runA.activeNpcIds, runB.activeNpcIds);
  assert.equal(new Set(runA.activeNpcIds).size, 3);
  assert.equal(runA.player.name, 'Marina');
  assert.equal(runA.player.protagonistId, 'protag-f-a');
  assert.equal(Object.keys(runA.quests).length, 3);
  assert.deepEqual(runA.player.position, MAP_CONFIG.playerSpawn);
  assert.equal(runA.player.currentZone, 'reception');
});

test('AABB collision blocks walls & locked doors and allows movement once unlocked', () => {
  const start = { ...MAP_CONFIG.playerSpawn };
  // Moving slightly left in open reception succeeds
  const moveLeft = movePlayerWithCollisions(start, -0.02, 0, ['door-open-space', 'door-boss-office']);
  assert.equal(moveLeft.moved, true);
  assert.ok(moveLeft.x < start.x);

  // Moving straight into south glass wall (y=0.90+) is blocked
  const moveSouth = movePlayerWithCollisions({ x: 0.5, y: 0.885 }, 0, 0.03, ['door-open-space']);
  assert.equal(moveSouth.y, 0.885);

  // Locked server room door at x: 0.29, y: 0.82 blocks entry
  const blockedDoor = movePlayerWithCollisions({ x: 0.315, y: 0.82 }, -0.025, 0, ['door-open-space']);
  assert.ok(blockedDoor.bumpedDoor);
  assert.equal(blockedDoor.bumpedDoor?.id, 'door-server-room');

  // Once unlocked, player passes through server room door smoothly
  const openDoor = movePlayerWithCollisions({ x: 0.315, y: 0.82 }, -0.025, 0, [
    'door-open-space',
    'door-server-room',
  ]);
  assert.equal(openDoor.moved, true);
  assert.ok(openDoor.x < 0.315);
});

test('findNearestInteraction detects NPCs, Vending Machine when Kael absent, and Boss desk', () => {
  const run = createInitialRunState('Lucas', 'protag-m-a', 777);
  // Force active NPCs without Kael so Vending Machine appears
  run.activeNpcIds = ['henrique', 'valdir', 'bia'];

  const nearVending = findNearestInteraction(
    MAP_CONFIG.vendingMachinePosition,
    run.activeNpcIds,
    run.unlockedDoorIds,
    run.quests,
  );
  assert.ok(nearVending);
  assert.equal(nearVending?.kind, 'interactable');
  assert.equal(nearVending?.id, 'obj-vending-machine');

  const nearValdir = findNearestInteraction(
    NPCS.valdir.spawnPosition,
    run.activeNpcIds,
    run.unlockedDoorIds,
    run.quests,
  );
  assert.ok(nearValdir);
  assert.equal(nearValdir?.kind, 'npc');
  assert.equal(nearValdir?.id, 'valdir');

  const nearBossDesk = findNearestInteraction(
    { x: 0.29, y: 0.20 },
    run.activeNpcIds,
    run.unlockedDoorIds,
    run.quests,
  );
  assert.ok(nearBossDesk);
  assert.equal(nearBossDesk?.kind, 'interactable');
  assert.equal(nearBossDesk?.id, 'obj-boss-desk');
});

test('applyQuestCompletionRewards grants skills, Smart-Match artifacts, Dual-Wield pair, and scales effective stats', () => {
  const run = createInitialRunState('Carla', 'protag-f-b', 99);
  run.activeNpcIds = ['valdir', 'kael', 'cida'];
  run.player.affinities = { melee: 6, magic: 0, ranged: 0 };

  const statsBefore = computeEffectivePlayerStats(run.player);
  const outcome = applyQuestCompletionRewards(run, 'valdir');

  assert.equal(outcome.activeSkillId, 'skill-dual-wield');
  assert.equal(outcome.passiveSkillId, 'passive-dual-wield');
  assert.equal(outcome.primaryArtifact?.id, 'art-valdir-blade');
  assert.ok(outcome.offHandPair);
  assert.equal(outcome.offHandPair?.id, 'art-valdir-offhand');
  assert.equal(run.player.equipment.mainHand?.id, 'art-valdir-blade');
  assert.equal(run.player.equipment.offHand?.id, 'art-valdir-offhand');
  assert.equal(getEffectiveArtifactCountForBoss(run.player), 1);

  const statsAfter = computeEffectivePlayerStats(run.player);
  assert.ok(statsAfter.atk > statsBefore.atk);
});

test('combat engine handles attack, skills, defend, items, Limit Break, Boss AI, Echo revive, and all 5 endings', () => {
  const run = createInitialRunState('Rafael', 'protag-m-b', 555);
  run.activeNpcIds = ['kael', 'espectro', 'cida'];
  applyQuestCompletionRewards(run, 'kael');
  applyQuestCompletionRewards(run, 'espectro');

  const combat = createInitialCombatState(run.player);
  assert.equal(combat.artifactsCount, 2);
  assert.equal(combat.echoReviveAvailable, true);

  const initialBossHp = combat.bossHp;
  const atkRes = executePlayerBasicAttack(combat, run.player, () => 0.5);
  assert.ok(atkRes.totalDamage > 0);
  assert.equal(combat.bossHp, initialBossHp - atkRes.totalDamage);

  const skillRes = executePlayerSkill(combat, run.player, 'skill-dual-cast', () => 0.4);
  assert.ok(skillRes.totalDamage > 0);
  assert.ok(combat.skillCooldowns['skill-dual-cast'] > 0);

  const defRes = executePlayerDefend(combat, run.player);
  assert.equal(combat.playerDefending, true);
  assert.ok(defRes.healMp > 0);

  const bossRes = executeBossTurn(combat, run.player, () => 0.5);
  assert.equal(bossRes.actor, 'boss');

  // Use item from inventory
  const hpBeforeItem = run.player.hp;
  run.player.hp = Math.max(10, hpBeforeItem - 50);
  const itemRes = executePlayerUseItem(combat, run.player, 'item-cafe-expresso');
  assert.ok(itemRes);
  assert.ok((itemRes?.healHp ?? 0) > 0);

  // Limit Break deals heavy damage and resets limit gauge
  run.player.limitGauge = 100;
  const lbRes = executePlayerLimitBreak(combat, run.player, () => 0.5);
  assert.equal(lbRes.isLimitBreak, true);
  assert.equal(run.player.limitGauge, 0);
  assert.ok(lbRes.totalDamage >= 65);

  // All 5 ending resolutions
  assert.equal(resolveEndingType(false, 3), 'defeat');
  assert.equal(resolveEndingType(true, 0), 'victory-0');
  assert.equal(resolveEndingType(true, 1), 'victory-1');
  assert.equal(resolveEndingType(true, 2), 'victory-2');
  assert.equal(resolveEndingType(true, 3), 'victory-3');
});

test('shop purchases deduct gold/stock and Save/Load roundtrips cleanly', () => {
  const run = createInitialRunState('Ana', 'protag-f-a', 2026);
  run.player.gold = 300;

  const buyRes = purchaseShopItem(run, 'item-blazer-reforcado');
  assert.equal(buyRes.ok, true);
  assert.equal(run.player.equipment.armor?.id, 'item-blazer-reforcado');
  assert.equal(run.shopStock['item-blazer-reforcado'], 0);

  const json = serializeSaveState(run);
  const restored = deserializeSaveState(json);
  assert.ok(restored);
  assert.equal(restored?.player.name, 'Ana');
  assert.equal(restored?.player.equipment.armor?.id, 'item-blazer-reforcado');
  assert.equal(deserializeSaveState('{invalid'), null);
});
