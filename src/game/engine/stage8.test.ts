// ============================================================================
// TESTES UNITÁRIOS — ETAPA 8
// Valida renomeação dos 5 NPCs, reposicionamento de Nathys Silva, teleporte
// seguro do Janyel (+ ocultação na sala final), coerência de diálogos
// (apresentações + conhecido vs desconhecido) e loja expandida por categoria.
// ============================================================================

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { ARTIFACTS } from '../data/artifacts';
import {
  CROSS_TALK_ENTRIES,
  NPC_ABOUT_JANYEL,
  NPC_ABOUT_OFFICE,
  NPC_QUEST_CAMEOS,
  getNpcPerspectiveOnColleague,
  getQuestCameoText,
} from '../data/crossTalk';
import {
  NPC_QUEST_DIALOGUES,
  NPC_QUEST_OUTCOME_SCRIPTS,
  NPC_RECOGNITION_GREETINGS,
  QUEST_TEMPLATES,
} from '../data/dialogues';
import { EXPLORATION_DOCS } from '../data/explorationEvents';
import { MAP_DOORS, MAP_INTERACTABLES, resolveMapZone } from '../data/mapConfig';
import { ALL_NPC_IDS, NPCS } from '../data/npcs';
import {
  SHOP_CATEGORY_TABS,
  SHOP_ITEMS,
  SHOP_ROTATING_SLOT_COUNTS,
  getDynamicShopCatalog,
} from '../data/shop';
import {
  computeSafeBossTeleportSpot,
  isPositionBlocked,
} from './gameEngineLogic';

const LEGACY_NAME_PATTERN = /Helena|J'Zargo|J’Zargo|JZargo|Henrique|\bBia\b|Valdir/;

test('Stage 8 NPC Renames: 5 renamed NPCs have exact new display names and zero legacy names leak into visible text', () => {
  assert.equal(NPCS.helena.name, 'Nathys Silva');
  assert.equal(NPCS.khajiit.name, "M'aiq, o Verdadeiro");
  assert.equal(NPCS.henrique.name, 'Eirik Leemer');
  assert.equal(NPCS.bia.name, 'Beatriz Santos');
  assert.equal(NPCS.valdir.name, 'Norberto Rosa');
  assert.equal(NPCS.kael.name, 'Kael');

  const visibleTexts: string[] = [];

  for (const id of ALL_NPC_IDS) {
    visibleTexts.push(NPCS[id].name, NPCS[id].roleTitle, NPCS[id].archetype, NPCS[id].personality);
    visibleTexts.push(QUEST_TEMPLATES[id].title, QUEST_TEMPLATES[id].summary);
    for (const obj of QUEST_TEMPLATES[id].objectives) {
      visibleTexts.push(obj.description);
    }

    const rec = NPC_RECOGNITION_GREETINGS[id];
    visibleTexts.push(
      rec.strangerFirstTime.speakerName,
      rec.strangerFirstTime.text,
      rec.returningRerun.speakerName,
      rec.returningRerun.text,
      rec.knownSameRunActive,
      rec.knownSameRunDone,
    );

    const qd = NPC_QUEST_DIALOGUES[id];
    for (const arr of [
      qd.intro,
      qd.inProgress,
      qd.bossAppearance,
      qd.bossFinalNote,
      qd.turnIn,
      qd.turnInMvp,
      qd.turnInPrototype,
      qd.turnInFailed,
    ]) {
      for (const line of arr) {
        visibleTexts.push(line.speakerName, line.text);
      }
    }

    const out = NPC_QUEST_OUTCOME_SCRIPTS[id];
    visibleTexts.push(out.partialSummary, out.mvpSummary, out.failSummary);
    for (const sp of out.stepPacks) {
      visibleTexts.push(sp.stepTitle, sp.prompt, sp.successText, sp.failText);
    }
    for (const line of [...out.partialDialogue, ...out.failDialogue]) {
      visibleTexts.push(line.speakerName, line.text);
    }

    visibleTexts.push(...NPC_ABOUT_JANYEL[id], ...NPC_ABOUT_OFFICE[id]);
    const cameo = NPC_QUEST_CAMEOS[id];
    visibleTexts.push(
      cameo.known.onSuccess,
      cameo.known.onFail,
      cameo.stranger.onSuccess,
      cameo.stranger.onFail,
    );
  }

  for (const entry of CROSS_TALK_ENTRIES) {
    visibleTexts.push(entry.topic);
    for (const l of entry.lines) {
      visibleTexts.push(l.text);
    }
  }

  for (const item of SHOP_ITEMS) {
    visibleTexts.push(item.name, item.description);
  }

  for (const art of Object.values(ARTIFACTS)) {
    visibleTexts.push(art.name, art.lore);
  }

  for (const doc of EXPLORATION_DOCS) {
    visibleTexts.push(doc.title, doc.body);
  }

  for (const door of MAP_DOORS) {
    visibleTexts.push(door.name, door.lockedMessage);
  }

  for (const inter of MAP_INTERACTABLES) {
    visibleTexts.push(inter.name, inter.description);
  }

  const offenders = visibleTexts.filter((txt) => LEGACY_NAME_PATTERN.test(txt));
  assert.deepEqual(
    offenders,
    [],
    `Found legacy NPC display names in visible strings: ${offenders.slice(0, 5).join(' | ')}`,
  );
});

