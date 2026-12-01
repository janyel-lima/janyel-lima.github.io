import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { MAP_DOORS, MAP_INTERACTABLES } from '../data/mapConfig';
import { ALL_NPC_IDS, NPCS } from '../data/npcs';
import {
  BOSS_REMATCH_DIALOGUES,
  BOSS_RERUN_PRE_BATTLE_LINES,
  NPC_RECOGNITION_GREETINGS,
  OPENING_RERUN_DIALOGUES,
} from '../data/dialogues';
import {
  createEmptyProfileMeta,
  createInitialRunState,
  deserializeProfileMeta,
  deserializeSaveState,
  isPositionBlocked,
  recordBossResultInMeta,
  recordNpcMetInMeta,
  recordRunStartedInMeta,
  serializeProfileMeta,
  serializeSaveState,
} from './gameEngineLogic';

const ALL_UNLOCKED = MAP_DOORS.map((d) => d.id);

test('Stage 7 Collisions: Escritório Esquerdo, Copa Express, and Open Space top wall/plant are strictly sealed', () => {
  // 1) Escritório Esquerdo: parede norte / arandela / estante e vão entre armário e mesa bloqueados
  assert.equal(
    isPositionBlocked(0.12, 0.56, ALL_UNLOCKED).blocked,
    true,
    'North wall/sconce of Escritório Esquerdo must block player',
  );
  assert.equal(
    isPositionBlocked(0.092, 0.64, ALL_UNLOCKED).blocked,
    true,
    'Gap between left cabinet and desk in Escritório Esquerdo must block player',
  );
  assert.equal(
    isPositionBlocked(0.13, 0.68, ALL_UNLOCKED).blocked,
    false,
    'Open floor south of desk in Escritório Esquerdo must remain walkable',
  );

  // 2) Copa Express: parede norte de madeira escura e prateleira bloqueadas
  assert.equal(
    isPositionBlocked(0.81, 0.576, ALL_UNLOCKED).blocked,
    true,
    'Copa Express north dark wood wall must block player',
  );
  assert.equal(
    isPositionBlocked(0.81, 0.596, ALL_UNLOCKED).blocked,
    true,
    'Copa Express upper shelf lip must block player',
  );
  assert.equal(
    isPositionBlocked(0.83, 0.635, ALL_UNLOCKED).blocked,
    false,
    'Copa Express main floor must remain walkable',
  );

  // 3) Open Space topo / parede do Boss / vaso à esquerda da porta do Boss bloqueados
  assert.equal(
    isPositionBlocked(0.30, 0.305, ALL_UNLOCKED).blocked,
    true,
    'Potted plant left of Boss door must block player',
  );
  assert.equal(
    isPositionBlocked(0.48, 0.282, ALL_UNLOCKED).blocked,
    true,
    'Open Space north wall trim below Cantina must block player',
  );
  assert.equal(
    isPositionBlocked(0.33, 0.268, ALL_UNLOCKED).blocked,
    false,
    'Boss room doorway threshold must remain walkable',
  );
  assert.equal(
    isPositionBlocked(0.335, 0.308, ALL_UNLOCKED).blocked,
    false,
    'Open Space corridor immediately below Boss doorway must remain walkable',
  );
  assert.equal(
    isPositionBlocked(0.45, 0.308, ALL_UNLOCKED).blocked,
    false,
    'Open Space north corridor leading east from Boss doorway must remain walkable',
  );

  // 4) Todos os pontos interagíveis e spawns de NPC continuam fora de colisores
  for (const item of MAP_INTERACTABLES) {
    assert.equal(
      isPositionBlocked(item.position.x, item.position.y, ALL_UNLOCKED).blocked,
      false,
      `Interactable ${item.id} (${item.position.x}, ${item.position.y}) must not sit inside a collider`,
    );
  }
  for (const npcId of ALL_NPC_IDS) {
    const npc = NPCS[npcId];
    assert.equal(
      isPositionBlocked(npc.spawnPosition.x, npc.spawnPosition.y, ALL_UNLOCKED).blocked,
      false,
      `NPC ${npcId} spawn must not sit inside a collider`,
    );
  }
});

