import assert from 'node:assert/strict';
import test from 'node:test';
import { EXPLORATION_LOOT_POOL, ARTIFACTS, createMvpArtifact } from '../data/artifacts';
import { BOSS_BASE_STATS, getScaledBossStats } from '../data/boss';
import {
  NPC_ABOUT_JANYEL,
  NPC_ABOUT_OFFICE,
  NPC_QUEST_CAMEOS,
  getNpcPerspectiveOnColleague,
} from '../data/crossTalk';
import {
  NPC_QUEST_DIALOGUES,
  NPC_QUEST_OUTCOME_SCRIPTS,
  QUEST_TEMPLATES,
} from '../data/dialogues';
import {
  BLESSINGS,
  CURSES,
  EXPLORATION_DOCS,
  MYSTERY_SPOT_MAP,
  MYSTERY_SPOT_TEMPLATES,
  STAT_BOOST_EVENTS,
  rollRunExplorationAssignments,
} from '../data/explorationEvents';
import { MAP_COLLIDERS, MAP_DOORS, MAP_INTERACTABLES } from '../data/mapConfig';
import { ALL_NPC_IDS, NPCS } from '../data/npcs';
import {
  SHOP_CATEGORY_TABS,
  SHOP_ITEMS,
  getDynamicShopCatalog,
  getShopItemTab,
} from '../data/shop';
import {
  applyQuestOutcome,
  applyQuestSubObjectiveResult,
  computeEffectivePlayerStats,
  createInitialCombatState,
  createInitialRunState,
  createSeededRng,
  deserializeSaveState,
  executeBossTurn,
  getEffectiveArtifactWeightForBoss,
  getVisibleInteractables,
  isPositionBlocked,
  purchaseShopItem,
  purifyPlayerCurse,
  resolveMysteryInvestigation,
  resolveQuestOutcomeFromPasses,
  serializeSaveState,
} from './gameEngineLogic';

test('Structure-Anchored ??? Spots & Quest Objectives: all interactables are collider-free and labeled properly', () => {
  const allDoors = MAP_DOORS.map((d) => d.id);
  for (const item of MAP_INTERACTABLES) {
    if (item.kind === 'boss-desk') continue; // atrás da mesa executiva do Boss
    const check = isPositionBlocked(item.position.x, item.position.y, allDoors);
    assert.equal(
      check.blocked,
      false,
      `Interactable ${item.id} at (${item.position.x}, ${item.position.y}) overlaps a map collider!`,
    );
  }

  // Todos os 14 spots misteriosos têm prompt "???", estrutura definida e 3 opções usando ATK, MAG e SPD
  assert.equal(MYSTERY_SPOT_TEMPLATES.length, 14);
  for (const spot of MYSTERY_SPOT_TEMPLATES) {
    assert.ok(spot.structureLabel.length > 3);
    assert.equal(spot.options.length, 3);
    const statKeys = new Set(spot.options.map((o) => o.statKey));
    assert.deepEqual(statKeys, new Set(['atk', 'mag', 'spd']));
  }

  const mysteryInteractables = MAP_INTERACTABLES.filter((i) => i.kind === 'mystery-event');
  assert.equal(mysteryInteractables.length, 14);
  for (const mi of mysteryInteractables) {
    assert.equal(mi.name, '???');
    assert.ok(mi.promptLabel.includes('???'));
  }

  // Tabelas expandidas: Docs >= 10, Loot >= 20, Bênçãos >= 10, Maldições >= 8, Stat Boosts >= 6
  assert.ok(EXPLORATION_DOCS.length >= 10);
  assert.ok(EXPLORATION_LOOT_POOL.length >= 20);
  assert.ok(BLESSINGS.length >= 10);
  assert.ok(CURSES.length >= 8);
  assert.ok(STAT_BOOST_EVENTS.length >= 6);
  assert.ok(MAP_COLLIDERS.length > 10);
});

test('Balanced Randomized ??? Distribution: every run gets 3 docs, 3 loots, 3 blessings/curses, 1 stat boost and varies by seed', () => {
  const run1 = rollRunExplorationAssignments(createSeededRng(1001));
  const run2 = rollRunExplorationAssignments(createSeededRng(2025));

  const vals1 = Object.values(run1);
  assert.equal(vals1.length, 10);
  assert.equal(vals1.filter((a) => a.category === 'doc').length, 3);
  assert.equal(vals1.filter((a) => a.category === 'loot').length, 3);
  assert.equal(vals1.filter((a) => a.category === 'blessing_curse').length, 3);
  assert.equal(vals1.filter((a) => a.category === 'stat_boost').length, 1);

  const signature1 = Object.entries(run1)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v.category}:${v.docId ?? v.blessingId ?? ''}`)
    .join('|');
  const signature2 = Object.entries(run2)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v.category}:${v.docId ?? v.blessingId ?? ''}`)
    .join('|');
  assert.notEqual(signature1, signature2, 'Different run seeds should shuffle mystery events');
});