test('Stage 8 Nathys Silva Position: stands on open wood floor clear of the central potted plant divider', () => {
  const pos = NPCS.helena.spawnPosition;
  assert.equal(resolveMapZone(pos.x, pos.y), 'open-space');
  assert.equal(
    isPositionBlocked(pos.x, pos.y, []).blocked,
    false,
    `Nathys Silva spawn (${pos.x}, ${pos.y}) must not be blocked`,
  );
  // Central plant divider spans x: 0.464..0.486 — Nathys must be clearly to the right of it
  assert.ok(
    pos.x > 0.50,
    `Expected Nathys Silva x (${pos.x}) to be clear of the central plant divider (0.464..0.486)`,
  );
  // Verify clearance in a small radius around her feet
  assert.equal(isPositionBlocked(pos.x - 0.012, pos.y, []).blocked, false);
  assert.equal(isPositionBlocked(pos.x + 0.012, pos.y, []).blocked, false);
});

test('Stage 8 Safe Boss Teleport: never clips walls or furniture and stays in the same room facing the player', () => {
  const allDoorsUnlocked = MAP_DOORS.map((d) => d.id);
  const trickyPlayerSpots = [
    { name: 'Small Meeting Room (near left wall)', x: 0.748, y: 0.785 },
    { name: 'Executive Room (right aisle near table)', x: 0.896, y: 0.165 },
    { name: 'Executive Room (left side near table)', x: 0.715, y: 0.15 },
    { name: 'Left Office', x: 0.135, y: 0.685 },
    { name: 'Server Room', x: 0.22, y: 0.84 },
    { name: 'Main Canteen', x: 0.485, y: 0.195 },
    { name: 'Copa Express', x: 0.83, y: 0.66 },
    { name: 'Reception Spawn', x: 0.50, y: 0.865 },
  ];

  for (const sample of trickyPlayerSpots) {
    const playerZone = resolveMapZone(sample.x, sample.y);
    const spot = computeSafeBossTeleportSpot(
      { x: sample.x, y: sample.y },
      allDoorsUnlocked,
    );

    assert.equal(
      isPositionBlocked(spot.pos.x, spot.pos.y, allDoorsUnlocked).blocked,
      false,
      `Teleport spot for ${sample.name} (${spot.pos.x.toFixed(3)}, ${spot.pos.y.toFixed(3)}) must be walkable`,
    );

    assert.equal(
      resolveMapZone(spot.pos.x, spot.pos.y),
      playerZone,
      `Teleport spot for ${sample.name} must stay in zone ${playerZone}, got ${resolveMapZone(spot.pos.x, spot.pos.y)}`,
    );

    const dist = Math.hypot(spot.pos.x - sample.x, spot.pos.y - sample.y);
    assert.ok(
      dist >= 0.025 && dist <= 0.14,
      `Teleport spot for ${sample.name} should be close to player (dist=${dist.toFixed(3)})`,
    );

    const dx = sample.x - spot.pos.x;
    const dy = sample.y - spot.pos.y;
    const expectedFacing =
      Math.abs(dx) >= Math.abs(dy)
        ? dx >= 0
          ? 'right'
          : 'left'
        : dy >= 0
          ? 'down'
          : 'up';
    assert.equal(
      spot.facing,
      expectedFacing,
      `Boss should face player at ${sample.name}`,
    );
  }
});

test('Stage 8 Boss Office Hiding: OfficeMap hides stationary Boss behind his desk while bossTeleport.active is true', () => {
  const officeMapSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/rpg/OfficeMap.vue'),
    'utf-8',
  );
  assert.ok(
    officeMapSource.includes('if (!game.bossTeleport.active)'),
    'OfficeMap.vue must guard stationary Boss rendering with !game.bossTeleport.active',
  );
});

