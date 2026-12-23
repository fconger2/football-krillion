# Football Krillion

A daily NFL trivia game where obscure correct answers beat obvious ones. Seven prompts, 30 seconds each,
the same board for everyone each UTC day. Next.js, TypeScript and Tailwind; no server, no API keys.

## Run it

Needs Node 22 or newer.

```bash
npm install
```
```bash
npm run dev
```

| Command | Does |
|---|---|
| `npm test` | Rules, matching and dataset checks |
| `npm run build` | Static site in `out/`, ready for any host |
| `npm run single` | The whole game as one file, `dist/football-krillion.html` |
| `npm run data` | Rebuilds the computed prompts from nflverse (Python 3, no packages) |

iOS: see [docs/APP_STORE.md](docs/APP_STORE.md). Going online: see [docs/API.md](docs/API.md).

## Where things are

- `lib/config.ts`: name, timer, epoch, rarity mode, typo tolerance
- `lib/game/`: pure game logic with no React in it (matching, scoring, daily seed, match state, streaks)
- `lib/data/`: prompts, nicknames, and `source.ts`, the one interface the UI reads data through
- `components/`: screens, including `PlayAnimation.tsx`, the pass thrown after every answer

## Scoring

Points follow each answer's rarity: 10–20 household, 25–45 familiar, 50–70 solid, 75–95 deep cut, rising answer by answer.
Exactly one answer per prompt is the One in a Krillion, worth 100. Bands live in `lib/game/scoring.ts`.

## Content

- `lib/data/generated.json` is computed from [nflverse](https://github.com/nflverse) records (CC BY 4.0). Don't edit it;
  change `scripts/build-data.py`. Tiers rank career records, with household names capped so they are never "obscure".
- `lib/data/curated.ts` is written by hand: Super Bowls, awards, stadiums, teams, halftime shows.
  Super Bowl lists are tested against game records from 1999 on. Older entries and the award lists are not machine-checked.

Each season: run `python3 scripts/build-data.py --through 2026` after it ends, delete `.data-cache` first, and update the
year ranges in `curated.ts`. Changing the set of prompts reshuffles future daily boards, so release it between matches.

## Disclaimer

An independent fan game, not affiliated with the NFL, its teams or players, any college, or Krillion.
