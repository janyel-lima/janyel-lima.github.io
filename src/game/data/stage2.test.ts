import test from 'node:test';
import assert from 'node:assert/strict';

import type { EquipmentLoadout, EndingType, NpcId } from '../types';
import { BOSS_COMBAT_TRACKS } from './assets';
import { MAP_DOORS, MAP_INTERACTABLES } from './mapConfig';
import { NPC_LIST } from './npcs';
import {
  ACTIVE_SKILLS,
  CLASS_LIST,
  PASSIVE_SKILLS,
  SKILLS,
  getNpcSkillPair,
  hasDualWieldSkill,
  resolveDynamicClass,
} from './classesAndSkills';
import {
  ARTIFACTS,
  ARTIFACT_LIST,
  getNpcArtifacts,
  smartMatchArtifactReward,
} from './artifacts';
import {
  SHOP_ITEMS,
  createInitialShopStock,
  getDynamicShopCatalog,
} from './shop';
import {
  BOSS_DIFFICULTY_SCALES,
  BOSS_LIMIT_MOVE,
  BOSS_MOVES,
  getScaledBossStats,
  selectAdaptiveBossMove,
} from './boss';
import {
  COMBAT_TRIGGERS,
  ENDINGS,
  NPC_QUEST_DIALOGUES,
  OPENING_DIALOGUE,
  PRE_BATTLE_DIALOGUES,
  QUEST_TEMPLATES,
  interpolateDialogue,
} from './dialogues';

function emptyLoadout(): EquipmentLoadout {
  return {
    mainHand: null,
    offHand: null,
    armor: null,
    accessory: null,
    gloves: null,
    boots: null,
  };
}

test('6 dynamic classes and 8 active + 8 passive skills are properly mapped', () => {
  assert.equal(CLASS_LIST.length, 6);
  assert.equal(ACTIVE_SKILLS.length, 8);
  assert.equal(PASSIVE_SKILLS.length, 8);

  // Pure class resolution
  assert.equal(
    resolveDynamicClass({ melee: 6, magic: 1, ranged: 0 }, []),
    'auditor-aco',
  );
  assert.equal(
    resolveDynamicClass({ melee: 0, magic: 6, ranged: 1 }, []),
    'headhunter-arcano',
  );
  assert.equal(
    resolveDynamicClass({ melee: 1, magic: 0, ranged: 6 }, []),
    'sniper-talentos',
  );

  // Hybrid class resolution
  assert.equal(
    resolveDynamicClass({ melee: 3, magic: 3, ranged: 0 }, []),
    'spellblade-corp',
  );
  assert.equal(
    resolveDynamicClass({ melee: 3, magic: 0, ranged: 3 }, []),
    'vanguarda-agil',
  );
  assert.equal(
    resolveDynamicClass({ melee: 0, magic: 3, ranged: 3 }, []),
    'arqueiro-runico',
  );

  // Every NPC has a valid active + passive pair matching npcs.ts
  for (const npc of NPC_LIST) {
    const pair = getNpcSkillPair(npc.id);
    assert.equal(pair.active.id, npc.skillId);
    assert.equal(pair.active.ownerNpcId, npc.id);
    assert.equal(pair.passive.ownerNpcId, npc.id);
    assert.equal(pair.active.kind, 'active');
    assert.equal(pair.passive.kind, 'passive');
  }

  assert.equal(hasDualWieldSkill(['passive-dual-wield']), true);
  assert.equal(hasDualWieldSkill(['skill-dual-wield']), true);
  assert.equal(hasDualWieldSkill(['skill-dual-cast']), false);
});