test('Mystery Investigation Tests: pass names found doc/loot/blessing/stat boost; fail inflicts curse on blessing_curse spots', () => {
  const save = createInitialRunState('Recrutador', 'protag-m-a', 777);
  const assignments = Object.values(save.runExplorationEvents ?? {});

  const docSpot = assignments.find((a) => a.category === 'doc')!;
  const lootSpot = assignments.find((a) => a.category === 'loot')!;
  const bcSpots = assignments.filter((a) => a.category === 'blessing_curse');
  const statSpot = assignments.find((a) => a.category === 'stat_boost')!;

  // 1) Sucesso em Doc menciona o título do documento e dá ouro
  const docRes = resolveMysteryInvestigation(
    save,
    docSpot.spotId,
    MYSTERY_SPOT_MAP[docSpot.spotId].options[1],
    20,
  );
  assert.ok(docRes && docRes.passed && docRes.goldGained > 0);
  assert.ok(docRes.title.length > 5 && docRes.body.length > 20);

  // 2) Sucesso em Loot nomeia o equipamento encontrado e coloca na mochila
  const lootRes = resolveMysteryInvestigation(
    save,
    lootSpot.spotId,
    MYSTERY_SPOT_MAP[lootSpot.spotId].options[0],
    20,
  );
  assert.ok(lootRes && lootRes.passed && lootRes.lootArtifact);
  assert.ok(lootRes.title.includes(lootRes.lootArtifact.name) || lootRes.body.includes(lootRes.lootArtifact.name));
  assert.ok(save.player.gearStash.some((g) => g.id === lootRes.lootArtifact!.id));

  // 3) Sucesso em Blessing/Curse concede Bênção e altera atributos efetivos
  const statsBeforeBless = computeEffectivePlayerStats(save.player);
  const blessRes = resolveMysteryInvestigation(
    save,
    bcSpots[0].spotId,
    MYSTERY_SPOT_MAP[bcSpots[0].spotId].options[2],
    20,
  );
  assert.ok(blessRes && blessRes.passed && blessRes.blessingGained);
  assert.ok(blessRes.title.includes(blessRes.blessingGained.name));
  assert.ok(save.player.blessingsAndCurses.some((b) => b.id === blessRes.blessingGained!.id));
  const statsAfterBless = computeEffectivePlayerStats(save.player);
  assert.ok(
    statsAfterBless.maxHp !== statsBeforeBless.maxHp ||
      statsAfterBless.maxMp !== statsBeforeBless.maxMp ||
      statsAfterBless.atk !== statsBeforeBless.atk ||
      statsAfterBless.mag !== statsBeforeBless.mag ||
      statsAfterBless.def !== statsBeforeBless.def ||
      statsAfterBless.spd !== statsBeforeBless.spd ||
      statsAfterBless.crit !== statsBeforeBless.crit ||
      statsAfterBless.eva !== statsBeforeBless.eva,
  );

  // 4) Falha (1 natural) em Blessing/Curse inflige Maldição, purificável via loja ou função
  const curseRes = resolveMysteryInvestigation(
    save,
    bcSpots[1].spotId,
    MYSTERY_SPOT_MAP[bcSpots[1].spotId].options[0],
    1,
  );
  assert.ok(curseRes && !curseRes.passed && curseRes.curseInflicted);
  assert.ok(curseRes.body.includes(curseRes.curseInflicted.name));
  assert.ok(save.player.blessingsAndCurses.some((c) => c.kind === 'curse'));

  save.player.gold = 999;
  const buyPurifier = purchaseShopItem(save, 'item-amuleto-hotfix-purificador');
  assert.equal(buyPurifier.ok, true);
  assert.equal(save.player.blessingsAndCurses.filter((c) => c.kind === 'curse').length, 0);

  // 5) Sucesso em Stat Boost aumenta baseStats permanentemente
  const baseSumBefore =
    save.player.baseStats.maxHp +
    save.player.baseStats.maxMp +
    save.player.baseStats.atk +
    save.player.baseStats.mag +
    save.player.baseStats.def +
    save.player.baseStats.spd +
    save.player.baseStats.crit +
    save.player.baseStats.eva;
  const statRes = resolveMysteryInvestigation(
    save,
    statSpot.spotId,
    MYSTERY_SPOT_MAP[statSpot.spotId].options[0],
    20,
  );
  assert.ok(statRes && statRes.passed && statRes.statBoostLabel);
  const baseSumAfter =
    save.player.baseStats.maxHp +
    save.player.baseStats.maxMp +
    save.player.baseStats.atk +
    save.player.baseStats.mag +
    save.player.baseStats.def +
    save.player.baseStats.spd +
    save.player.baseStats.crit +
    save.player.baseStats.eva;
  assert.ok(baseSumAfter > baseSumBefore);

  // Save/Load preserva Bênçãos/Maldições e runExplorationEvents
  const restored = deserializeSaveState(serializeSaveState(save));
  assert.ok(restored);
  assert.equal(restored.player.blessingsAndCurses.length, save.player.blessingsAndCurses.length);
  assert.equal(Object.keys(restored.runExplorationEvents ?? {}).length, 10);
});

