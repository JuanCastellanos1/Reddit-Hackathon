# Hide the Duck

One scene. Eight hiding spots. One very nosy cat.

[Daily Reddit editions](https://www.reddit.com/r/hide_the_duck_dev/) · [Day 2 · The Laundromat](https://www.reddit.com/r/hide_the_duck_dev/comments/1yeojug/hide_the_duck_day_2_the_laundromat/) · [Day 1 · The Kitchen](https://www.reddit.com/r/hide_the_duck_dev/comments/1ye14hu/hide_the_duck_day_1_the_kitchen/) · [Devvit app listing](https://developers.reddit.com/apps/hide-the-duck)

Open the daily Reddit post, read the cat's clue, and tap a duck badge to pick a hiding spot. The cat checks up to two places. After the reveal, you can see where other Reddit players hid their duck. The kitchen, laundromat, and campsite take turns, and each room has a different cat route when it returns.

- One recorded hide per Reddit account per dated round.
- Tap **Sound off** inside the game to hear the cat meow and sniff. A different jingle plays for each outcome.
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

The Devvit Admin Helper App is installed in the test subreddit for hackathon judges.

## Project design

[Capability map](CAPABILITY-MAP.md) · [Implementation plan](tasks/plan.md) · [Art direction and approved ImageGen references](art/ART-DIRECTION.md)

The meow uses an edited CC0 recording by George Miquilena. The sniff and both outcome jingles were made for Hide the Duck. [Meow recording and license](https://commons.wikimedia.org/wiki/File:Maullido_de_gata_hembra_joven.ogg)
