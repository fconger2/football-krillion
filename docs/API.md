# Data and API contract

The UI reads all content through `GameDataSource` in `lib/data/source.ts`. To go online, write a second
implementation that calls the endpoints below and change the exported `source`. No component changes are needed.
Tables are in `db/schema.sql`; TypeScript shapes are in `lib/data/types.ts`. None of these endpoints exist yet.
`answers` is ordered most obvious first, and exactly one answer has `tier: 5`: order and tier together set the points.

| `GameDataSource` | Endpoint | Returns |
|---|---|---|
| `getDailyBoard(dateKey)` | `GET /v1/daily/2026-12-23` | `Board` |
| `getPracticeBoard(avoid)` | `POST /v1/practice` `{ "avoid": ["sb-mvp"] }` | `Prompt[]` |
| `getPrompts(ids)` | `GET /v1/prompts?ids=sb-mvp,dpoy` | `Prompt[]`, 404 if any is gone |
| `getPickCounts(promptId)` | `GET /v1/prompts/sb-mvp/picks` | `{ "von-miller": 412 }` |
| `submitRun(run)` | `POST /v1/runs` | 204 |

```json
{ "id": "sb-mvp", "category": "Super Bowl", "answerKind": "player", "text": "Super Bowl MVPs (I–LX)",
  "answers": [{ "id": "von-miller", "name": "Von Miller", "tier": 2, "aliases": [], "note": "optional" }] }
```

## Before adding a leaderboard

Answers ship inside the app, so a determined player can read them and local scores can be edited. That is fine for
a solo game and not for a ranked one. For rankings, serve prompts without answers and judge on the server:

- `POST /v1/runs/:id/rounds/:n/open` returns the prompt and starts the server clock.
- `POST /v1/runs/:id/rounds/:n/guess` `{ "input": "..." }` returns `match`, `ambiguous` or `none`. Reuse `matchAnswer`; it is pure.

## Party rooms

Tables `rooms` and `room_answers`. Over a WebSocket: client sends `join`, `start`, `guess`; server sends `state`
`{ state, round, roundEndsAt, scores }`. `matchReducer` already works from absolute deadlines, which is what a shared clock needs.