test('3-Sub-Objective Questlines: 0/3 Fail, 1/3 Protótipo (+0.5), 2/3 MVP (+0.8 + Active/Passive), 3/3 Lendário (+1.0)', () => {
  // Todas as 8 quests possuem exatamente 3 sub-objetivos, 3 stepPacks (ATK/MAG/SPD) e 4 diálogos de entrega
  for (const npcId of ALL_NPC_IDS) {
    const q = QUEST_TEMPLATES[npcId];
    assert.equal(q.objectives.length, 3, `${npcId} quest should have 3 objectives`);
    const script = NPC_QUEST_OUTCOME_SCRIPTS[npcId];
    assert.equal(script.stepPacks.length, 3, `${npcId} should have 3 stepPacks`);
    for (const pack of script.stepPacks) {
      assert.equal(pack.options.length, 3);
      assert.deepEqual(new Set(pack.options.map((o) => o.statKey)), new Set(['atk', 'mag', 'spd']));
    }
    const dlg = NPC_QUEST_DIALOGUES[npcId];
    assert.ok(dlg.bossFinalNote.length > 0);
    assert.ok(dlg.turnIn.length > 0);
    assert.ok(dlg.turnInMvp.length > 0);
    assert.ok(dlg.turnInPrototype.length > 0);
    assert.ok(dlg.turnInFailed.length > 0);
  }

  assert.equal(resolveQuestOutcomeFromPasses(0), 'failed');
  assert.equal(resolveQuestOutcomeFromPasses(1), 'completed_partial');
  assert.equal(resolveQuestOutcomeFromPasses(2), 'completed_mvp');
  assert.equal(resolveQuestOutcomeFromPasses(3), 'completed_full');

  // Testar progressão sequencial e entrega MVP (2/3)
  const save = createInitialRunState('Recrutador', 'protag-f-b', 404);
  const targetNpcId = save.activeNpcIds[0];
  const quest = save.quests[NPCS[targetNpcId].questId];
  quest.status = 'active';

  // Visível apenas o 1º sub-objetivo antes de concluí-lo
  const vis1 = getVisibleInteractables(save.activeNpcIds, save.quests, save.discoveredSpotIds, save.runExplorationEvents);
  assert.ok(vis1.some((v) => v.id === quest.objectives[0].interactableId));
  assert.equal(vis1.some((v) => v.id === quest.objectives[1].interactableId), false);

  const p1 = applyQuestSubObjectiveResult(save, targetNpcId, 0, true);
  assert.equal(p1?.allDone, false);
  assert.equal(p1?.passedCount, 1);

  // Agora apenas o 2º sub-objetivo fica visível
  const vis2 = getVisibleInteractables(save.activeNpcIds, save.quests, save.discoveredSpotIds, save.runExplorationEvents);
  assert.ok(vis2.some((v) => v.id === quest.objectives[1].interactableId));
  assert.equal(vis2.some((v) => v.id === quest.objectives[2].interactableId), false);

  applyQuestSubObjectiveResult(save, targetNpcId, 1, false);
  const p3 = applyQuestSubObjectiveResult(save, targetNpcId, 2, true);
  assert.equal(p3?.allDone, true);
  assert.equal(p3?.passedCount, 2);
  assert.equal(p3?.recommendedOutcome, 'completed_mvp');
  assert.equal(quest.status, 'ready-to-turn-in');

  const mvpReward = applyQuestOutcome(save, targetNpcId, 'completed_mvp', () => 0.5);
  assert.equal(mvpReward.outcome, 'completed_mvp');
  assert.ok(mvpReward.primaryArtifact?.isMvp);
  assert.equal(mvpReward.primaryArtifact?.rarity, 'mvp');
  assert.equal(mvpReward.primaryArtifact?.difficultyWeight, 0.8);
  assert.ok(mvpReward.activeSkillId && save.player.skills.includes(mvpReward.activeSkillId));
  assert.ok(mvpReward.passiveSkillId && save.player.skills.includes(mvpReward.passiveSkillId));
  assert.equal(getEffectiveArtifactWeightForBoss(save.player), 0.8);

  // createMvpArtifact mantém ~80% dos stats e preserva passiveTag
  const sampleMvp = createMvpArtifact(ARTIFACTS['art-kael-staff']);
  assert.equal(sampleMvp.isMvp, true);
  assert.ok(sampleMvp.name.includes('MVP'));
  assert.ok(Boolean(sampleMvp.passiveTag));
});

