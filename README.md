# Hide the Duck

One scene. Eight hiding spots. One very nosy cat.

Open the daily Reddit post, read the cat's clue, and tap a duck badge to pick a hiding spot. The cat checks up to two places. After the reveal, you can see where other Reddit players hid their duck. The kitchen, laundromat, and campsite take turns, and each room has a different cat route when it returns.

- One recorded hide per Reddit account per dated round.
- Sound is optional. Use **Sound off** to turn it on inside the game.
- A new edition starts at midnight UTC. Older posts keep their original round.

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

## Project design

[Capability map](CAPABILITY-MAP.md) · [Implementation plan](tasks/plan.md) · [Art direction and approved ImageGen references](art/ART-DIRECTION.md)
