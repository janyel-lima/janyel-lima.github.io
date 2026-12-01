import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  BOSS_ASSETS,
  GAME_ASSET_PATHS,
  NPC_SPRITE_MAP,
  PROTAGONIST_ASSETS,
  getFaceGridCoord,
  resolveBossWalkFrame,
  resolveProtagonistWalkFrame,
} from './assets';
import {
  MAP_COLLIDERS,
  MAP_CONFIG,
  MAP_DOORS,
  MAP_INTERACTABLES,
  MAP_ZONES,
  isPointInRect,
  rectsOverlap,
  resolveMapZone,
} from './mapConfig';
import { ALL_NPC_IDS, NPCS, NPC_LIST, rollRunNpcs } from './npcs';
import { CROSS_TALK_ENTRIES, getCrossTalk, getRunCrossTalks } from './crossTalk';

test('all 15 uploaded game assets exist on disk under public/', () => {
  const entries = Object.entries(GAME_ASSET_PATHS);
  assert.equal(entries.length, 15);
  for (const [key, relUrl] of entries) {
    const absPath = path.resolve(process.cwd(), 'public', relUrl.replace(/^\//, ''));
    assert.equal(fs.existsSync(absPath), true, `Missing asset for ${key}: ${absPath}`);
  }
});

test('protagonist and boss walk sprite orientations and protag-f-a horizontal flip match GDD', () => {
  // Male protagonists: 4x4 by ROWS (L0=down, L1=left, L2=right, L3=up)
  const maRight = resolveProtagonistWalkFrame('protag-m-a', 'right', 2);
  assert.equal(maRight.row, 2);
  assert.equal(maRight.col, 2);
  assert.equal(maRight.flipX, false);

  const mbUp = resolveProtagonistWalkFrame('protag-m-b', 'up', 3);
  assert.equal(mbUp.row, 3);
  assert.equal(mbUp.col, 3);
  assert.equal(mbUp.flipX, false);

  // protag-f-a: 4x4 by COLS (C0=down, C1=left, C1+flipX=right, C3=up)
  const faRight = resolveProtagonistWalkFrame('protag-f-a', 'right', 1);
  assert.equal(faRight.col, 1);
  assert.equal(faRight.row, 1);
  assert.equal(faRight.flipX, true);

  const faUp = resolveProtagonistWalkFrame('protag-f-a', 'up', 2);
  assert.equal(faUp.col, 3);
  assert.equal(faUp.row, 2);
  assert.equal(faUp.flipX, false);

  // protag-f-b: 4x4 by COLS (C2=right without flip)
  const fbRight = resolveProtagonistWalkFrame('protag-f-b', 'right', 2);
  assert.equal(fbRight.col, 2);
  assert.equal(fbRight.row, 2);
  assert.equal(fbRight.flipX, false);

  // Boss: 4x4 by ROWS (L0=down, L1=left, L2=up, L3=right)
  const bossUp = resolveBossWalkFrame('up', 1);
  assert.equal(bossUp.row, 2);
  assert.equal(bossUp.col, 1);
  const bossRight = resolveBossWalkFrame('right', 0);
  assert.equal(bossRight.row, 3);
  assert.equal(bossRight.col, 0);

  // Face sheets
  const bossExpr8 = getFaceGridCoord('boss', 8);
  assert.equal(bossExpr8.row, 2);
  assert.equal(bossExpr8.col, 0);
  assert.equal(PROTAGONIST_ASSETS['protag-f-b'].faceIndex, 3);
  assert.equal(BOSS_ASSETS.combatSheet.cols, 9);
  assert.equal(BOSS_ASSETS.combatSheet.rows, 6);
});

test('all 8 NPCs have valid sprite coordinates, spawns outside colliders, and rollRunNpcs picks 3 distinct NPCs', () => {
  assert.equal(NPC_LIST.length, 8);
  assert.equal(Object.keys(NPC_SPRITE_MAP).length, 8);

  const seenFaces = new Set<number>();
  for (const npc of NPC_LIST) {
    assert.ok(npc.faceIndex >= 0 && npc.faceIndex <= 7);
    assert.equal(seenFaces.has(npc.faceIndex), false);
    seenFaces.add(npc.faceIndex);

    assert.ok(npc.staticSprite.row >= 0 && npc.staticSprite.row < 7);
    assert.ok(npc.staticSprite.col >= 0 && npc.staticSprite.col < 5);
    assert.ok(npc.spawnZoneId in MAP_ZONES);
    assert.equal(npc.artifactIds.length, 3);

    // Ensure NPC spawn point is not trapped inside a solid furniture/wall collider
    for (const col of MAP_COLLIDERS) {
      assert.equal(
        isPointInRect(npc.spawnPosition.x, npc.spawnPosition.y, col),
        false,
        `NPC ${npc.id} spawned inside collider "${col.label}"`,
      );
    }
  }

  const rolled = rollRunNpcs(() => 0.42);
  assert.equal(rolled.length, 3);
  assert.equal(new Set(rolled).size, 3);
});

test('mapConfig spawn, doors, zones, and interactables stay within normalized bounds and clear of colliders', () => {
  const spawn = MAP_CONFIG.playerSpawn;
  assert.equal(resolveMapZone(spawn.x, spawn.y), 'reception');

  const playerBox = {
    x: spawn.x - MAP_CONFIG.playerHitbox.halfW,
    y: spawn.y - MAP_CONFIG.playerHitbox.halfH,
    w: MAP_CONFIG.playerHitbox.halfW * 2,
    h: MAP_CONFIG.playerHitbox.halfH * 2,
  };
  for (const col of MAP_COLLIDERS) {
    assert.equal(
      rectsOverlap(playerBox, col),
      false,
      `Player spawn overlaps collider "${col.label}"`,
    );
  }

  assert.equal(Object.keys(MAP_ZONES).length, 9);
  assert.ok(MAP_DOORS.length >= 6);
  assert.ok(MAP_INTERACTABLES.some((i) => i.id === 'obj-vending-machine' && i.absentNpcId === 'kael'));
  assert.ok(MAP_INTERACTABLES.some((i) => i.id === 'obj-boss-desk' && i.zoneId === 'boss-office'));
});

test('crossTalk matrix covers all 28 unique unordered pairs of the 8 NPCs symmetrically', () => {
  assert.equal(CROSS_TALK_ENTRIES.length, 28);

  let checkedPairs = 0;
  for (let i = 0; i < ALL_NPC_IDS.length; i++) {
    for (let j = i + 1; j < ALL_NPC_IDS.length; j++) {
      const a = ALL_NPC_IDS[i];
      const b = ALL_NPC_IDS[j];
      const forward = getCrossTalk(a, b);
      const reverse = getCrossTalk(b, a);

      assert.ok(forward, `Missing cross-talk for pair ${a} <-> ${b}`);
      assert.deepEqual(forward, reverse);
      assert.ok(forward.lines.length >= 2);
      assert.ok(forward.lines.every((l) => l.text.trim().length > 10));
      checkedPairs++;
    }
  }
  assert.equal(checkedPairs, 28);

  const runTalks = getRunCrossTalks(['kael', 'henrique', 'cida']);
  assert.equal(runTalks.length, 3);
  assert.ok(NPCS.kael.isMerchant);
});