test('Stage 8 Dialogue Coherence: no double-greetings in intro[0] and mid-questline/colleague interactions respect known vs stranger status', () => {
  const redundantGreetingPrefix = /^(Fala,|Olá,|Oi[!,.]|Oiii|Ei,|Muito bem,|Que bom|Brrrr|Ai, \{playerName\})/;

  for (const id of ALL_NPC_IDS) {
    const firstIntro = NPC_QUEST_DIALOGUES[id].intro[0].text;
    assert.equal(
      redundantGreetingPrefix.test(firstIntro),
      false,
      `NPC ${id} intro[0] should flow directly from recognition greeting without repeating a greeting: "${firstIntro}"`,
    );

    const knownPass = getQuestCameoText(id, true, true);
    const strangerPass = getQuestCameoText(id, true, false);
    const knownFail = getQuestCameoText(id, false, true);
    const strangerFail = getQuestCameoText(id, false, false);

    assert.notEqual(knownPass, strangerPass, `NPC ${id} known vs stranger pass cameo must differ`);
    assert.notEqual(knownFail, strangerFail, `NPC ${id} known vs stranger fail cameo must differ`);
    assert.equal(
      strangerPass.includes('{playerName}'),
      false,
      `Stranger cameo for ${id} should not know {playerName} before meeting them`,
    );
    assert.equal(
      strangerFail.includes('{playerName}'),
      false,
      `Stranger fail cameo for ${id} should not know {playerName} before meeting them`,
    );
  }

  // Asking a known NPC about a present colleague whom the player HAS NOT met yet:
  // must stay a solo speaker explanation, NOT a 2-way dialogue where the stranger magically knows {playerName}
  const strangerPerspective = getNpcPerspectiveOnColleague('kael', 'helena', true, false);
  assert.ok(strangerPerspective, 'Stranger colleague perspective must exist');
  assert.ok(
    strangerPerspective.lines.every((l) => l.speaker === 'kael'),
    'When target colleague is not yet known, only the speaker should talk about them',
  );

  // Once the target colleague IS known, both can participate in a 2-way conversation
  const knownPerspective = getNpcPerspectiveOnColleague('kael', 'helena', true, true);
  assert.ok(knownPerspective, 'Known colleague perspective must exist');
  assert.ok(
    knownPerspective.lines.length >= 2,
    'When target colleague is present and known, 2-way team lines should play',
  );
  assert.ok(
    knownPerspective.lines.some((l) => l.speaker === 'helena'),
    'Known present colleague participates in the 2-way conversation',
  );
});

test('Stage 8 Expanded Shop Rotation: every category rolls multiple random rotating items per run and rotates across seeds', () => {
  const totalSlotsExpected = Object.values(SHOP_ROTATING_SLOT_COUNTS).reduce((a, b) => a + b, 0);
  assert.ok(totalSlotsExpected >= 15, `Expected at least 15 rotating slots per run, got ${totalSlotsExpected}`);

  const catalogA = getDynamicShopCatalog(['kael', 'helena', 'bia'], 101);
  const catalogB = getDynamicShopCatalog(['kael', 'helena', 'bia'], 9999);

  for (const cat of SHOP_CATEGORY_TABS) {
    if (cat.id === 'all') continue;
    const expectedRotating = SHOP_ROTATING_SLOT_COUNTS[cat.id];
    assert.ok(expectedRotating >= 3, `Category ${cat.id} should roll at least 3 rotating items`);
    const rotatingInCatA = catalogA.filter((it) => it.shopTab === cat.id && it.rotatingPool);
    const rotatingInCatB = catalogB.filter((it) => it.shopTab === cat.id && it.rotatingPool);
    assert.equal(
      rotatingInCatA.length,
      expectedRotating,
      `Category ${cat.id} should contain ${expectedRotating} rotating items in run A`,
    );
    assert.equal(
      rotatingInCatB.length,
      expectedRotating,
      `Category ${cat.id} should contain ${expectedRotating} rotating items in run B`,
    );
  }

  const idsA = catalogA.filter((it) => it.rotatingPool).map((it) => it.id).sort().join(',');
  const idsB = catalogB.filter((it) => it.rotatingPool).map((it) => it.id).sort().join(',');
  assert.notEqual(idsA, idsB, 'Different run seeds must rotate different shop items');
});
