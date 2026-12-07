import assert from 'node:assert/strict';
import { test } from 'node:test';
import { scenes } from '../../shared/scene-catalog/catalog.ts';
import { buildEdition, hideDuck, parseRoundId, shiftRoundId, utcRoundId } from './edition.ts';

const start = '2026-12-06';

void test('each scene has eight distinct spots that can carry separate touch targets', () => {
  assert.deepEqual(scenes.map(({ id }) => id), ['kitchen', 'laundromat', 'campsite']);
  for (const scene of scenes) {
    assert.equal(new Set(scene.spots.map(({ id }) => id)).size, 8);
    for (const spot of scene.spots) {
      assert.ok(spot.x > 0.07 && spot.x < 0.93);
      assert.ok(spot.y > 0.06 && spot.y < 0.94);
      for (const other of scene.spots) {
        if (spot.id === other.id) continue;
        const xDistance = Math.abs(spot.x - other.x) * 288;
        const yDistance = Math.abs(spot.y - other.y) * 360;
        assert.ok(xDistance >= 44 || yDistance >= 44, scene.id + ': ' + spot.id + ' ' + other.id);
      }
    }
  }
});

void test('rounds cycle through three scenes and four different routes per scene', () => {
  const rounds = Array.from({ length: 13 }, (_, i) =>
    buildEdition('2026-12-' + String(i + 6).padStart(2, '0'), start),
  );
  assert.deepEqual(rounds.slice(0, 5).map(({ scene }) => scene.id), [
    'kitchen', 'laundromat', 'campsite', 'kitchen', 'laundromat',
  ]);
  assert.deepEqual(rounds[0]?.search, ['breadbox', 'fruit-bowl']);
  assert.deepEqual(rounds[3]?.search, ['cereal-carton', 'potted-plant']);
  assert.deepEqual(rounds[12]?.search, rounds[0]?.search);
  for (const scene of scenes) {
    const editions = rounds.slice(0, 12).filter((round) => round.scene.id === scene.id);
    assert.equal(new Set(editions.map(({ search }) => [...search].sort().join(','))).size, 4);
    assert.deepEqual(new Set(editions.flatMap(({ search }) => search)), new Set(scene.spots.map(({ id }) => id)));
  }
});

void test('daily editions keep rotating across years and change routes when a scene returns', () => {
  let previous: ReturnType<typeof buildEdition> | undefined;
  const lastSearch = new Map<string, string>();
  for (let day = 0; day < 1100; day++) {
    const edition = buildEdition(shiftRoundId(start, day), start);
    const search = [...edition.search].sort().join(',');
    assert.equal(edition.number, day + 1);
    assert.notEqual(edition.scene.id, previous?.scene.id);
    assert.notEqual(search, lastSearch.get(edition.scene.id));
    lastSearch.set(edition.scene.id, search);
    previous = edition;
  }
});

void test('a dated round changes only at midnight UTC and rejects invalid dates', () => {
  assert.equal(utcRoundId(new Date('2026-12-06T23:59:59Z')), '2026-12-06');
  assert.equal(utcRoundId(new Date('2026-12-07T00:00:00Z')), '2026-12-07');
  assert.equal(parseRoundId('2026-02-30'), null);
  assert.equal(parseRoundId('2026-12-06T00:00:00Z'), null);
  assert.throws(() => buildEdition('2026-12-05', start));
});

void test('the cat stops after catching the duck and visits both spots on escape', () => {
  const edition = buildEdition(start, start);
  assert.deepEqual(hideDuck(edition, 'breadbox'), {
    spotId: 'breadbox', checkedSpotIds: ['breadbox'], outcome: 'caught',
  });
  assert.deepEqual(hideDuck(edition, 'fruit-bowl'), {
    spotId: 'fruit-bowl', checkedSpotIds: ['breadbox', 'fruit-bowl'], outcome: 'caught',
  });
  assert.deepEqual(hideDuck(edition, 'potted-plant'), {
    spotId: 'potted-plant', checkedSpotIds: ['breadbox', 'fruit-bowl'], outcome: 'escaped',
  });
  assert.throws(() => hideDuck(edition, 'dryer'));
});