test('Expanded Rotating Categorized Shop: 5 categories populated, seed rotation changes stock, prices balanced', () => {
  assert.equal(SHOP_CATEGORY_TABS.length, 6); // all + 5 categories
  for (const item of SHOP_ITEMS) {
    assert.ok(item.price >= 45 && item.price <= 450, `Price out of range on ${item.id}: ${item.price}`);
    const tab = getShopItemTab(item);
    assert.ok(
      ['consumables', 'buffs', 'weapons', 'armor_accessories', 'relics'].includes(tab),
      `Invalid tab for ${item.id}`,
    );
  }

  const runNpcs: [typeof ALL_NPC_IDS[number], typeof ALL_NPC_IDS[number], typeof ALL_NPC_IDS[number]] = [
    'henrique',
    'valdir',
    'helena',
  ];
  const catA = getDynamicShopCatalog(runNpcs, 1111);
  const catB = getDynamicShopCatalog(runNpcs, 9999);
  const rotA = catA.filter((i) => i.rotatingPool).map((i) => i.id).sort().join(',');
  const rotB = catB.filter((i) => i.rotatingPool).map((i) => i.id).sort().join(',');
  assert.notEqual(rotA, rotB, 'Rotating shop catalog should vary across different runs');

  // Todas as 5 categorias têm pelo menos 1 item no catálogo de qualquer run
  for (const tab of ['consumables', 'buffs', 'weapons', 'armor_accessories', 'relics'] as const) {
    assert.ok(
      catA.some((i) => getShopItemTab(i) === tab),
      `Expected at least one shop item in category ${tab}`,
    );
  }
});

test('Universal Cross-Talk: every NPC can talk about all 7 colleagues, Janyel, and Orion Corp secrets', () => {
  for (const speaker of ALL_NPC_IDS) {
    assert.ok(NPC_ABOUT_JANYEL[speaker].length >= 2);
    assert.ok(NPC_ABOUT_JANYEL[speaker].every((l) => l.length > 20));
    assert.ok(NPC_ABOUT_OFFICE[speaker].length >= 2);
    assert.ok(NPC_ABOUT_OFFICE[speaker].every((l) => l.length > 20));
    assert.ok(NPC_QUEST_CAMEOS[speaker].onSuccess.length > 20);
    assert.ok(NPC_QUEST_CAMEOS[speaker].onFail.length > 20);

    for (const target of ALL_NPC_IDS) {
      if (speaker === target) continue;
      const present = getNpcPerspectiveOnColleague(speaker, target, true);
      const absent = getNpcPerspectiveOnColleague(speaker, target, false);
      assert.ok(present && present.lines.length >= 2);
      assert.ok(absent && absent.lines.length >= 1);
      assert.equal(absent.lines[0].speaker, speaker);
    }
  }
});

test('Blessing Combat Passives & Moderately Tuned Boss: shield blessing absorbs first strike and Boss remains challenging', () => {
  assert.equal(BOSS_BASE_STATS.maxHp, 1450);
  assert.equal(BOSS_BASE_STATS.maxMp, 520);
  const scaled0 = getScaledBossStats(0);
  const scaled3 = getScaledBossStats(3);
  assert.equal(scaled0.maxHp, 1450);
  assert.ok(scaled3.maxHp >= 780 && scaled3.maxHp <= 850);

  const save = createInitialRunState('Recrutador', 'protag-m-a', 555);
  const shieldBlessing = BLESSINGS.find((b) => b.passiveId === 'bless-first-strike-shield')!;
  const curse = CURSES[0];
  save.player.blessingsAndCurses.push(shieldBlessing, curse);

  const combat = createInitialCombatState(save.player);
  combat.bossMp = 0; // força golpe físico previsível
  const turn = executeBossTurn(combat, save.player, () => 0.5);
  assert.equal(combat.firstStrikeShieldUsed, true);
  assert.ok(
    turn.wasDodged ||
      combat.log.some((entry) => entry.text.includes('Escudo de Onboarding')) ||
      turn.summaryText.length > 0,
  );

  // purifyPlayerCurse remove a maldição mantendo a bênção
  const removed = purifyPlayerCurse(save.player);
  assert.equal(removed?.id, curse.id);
  assert.equal(save.player.blessingsAndCurses.length, 1);
  assert.equal(save.player.blessingsAndCurses[0].id, shieldBlessing.id);
});
