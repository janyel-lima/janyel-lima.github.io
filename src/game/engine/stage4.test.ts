import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  BGM_TRACK_META,
  VOICE_PROFILES,
  clampVolume,
  midiToFreq,
} from './soundEngine';
import {
  BOSS_IMPRESS_BONUS_GOLD,
  STARTER_GOLD,
  applyQuestOutcome,
  createInitialCombatState,
  createInitialRunState,
  getEffectiveArtifactWeightForBoss,
  getFailedQuestsCount,
} from './gameEngineLogic';
import { getContinuousBossPowerMultiplier } from '../data/boss';
import { SHOP_ITEMS, getDynamicShopCatalog } from '../data/shop';
import { NPC_LIST, NPCS } from '../data/npcs';
import { NPC_QUEST_OUTCOME_SCRIPTS, QUEST_TEMPLATES } from '../data/dialogues';

describe('Etapa 4 — Motor de Áudio Procedural (Web Audio API)', () => {
  it('define todas as 6 trilhas procedurais e acelera Fase 2 do Boss em +18% BPM', () => {
    const ids = Object.keys(BGM_TRACK_META);
    assert.deepEqual(ids.sort(), ['boss_p1', 'boss_p2', 'gameover', 'office', 'title', 'victory']);
    const expectedP2 = Math.round(BGM_TRACK_META.boss_p1.bpm * 1.18);
    assert.equal(BGM_TRACK_META.boss_p2.bpm, expectedP2);
    assert.ok(BGM_TRACK_META.boss_p2.bpm > BGM_TRACK_META.boss_p1.bpm);
  });

  it('mapeia perfis de voz distintos para o Boss e todos os 8 NPCs', () => {
    assert.ok(VOICE_PROFILES.boss);
    for (const npc of NPC_LIST) {
      assert.ok(VOICE_PROFILES[npc.id], `Perfil de voz ausente para ${npc.id}`);
    }
    assert.ok(VOICE_PROFILES.fantasma, 'Alias fantasma deve existir');
    assert.equal(VOICE_PROFILES.espectro.echo, true);
    assert.ok((VOICE_PROFILES.khajiit.glideSemitones ?? 0) > 0);
  });

  it('clampVolume e midiToFreq mantêm invariantes matemáticos corretos', () => {
    assert.equal(clampVolume(-0.4), 0);
    assert.equal(clampVolume(1.8), 1);
    assert.equal(clampVolume(0.65), 0.65);
    assert.equal(Math.round(midiToFreq(69)), 440); // A4 = 440Hz
    assert.equal(Math.round(midiToFreq(60) * 100) / 100, 261.63); // C4
  });
});

describe('Complemento 1 — Economia Coerente em G', () => {
  it('inicia toda run com 250 G e faixas de recompensa coerentes para todos os 8 NPCs', () => {
    const save = createInitialRunState('Marina', 'protag-f-a', 12345);
    assert.equal(save.player.gold, STARTER_GOLD);
    assert.equal(STARTER_GOLD, 250);
    assert.equal(BOSS_IMPRESS_BONUS_GOLD, 50);

    for (const npc of NPC_LIST) {
      const tpl = QUEST_TEMPLATES[npc.id];
      assert.ok(Array.isArray(tpl.rewardGoldRange));
      const [minG, maxG] = tpl.rewardGoldRange;
      assert.ok(minG >= 150 && maxG <= 450 && minG < maxG, `Faixa inválida para ${npc.id}`);
    }
  });

  it('mantém preços da loja alinhados às faixas econômicas em G e desconto de 10% com Kael', () => {
    for (const item of SHOP_ITEMS) {
      assert.ok(item.price >= 45 && item.price <= 440, `Preço fora da faixa para ${item.id}: ${item.price}`);
    }
    const withKael = getDynamicShopCatalog(['kael', 'bia', 'helena']);
    const withoutKael = getDynamicShopCatalog(['henrique', 'bia', 'helena']);
    const cafeWithKael = withKael.find((i) => i.id === 'item-cafe-expresso');
    const cafeNoKael = withoutKael.find((i) => i.id === 'item-cafe-expresso');
    assert.ok(cafeWithKael && cafeNoKael);
    assert.equal(cafeWithKael.price, Math.round(cafeNoKael.price * 0.9));
  });
});

