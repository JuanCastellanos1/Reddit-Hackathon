import { Hono } from 'hono';
import { getCookie } from 'hono/cookie';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { createGameApi } from '../src/server/daily-round/api.ts';
import { parseRoundId } from '../src/server/daily-round/edition.ts';
import { memoryRedis } from '../src/server/daily-round/memory-redis.ts';
import { createDailyStore } from '../src/server/daily-round/store.ts';

const app = new Hono();
const store = createDailyStore(memoryRedis());
const dates = ['2026-12-06', '2026-12-07', '2026-12-08'] as const;
for (const date of dates) await store.ensureEdition(date);

app.get('/', (c) => c.redirect('/game.html'));
app.all('/api/*', (c) => {
  const date = parseRoundId(getCookie(c, 'duckPreviewDate'));
  const userId = getCookie(c, 'duckPreviewAccount');
  const roundId = dates.find((validDate) => validDate === date) ?? dates[0];
  const api = new Hono().route('/api', createGameApi(store, () => ({ roundId, userId })));
  return api.fetch(c.req.raw);
});
app.use('*', serveStatic({ root: './dist/client' }));

serve({ fetch: app.fetch, hostname: '127.0.0.1', port: 4174 }, () => {
  console.log('Hide the Duck local preview: http://127.0.0.1:4174');
});
