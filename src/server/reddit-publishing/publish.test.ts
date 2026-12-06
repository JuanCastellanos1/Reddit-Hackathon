import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildEdition } from '../daily-round/edition.ts';
import { createEditionPublisher, type PostLedger } from './publish.ts';
import { plannedDates, runScheduledEdition } from './schedule.ts';

function ledger(): PostLedger {
  const memory = new Map<string, string>();
  return {
    get: async (key) => memory.get(key),
    set: async (key, value, options) => {
      if (!options?.nx || !memory.has(key)) memory.set(key, value);
    },
  };
}

const id = '2026-12-06';
const loadEdition = async (day: string) => buildEdition(day, id);

void test('the scheduler and a moderator can claim the same date only once', async () => {
  let created = 0;
  let post: string | undefined;
  const publish = createEditionPublisher(ledger(), loadEdition, {
    create: async () => { created++; post = 't3_duck'; return post; },
    recover: async () => post,
  });
  await Promise.all([publish(id), publish(id)]);
  assert.equal(created, 1);
  assert.deepEqual(await publish(id), { state: 'published', postId: 't3_duck' });
});

void test('an uncertain post is recovered without reposting', async () => {
  let created = 0;
  let found = false;
  const publish = createEditionPublisher(ledger(), loadEdition, {
    create: async () => { created++; throw new Error('Connection lost'); },
    recover: async () => found ? 't3_already_created' : undefined,
  });
  assert.deepEqual(await publish(id), { state: 'pending' });
  found = true;
  assert.deepEqual(await publish(id), { state: 'published', postId: 't3_already_created' });
  assert.equal(created, 1);
});

void test('a delayed callback does not publish under a different date', async () => {
  const called: string[] = [];
  const publish = async (day: string) => {
    called.push(day);
    return { state: 'pending' } as const;
  };
  assert.deepEqual(
    await runScheduledEdition(id, new Date('2026-12-07T00:00:30Z'), publish),
    { state: 'missed' },
  );
  assert.deepEqual(called, []);
  assert.deepEqual(plannedDates(new Date('2026-12-06T23:59:59Z')), ['2026-12-07', '2026-12-08']);
});