test('24 legendary artifacts match all 8 NPCs and Smart-Match adapts + pairs dual-wield weapons', () => {
  assert.equal(ARTIFACT_LIST.length, 24);

  for (const npc of NPC_LIST) {
    const npcArtifacts = getNpcArtifacts(npc.id);
    assert.equal(npcArtifacts.length, 3, `Expected 3 artifacts for ${npc.id}`);
    assert.deepEqual(
      npcArtifacts.map((a) => a.id).sort(),
      [...npc.artifactIds].sort(),
    );
  }

  for (const artifact of ARTIFACT_LIST) {
    if (artifact.exclusiveSkillId) {
      assert.ok(
        SKILLS[artifact.exclusiveSkillId],
        `Missing exclusive skill ${artifact.exclusiveSkillId} on ${artifact.id}`,
      );
    }
  }

  // Smart-Match prioritizes empty slots and class affinity
  const magicPick = smartMatchArtifactReward(
    'kael',
    'headhunter-arcano',
    emptyLoadout(),
    false,
  );
  assert.equal(magicPick.primary.id, 'art-kael-staff');
  assert.equal(magicPick.offHandPair, null);
  assert.equal(magicPick.adaptedForClass, false);

  // If mainHand is already occupied, Smart-Match chooses an empty slot instead
  const loadoutWithMainHand: EquipmentLoadout = {
    ...emptyLoadout(),
    mainHand: ARTIFACTS['art-kael-staff'],
  };
  const nextKaelPick = smartMatchArtifactReward(
    'kael',
    'headhunter-arcano',
    loadoutWithMainHand,
    false,
    ['art-kael-staff'],
  );
  assert.notEqual(nextKaelPick.primary.slot, 'mainHand');

  // Dual-Wield triggers paired off-hand weapon automatically (predefined Valdir pair)
  const valdirDual = smartMatchArtifactReward(
    'valdir',
    'auditor-aco',
    emptyLoadout(),
    true,
  );
  assert.equal(valdirDual.primary.id, 'art-valdir-blade');
  assert.ok(valdirDual.offHandPair);
  assert.equal(valdirDual.offHandPair.id, 'art-valdir-offhand');
  assert.equal(valdirDual.offHandPair.slot, 'offHand');

  // Dual-Wield synthesizes a twin weapon when receiving a one-handed weapon without a predefined pair
  const helenaDual = smartMatchArtifactReward(
    'helena',
    'auditor-aco',
    emptyLoadout(),
    true,
  );
  assert.equal(helenaDual.primary.id, 'art-helena-sword');
  assert.ok(helenaDual.offHandPair);
  assert.equal(helenaDual.offHandPair.slot, 'offHand');

  // Forces weapon adaptation when all non-weapon slots for an NPC are already filled
  const fullOtherSlotsForHenrique: EquipmentLoadout = {
    ...emptyLoadout(),
    armor: ARTIFACTS['art-henrique-armor'],
    gloves: ARTIFACTS['art-henrique-gloves'],
  };
  const adaptedResult = smartMatchArtifactReward(
    'henrique',
    'sniper-talentos',
    fullOtherSlotsForHenrique,
    false,
    ['art-henrique-armor', 'art-henrique-gloves'],
  );
  assert.equal(adaptedResult.primary.slot, 'mainHand');
  assert.equal(adaptedResult.adaptedForClass, true);
  assert.equal(adaptedResult.primary.affinity, 'ranged');
});

test('Dynamic shop filters conditional items by active NPCs, rotates per run seed, and applies Kael 10% discount', () => {
  const fixedBaseCount = SHOP_ITEMS.filter((i) => !i.requiredNpcId && !i.rotatingPool).length;
  assert.ok(SHOP_ITEMS.length >= 40, `Expected expanded shop catalog, got ${SHOP_ITEMS.length}`);
  assert.ok(fixedBaseCount >= 10);

  const runWithKael: NpcId[] = ['kael', 'bia', 'cida'];
  const kaelCatalog = getDynamicShopCatalog(runWithKael, 101);
  assert.ok(kaelCatalog.length >= fixedBaseCount + 3);
  assert.ok(kaelCatalog.some((i) => i.id === 'item-kael-cristal-mana'));
  assert.ok(kaelCatalog.some((i) => i.id === 'item-bia-tablet-inspiracao'));
  assert.ok(kaelCatalog.some((i) => i.id === 'item-cida-combo-cantina'));
  assert.ok(!kaelCatalog.some((i) => i.id === 'item-valdir-planilha-kpi'));

  const runWithoutKael: NpcId[] = ['valdir', 'helena', 'espectro'];
  const vendingCatalog = getDynamicShopCatalog(runWithoutKael, 101);
  assert.ok(vendingCatalog.length >= fixedBaseCount + 3);

  const coffeeKael = kaelCatalog.find((i) => i.id === 'item-cafe-expresso')!;
  const coffeeVending = vendingCatalog.find((i) => i.id === 'item-cafe-expresso')!;
  assert.ok(coffeeKael.price < coffeeVending.price);
  assert.equal(coffeeKael.price, Math.round(coffeeVending.price * 0.9));

  const stock = createInitialShopStock(runWithKael, 101);
  assert.equal(Object.keys(stock).length, kaelCatalog.length);
  for (const item of kaelCatalog) {
    assert.equal(stock[item.id], item.maxStock);
  }
});

