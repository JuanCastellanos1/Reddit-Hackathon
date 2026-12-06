import { Hono } from 'hono';
import { context, reddit, redis, scheduler, ScheduledActionManager, type TaskRequest } from '@devvit/web/server';
import type { UiResponse } from '@devvit/web/shared';
import { utcRoundId, type Edition } from '../daily-round/edition.ts';
import type { DailyStore } from '../daily-round/store.ts';
import { createEditionPublisher } from './publish.ts';
import { plannedDates, runScheduledEdition } from './schedule.ts';

const titleFor = (edition: Edition) =>
  'Hide the Duck · Day ' + edition.number + ' · ' + edition.scene.title;

async function ensureFutureJobs(now = new Date()) {
  const jobs = await scheduler.listJobs([ScheduledActionManager.USER]);
  for (const roundId of plannedDates(now)) {
    if (jobs.some((job) => job.name === 'publish-duck' && job.data?.roundId === roundId)) continue;
    await scheduler.runJob({ name: 'publish-duck', data: { roundId }, runAt: new Date(roundId + 'T00:00:00Z') });
  }
}

export function createPublishingRoutes(store: DailyStore) {
  const internal = new Hono();
  const publish = createEditionPublisher(redis, store.ensureEdition, {
    async create(edition) {
      const post = await reddit.submitCustomPost({
        title: titleFor(edition),
        entry: 'default',
        postData: { roundId: edition.id, sceneId: edition.scene.id },
      });
      return post.id;
    },
    async recover(edition) {
      const appUser = await reddit.getAppUser();
      const subredditName = context.subredditName ?? (await reddit.getCurrentSubreddit()).name;
      if (!appUser) return;
      const posts = await reddit.getNewPosts({ subredditName, limit: 35 }).all();
      for (const post of posts) {
        if (post.authorId !== appUser.id || post.title !== titleFor(edition)) continue;
        if ((await post.getPostData())?.roundId === edition.id) return post.id;
      }
    },
  });

  internal.post('/triggers/on-app-install', async (c) => {
    const day = utcRoundId(new Date());
    const result = await publish(day);
    await ensureFutureJobs();
    console.log('Hide the Duck installation', day, result.state);
    return c.json({ status: 'success' });
  });

  internal.post('/scheduler/prepare-duck-jobs', async (c) => {
    await ensureFutureJobs();
    return c.json({});
  });

  internal.post('/scheduler/publish-duck', async (c) => {
    const { data } = await c.req.json<TaskRequest<{ roundId: string }>>();
    const result = await runScheduledEdition(data?.roundId, new Date(), publish);
    console.log('Hide the Duck scheduled edition', data?.roundId, result.state);
    await ensureFutureJobs();
    return c.json({});
  });

  internal.post('/menu/publish-duck', async (c) => {
    const day = utcRoundId(new Date());
    const result = await publish(day);
    await ensureFutureJobs().catch((error: unknown) => console.error('Could not prepare daily jobs', error));
    if (result.state === 'published') {
      const postId = result.postId.replace(/^t3_/, '');
      return c.json<UiResponse>({ navigateTo: 'https://www.reddit.com/comments/' + postId + '/' });
    }
    return c.json<UiResponse>({ showToast: 'Today’s post is still awaiting confirmation.' });
  });

  return internal;
}
