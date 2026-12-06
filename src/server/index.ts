import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { context, createServer, getServerPort, redis } from '@devvit/web/server';
import { createGameApi } from './daily-round/api.ts';
import { createDailyStore } from './daily-round/store.ts';
import { createPublishingRoutes } from './reddit-publishing/routes.ts';

const app = new Hono();
const store = createDailyStore(redis);

app.route('/api', createGameApi(store, () => ({
  roundId: context.postData?.roundId,
  userId: context.userId,
})));
app.route('/internal', createPublishingRoutes(store));

serve({ fetch: app.fetch, createServer, port: getServerPort() });