describe('Complemento 2 — 3 Desfechos de Quest (Total / Parcial / Falha) & Dificuldade Contínua', () => {
  it('possui roteiros de parcial, falha e bônus de impressão do Boss para todos os 8 NPCs', () => {
    for (const npc of NPC_LIST) {
      const script = NPC_QUEST_OUTCOME_SCRIPTS[npc.id];
      assert.ok(script.impressBossLabel.length > 5);
      assert.ok(script.partialDialogue.length > 0);
      assert.ok(script.failDialogue.length > 0);
    }
  });

  it('sucesso total entrega Lendário (+1.0), Ativa+Passiva, 100% G + 50 G se impressionou Boss', () => {
    const save = createInitialRunState('Rafael', 'protag-m-b', 42);
    const npcId = save.activeNpcIds[0];
    const quest = save.quests[NPCS[npcId].questId];
    quest.bossImpressed = true;

    const beforeGold = save.player.gold;
    const res = applyQuestOutcome(save, npcId, 'completed_full', () => 0.5);
    assert.equal(res.outcome, 'completed_full');
    assert.equal(res.bossBonusGold, 50);
    assert.equal(save.player.gold, beforeGold + res.baseGold + 50);
    assert.ok(res.primaryArtifact && !res.primaryArtifact.isPrototype);
    assert.ok(res.activeSkillId && res.passiveSkillId);
    assert.equal(getEffectiveArtifactWeightForBoss(save.player), 1.0);
    assert.equal(quest.status, 'completed_full');
  });

  it('cumprimento parcial entrega Protótipo (+0.5 peso, metade dos atributos), só Passiva e 50% G', () => {
    const save = createInitialRunState('Carla', 'protag-f-b', 77);
    const npcId = save.activeNpcIds[0];
    const quest = save.quests[NPCS[npcId].questId];
    quest.bossImpressed = true; // parcial não recebe bônus de impressão

    const res = applyQuestOutcome(save, npcId, 'completed_partial', () => 0.5);
    assert.equal(res.outcome, 'completed_partial');
    assert.equal(res.bossBonusGold, 0);
    assert.equal(res.activeSkillId, null);
    assert.ok(res.passiveSkillId);
    assert.ok(res.primaryArtifact?.isPrototype);
    assert.equal(res.primaryArtifact?.difficultyWeight, 0.5);
    assert.equal(getEffectiveArtifactWeightForBoss(save.player), 0.5);
    assert.equal(quest.status, 'completed_partial');
  });

  it('falha entrega 0 G, sem artefato/skills e adiciona +1 carga (+25%) na Pressão inicial do Boss', () => {
    const save = createInitialRunState('Lucas', 'protag-m-a', 99);
    const [npcA, npcB] = save.activeNpcIds;

    const failA = applyQuestOutcome(save, npcA, 'failed');
    assert.equal(failA.goldGained, 0);
    assert.equal(failA.primaryArtifact, null);
    assert.equal(failA.bossChargeAdded, true);
    assert.equal(save.player.gold, STARTER_GOLD);
    assert.equal(getFailedQuestsCount(save), 1);

    applyQuestOutcome(save, npcB, 'failed');
    assert.equal(getFailedQuestsCount(save), 2);

    const combat = createInitialCombatState(save.player, getFailedQuestsCount(save));
    assert.equal(combat.bossFailedCharges, 2);
    assert.equal(combat.bossLimitGauge, 50); // 2 * 25%
  });

  it('interpola continuamente o multiplicador do Boss para pesos fracionários (0.5, 1.5, 2.5)', () => {
    assert.equal(getContinuousBossPowerMultiplier(0), 1.0);
    assert.equal(getContinuousBossPowerMultiplier(0.5), 0.925);
    assert.equal(getContinuousBossPowerMultiplier(1), 0.85);
    assert.equal(getContinuousBossPowerMultiplier(1.5), 0.75);
    assert.equal(getContinuousBossPowerMultiplier(2), 0.65);
    assert.equal(getContinuousBossPowerMultiplier(2.5), 0.6);
    assert.equal(getContinuousBossPowerMultiplier(3), 0.55);
  });
});