test('Boss difficulty multipliers (0..3 artifacts), sprite tracks, and adaptive AI behave accurately', () => {
  assert.equal(BOSS_DIFFICULTY_SCALES[0].powerMultiplier, 1.0);
  assert.equal(BOSS_DIFFICULTY_SCALES[1].powerMultiplier, 0.85);
  assert.equal(BOSS_DIFFICULTY_SCALES[2].powerMultiplier, 0.65);
  assert.equal(BOSS_DIFFICULTY_SCALES[3].powerMultiplier, 0.55);

  const s0 = getScaledBossStats(0);
  const s1 = getScaledBossStats(1);
  const s2 = getScaledBossStats(2);
  const s3 = getScaledBossStats(3);
  assert.ok(s0.maxHp > s1.maxHp && s1.maxHp > s2.maxHp && s2.maxHp > s3.maxHp);
  assert.ok(s0.atk > s1.atk && s1.atk > s2.atk && s2.atk > s3.atk);

  for (const move of BOSS_MOVES) {
    assert.ok(
      BOSS_COMBAT_TRACKS[move.animTrack],
      `Boss move ${move.id} references unknown track ${move.animTrack}`,
    );
    assert.ok(
      move.expression >= 0 && move.expression <= 11,
      `Boss move ${move.id} has out-of-range expression ${move.expression}`,
    );
  }

  // Limit Break triggers at 100 gauge
  const limitMove = selectAdaptiveBossMove({
    bossHpRatio: 0.4,
    bossMp: 100,
    bossLimitGauge: 100,
    bossHasShield: false,
    playerHpRatio: 0.8,
    playerIsBuffed: false,
    turnNumber: 4,
  });
  assert.equal(limitMove.id, BOSS_LIMIT_MOVE.id);

  // Zero MP falls back to 0-MP melee move
  const zeroMpMove = selectAdaptiveBossMove(
    {
      bossHpRatio: 0.8,
      bossMp: 0,
      bossLimitGauge: 20,
      bossHasShield: false,
      playerHpRatio: 0.9,
      playerIsBuffed: false,
      turnNumber: 2,
    },
    () => 0.5,
  );
  assert.equal(zeroMpMove.mpCost, 0);
});

test('Dialogues, 8 questlines, boss expressions (0..11), interactables, and all 5 endings are complete', () => {
  assert.equal(
    interpolateDialogue('Olá, {playerName}! Bem-vindo, {playerName}.', 'Marina'),
    'Olá, Marina! Bem-vindo, Marina.',
  );
  assert.equal(interpolateDialogue('Oi {playerName}', '   '), 'Oi Recrutador');

  const interactableIds = new Set(MAP_INTERACTABLES.map((i) => i.id));
  const doorIds = new Set(MAP_DOORS.map((d) => d.id));

  for (const npc of NPC_LIST) {
    const quest = QUEST_TEMPLATES[npc.id];
    assert.ok(quest, `Missing quest template for ${npc.id}`);
    assert.equal(quest.rewardSkillId, npc.skillId);
    assert.ok(SKILLS[quest.rewardSkillId]);

    if (quest.unlocksDoorId) {
      assert.ok(
        doorIds.has(quest.unlocksDoorId),
        `Quest ${quest.id} references unknown door ${quest.unlocksDoorId}`,
      );
    }

    for (const obj of quest.objectives) {
      assert.ok(
        obj.interactableId && interactableIds.has(obj.interactableId),
        `Quest ${quest.id} references unknown interactable ${obj.interactableId}`,
      );
    }

    for (const artId of quest.rewardArtifactPoolIds) {
      assert.ok(ARTIFACTS[artId], `Quest ${quest.id} references unknown artifact ${artId}`);
    }

    const pack = NPC_QUEST_DIALOGUES[npc.id];
    assert.ok(pack.intro.length > 0);
    assert.ok(pack.inProgress.length > 0);
    assert.ok(pack.bossAppearance.length > 0);
    assert.ok(pack.turnIn.length > 0);

    for (const line of [
      ...pack.intro,
      ...pack.inProgress,
      ...pack.bossAppearance,
      ...pack.turnIn,
    ]) {
      if (line.bossExpression !== undefined) {
        assert.ok(
          Number.isInteger(line.bossExpression) &&
            line.bossExpression >= 0 &&
            line.bossExpression <= 11,
        );
      }
    }
  }

  for (const line of OPENING_DIALOGUE) {
    if (line.bossExpression !== undefined) {
      assert.ok(line.bossExpression >= 0 && line.bossExpression <= 11);
    }
  }

  for (const count of [0, 1, 2, 3] as const) {
    assert.ok(PRE_BATTLE_DIALOGUES[count].length >= 2);
    for (const line of PRE_BATTLE_DIALOGUES[count]) {
      assert.ok(
        line.bossExpression !== undefined &&
          line.bossExpression >= 0 &&
          line.bossExpression <= 11,
      );
    }
  }

  for (const trigger of Object.values(COMBAT_TRIGGERS)) {
    assert.ok(trigger.expression >= 0 && trigger.expression <= 11);
    assert.ok(trigger.quote.length > 0);
  }

  const expectedEndings: EndingType[] = [
    'defeat',
    'victory-0',
    'victory-1',
    'victory-2',
    'victory-3',
  ];
  for (const endingKey of expectedEndings) {
    const ending = ENDINGS[endingKey];
    assert.ok(ending, `Missing ending ${endingKey}`);
    assert.ok(ending.title.length > 0);
    assert.ok(ending.dialogue.length >= 2);
    assert.ok(ending.dossierSummary.length > 0);
    for (const line of ending.dialogue) {
      if (line.bossExpression !== undefined) {
        assert.ok(line.bossExpression >= 0 && line.bossExpression <= 11);
      }
    }
  }
});
