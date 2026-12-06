import { randomUUID } from 'node:crypto';
import type { Edition } from '../daily-round/edition.ts';

export type PostLedger = {
  get(key: string): Promise<string | undefined | null>;
  set(key: string, value: string, options?: { nx: boolean }): Promise<unknown>;
};

type PostGateway = {
  create(edition: Edition): Promise<string>;
  recover(edition: Edition): Promise<string | undefined>;
};

export type Publication = { state: 'published'; postId: string } | { state: 'pending' };

export function createEditionPublisher(
  ledger: PostLedger,
  loadEdition: (id: string) => Promise<Edition>,
  gateway: PostGateway,
) {
  return async (id: string): Promise<Publication> => {
    const key = 'duck:post:' + id;
    const edition = await loadEdition(id);
    const reservation = 'pending:' + randomUUID();
    let state = await ledger.get(key);
    if (!state) {
      await ledger.set(key, reservation, { nx: true });
      state = await ledger.get(key);
    }
    if (state?.startsWith('posted:')) {
      return { state: 'published', postId: state.slice('posted:'.length) };
    }
    let postId: string | undefined;
    if (state === reservation) {
      try {
        postId = await gateway.create(edition);
      } catch (error) {
        console.error('Unconfirmed post for duck edition', id, error instanceof Error ? error.message : 'unknown error');
      }
    }
    postId ??= await gateway.recover(edition);
    if (!postId) return { state: 'pending' };
    await ledger.set(key, 'posted:' + postId);
    return { state: 'published', postId };
  };
}
