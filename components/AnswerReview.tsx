import type { Prompt } from "@/lib/data/types";
import type { RoundResult } from "@/lib/game/engine";
import { TIER_ORDER, TIERS, type Ratings } from "@/lib/game/scoring";

/** Every accepted answer, rarest first, with the player's own pick marked. */
export function AnswerReview({ prompt, result, ratings }: { prompt: Prompt; result: RoundResult; ratings: Ratings }) {
  const groups = [...TIER_ORDER].reverse().map((t) => ({ t, list: prompt.answers.filter((a) => ratings[a.id].tier === t).sort((a, b) => ratings[b.id].points - ratings[a.id].points) })).filter((g) => g.list.length);
  return (
    <div className="space-y-5">
      {groups.map(({ t, list }) => (
        <section key={t}>
          <h3 className="flex items-center gap-2 text-lg">
            <span className="grid h-6 w-3 rounded" style={{ background: TIERS[t].color }} aria-hidden />
            {TIERS[t].label}
            <span className="font-sans text-sm font-medium text-mist">{list.length}</span>
          </h3>
          <ul className="mt-1.5 sm:columns-2 sm:gap-6">
            {list.map((a) => {
              const mine = a.id === result.answerId;
              return (
                <li key={a.id} className={`flex break-inside-avoid gap-3 py-1 leading-snug ${mine ? "-mx-2 rounded-md bg-chalk px-2 text-bug" : ""}`}>
                  <span className="font-display w-8 shrink-0 text-right text-lg leading-snug font-bold tabular-nums" style={mine ? undefined : { color: TIERS[t].color }}>{ratings[a.id].points}</span>
                  <span className="min-w-0 font-semibold">{a.name}{mine && " (you)"}
                    {a.note && <span className={`block text-sm font-medium ${mine ? "text-bug/75" : "text-mist"}`}>{a.note}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
