# Hide the Duck Devpost entry

## Project details

**Project name** · Hide the Duck

**Tagline** · One duck, eight hiding spots, one very nosy cat.

**Category** · Best Daily Game

## Project story

### Inspiration

We wanted a daily game that a Reddit reader could understand and play in one tap. Hide the Duck turns that tap into a small joke and gives everyone the same scene to talk about.

### What it does

A daily Reddit Interactive Post opens one illustrated scene. Read the cat’s clue and tap one of eight marked objects to hide a rubber duck. The cat searches up to two places and the scene plays a short reaction. Then you see where other Reddit players hid. The kitchen, laundromat, and campsite rotate, with a different search route each time a scene returns.

### How we built it

Hide the Duck uses Devvit Web, React, TypeScript, Hono, and Redis. Each post pins its own date, scene, and search route. The player’s first hide is recorded once, and the game restores it on reload. The Devvit Scheduler creates a new edition every day. We used ImageGen for the gouache scene references and production artwork, with separate animated duck and cat sprites. Sound is on by default, with a recorded meow, a double sniff at each stop, and different jingles for the two outcomes.

### What we verified

The scheduler published the Laundromat after the Kitchen. The older post still restores the original hide and community tally. We also checked all eight markers in each scene at narrow phone widths and tested keyboard play, reduced motion, and guest play.

## Submission links

- [Playable Reddit demo · Day 2, The Laundromat](https://www.reddit.com/r/hide_the_duck_dev/comments/1yeojug/hide_the_duck_day_2_the_laundromat/)
- [Archive demo · Day 1, The Kitchen](https://www.reddit.com/r/hide_the_duck_dev/comments/1ye14hu/hide_the_duck_day_1_the_kitchen/)
- [Devvit app listing](https://developers.reddit.com/apps/hide-the-duck)
- [Test subreddit](https://www.reddit.com/r/hide_the_duck_dev/)
- [GitHub source and instructions](https://github.com/JuanCastellanos1/Reddit-Hackathon)

The test subreddit is public and the Devvit Admin Helper App is installed for judges.
