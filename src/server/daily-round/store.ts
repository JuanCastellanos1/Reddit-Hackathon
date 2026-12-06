import type { HideResult } from '../../shared/daily-round/contracts.ts';
import { buildEdition, hideDuck, type Edition } from './edition.ts';

type RoundTransaction = {
  multi(): Promise<unknown>;
  unwatch(): Promise<unknown>;
  discard(): Promise<unknown>;
  set(key: string, value: string): Promise<unknown>;
  hIncrBy(key: string, field: string, value: number): Promise<unknown>;
  exec(): Promise<unknown>;
};

export type RoundRedis = {
  get(key: string): Promise<string | undefined | null>;
  set(key: string, value: string, options?: { nx: boolean }): Promise<unknown>;
  hGetAll(key: string): Promise<Record<string, string>>;
  watch(key: string): Promise<RoundTransaction>;
};

const launchKey = 'duck:launch';
const editionKey = (id: string) => 'duck:edition:' + id;
const countsKey = (id: string) => 'duck:counts:' + id;
const receiptKey = (id: string, userId: string) => 'duck:hide:' + id + ':' + userId;

function decode<T>(value: string | undefined | null): T | null {
  return value ? (JSON.parse(value) as T) : null;
}

export function createDailyStore(redis: RoundRedis) {
  async function readEdition(id: string): Promise<Edition | null> {
    return decode<Edition>(await redis.get(editionKey(id)));
  }

  async function ensureEdition(id: string): Promise<Edition> {
    const existing = await readEdition(id);
    if (existing) return existing;
    let launch = await redis.get(launchKey);
    if (!launch) {
      await redis.set(launchKey, id, { nx: true });
      launch = await redis.get(launchKey);
      if (!launch) throw new Error('Could not pin the launch date');
    }
    const edition = buildEdition(id, launch);
    await redis.set(editionKey(id), JSON.stringify(edition), { nx: true });
    const saved = await readEdition(id);
    if (!saved) throw new Error('Could not pin the dated edition');
    return saved;
  }

  async function readHide(id: string, userId: string): Promise<HideResult | null> {
    return decode<HideResult>(await redis.get(receiptKey(id, userId)));
  }

  async function recordHide(edition: Edition, userId: string, spotId: string): Promise<HideResult> {
    const choice = hideDuck(edition, spotId);
    const key = receiptKey(edition.id, userId);
    const previous = await readHide(edition.id, userId);
    if (previous) return previous;

    for (let attempt = 0; attempt < 3; attempt++) {
      const transaction = await redis.watch(key);
      let started = false;
      let closed = false;
      try {
        const previous = await readHide(edition.id, userId);
        if (previous) return previous;
        await transaction.multi();
        started = true;
        await transaction.set(key, JSON.stringify(choice));
        await transaction.hIncrBy(countsKey(edition.id), spotId, 1);
        await transaction.exec();
        closed = true;
      } catch (error) {
        const saved = await readHide(edition.id, userId);
        if (saved) return saved;
        if (attempt === 2) throw error;
      } finally {
        if (!closed) await (started ? transaction.discard() : transaction.unwatch()).catch(() => undefined);
      }
      const saved = await readHide(edition.id, userId);
      if (saved) return saved;
    }
    throw new Error('Could not save your hide. Try the same spot again.');
  }

  return {
    readEdition,
    ensureEdition,
    readHide,
    recordHide,
    counts: (id: string) => redis.hGetAll(countsKey(id)),
  };
}

export type DailyStore = ReturnType<typeof createDailyStore>;
