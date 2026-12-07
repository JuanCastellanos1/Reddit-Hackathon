# Hide the Duck

One scene. Eight hiding spots. One very nosy cat.

[Daily Reddit editions](https://www.reddit.com/r/hide_the_duck_dev/) · [Day 2 · The Laundromat](https://www.reddit.com/r/hide_the_duck_dev/comments/1yeojug/hide_the_duck_day_2_the_laundromat/) · [Day 1 · The Kitchen](https://www.reddit.com/r/hide_the_duck_dev/comments/1ye14hu/hide_the_duck_day_1_the_kitchen/) · [Devvit app listing](https://developers.reddit.com/apps/hide-the-duck)

Open the daily Reddit post, read the cat's clue, and tap a duck badge to pick a hiding spot. Watch the cat walk to and sniff up to two places. After the reveal, you can see where other Reddit players hid their duck.

- One recorded hide per Reddit account per dated round.
- Sound is on by default and starts with your first hide. Tap **Sound on** to mute it.
- A new edition starts at midnight UTC with no final day. The Kitchen, Laundromat, and Campsite rotate, with four search routes cycling for each scene. Older posts keep their original round.

## Play and test

The app uses Node.js 24.18 or newer in the Node 24 line and the official Devvit React starter.

~~~powershell
npm ci
npm run test:unit
npm run test:types
npm run lint
npm run build
npm run preview
~~~

The preview opens at [localhost:4174](http://127.0.0.1:4174) and runs a guest round with a local in-memory store. The Reddit post uses the signed-in Reddit session and Devvit Redis for the official community tally.

To test a build inside Reddit, sign in to the Devvit CLI and upload the app to its playtest installation.

~~~powershell
npx devvit login
npx devvit upload
npx devvit playtest
~~~

Moderators can choose **Publish today's Hide the Duck** in the game subreddit menu to create or open that day's round.

The Devvit Admin Helper App is installed in the test subreddit for hackathon judges.

## Project design

[Capability map](CAPABILITY-MAP.md) · [Implementation plan](tasks/plan.md) · [Art direction and approved ImageGen references](art/ART-DIRECTION.md)

The meow uses an edited CC0 field recording by Joseph Sardin at its original speed. The sniff and both outcome jingles were made for Hide the Duck. [Meow recording and license](https://bigsoundbank.com/meow-cat-3-s1891.html)