test('Stage 7 Dialogues: all 8 NPCs have stranger/rerun/known recognition & Boss has Rematch + Rerun scripts', () => {
  for (const npcId of ALL_NPC_IDS) {
    const rec = NPC_RECOGNITION_GREETINGS[npcId];
    assert.ok(rec, `Missing recognition pack for ${npcId}`);
    assert.ok(rec.strangerFirstTime.text.length > 25, `${npcId} strangerFirstTime too short`);
    assert.ok(rec.returningRerun.text.length > 25, `${npcId} returningRerun too short`);
    assert.ok(rec.knownSameRunActive.length > 20, `${npcId} knownSameRunActive too short`);
    assert.ok(rec.knownSameRunDone.length > 20, `${npcId} knownSameRunDone too short`);
    assert.notEqual(rec.strangerFirstTime.text, rec.returningRerun.text);
  }

  for (const outcome of ['victory', 'defeat', 'neutral'] as const) {
    assert.ok(
      OPENING_RERUN_DIALOGUES[outcome].length >= 2,
      `Rerun opening for ${outcome} must have at least 2 lines`,
    );
    assert.ok(
      BOSS_RERUN_PRE_BATTLE_LINES[outcome].text.length > 30,
      `Boss rerun pre-battle line for ${outcome} must be populated`,
    );
  }

  assert.ok(BOSS_REMATCH_DIALOGUES.secondAttempt.length >= 2);
  assert.ok(BOSS_REMATCH_DIALOGUES.repeatAttempt.length >= 2);
  assert.notEqual(
    BOSS_REMATCH_DIALOGUES.secondAttempt[0].text,
    BOSS_REMATCH_DIALOGUES.repeatAttempt[0].text,
  );
});

test('Stage 7 Profile Meta & Save Persistence: tracks runs, known NPCs, rematch attempts, and legacy save backfill', () => {
  let meta = createEmptyProfileMeta();
  assert.equal(meta.totalRunsStarted, 0);
  assert.deepEqual(meta.knownNpcIds, []);

  meta = recordRunStartedInMeta(meta);
  meta = recordNpcMetInMeta(meta, 'kael');
  meta = recordNpcMetInMeta(meta, 'kael'); // dedup
  meta = recordNpcMetInMeta(meta, 'bia');
  meta = recordBossResultInMeta(meta, false, 1.5);
  meta = recordBossResultInMeta(meta, true, 2.8);

  const restoredMeta = deserializeProfileMeta(serializeProfileMeta(meta));
  assert.equal(restoredMeta.totalRunsStarted, 1);
  assert.equal(restoredMeta.totalDefeats, 1);
  assert.equal(restoredMeta.totalVictories, 1);
  assert.equal(restoredMeta.lastRunOutcome, 'victory');
  assert.equal(restoredMeta.bestArtifactWeight, 2.8);
  assert.deepEqual(restoredMeta.knownNpcIds, ['kael', 'bia']);

  const run = createInitialRunState('Ibraham', 'protag-m-b', 4242);
  run.isRerun = true;
  run.previousRunOutcome = 'defeat';
  run.bossAttemptsInRun = 2;
  run.metNpcIds = ['kael'];
  run.knownNpcIdsAtRunStart = ['kael', 'bia'];

  const roundTrip = deserializeSaveState(serializeSaveState(run));
  assert.ok(roundTrip);
  assert.equal(roundTrip.isRerun, true);
  assert.equal(roundTrip.previousRunOutcome, 'defeat');
  assert.equal(roundTrip.bossAttemptsInRun, 2);
  assert.deepEqual(roundTrip.metNpcIds, ['kael']);
  assert.deepEqual(roundTrip.knownNpcIdsAtRunStart, ['kael', 'bia']);

  // Legacy save backfill without stage 7 fields
  const rawObj = JSON.parse(serializeSaveState(run));
  delete rawObj.metNpcIds;
  delete rawObj.knownNpcIdsAtRunStart;
  delete rawObj.bossAttemptsInRun;
  delete rawObj.isRerun;
  const legacyRestored = deserializeSaveState(JSON.stringify(rawObj));
  assert.ok(legacyRestored);
  assert.deepEqual(legacyRestored.metNpcIds, []);
  assert.deepEqual(legacyRestored.knownNpcIdsAtRunStart, []);
  assert.equal(legacyRestored.bossAttemptsInRun, 0);
  assert.equal(legacyRestored.isRerun, false);
});

test('Stage 7 UI Hygiene: zero visible "Cross-Talk" strings in RPG UI components', () => {
  const rpgDir = path.resolve(process.cwd(), 'src/components/rpg');
  const files = fs.readdirSync(rpgDir).filter((f) => f.endsWith('.vue'));
  for (const file of files) {
    const content = fs.readFileSync(path.join(rpgDir, file), 'utf8');
    assert.equal(
      /cross-talk/i.test(content),
      false,
      `${file} must not contain user-facing "Cross-Talk" text`,
    );
  }
});
