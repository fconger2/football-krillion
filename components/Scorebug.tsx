import { roundIndex, totalScore, type MatchState } from "@/lib/game/engine";
import { TIERS } from "@/lib/game/scoring";

/** Broadcast score strip: title, seven round pips, running score. */
export function Scorebug({ match, title, onQuit }: { match: MatchState; title: string; onQuit: () => void }) {
  const current = roundIndex(match);
  return (
    <header className="safe safe-top bg-bug pb-3">
      <div className="mx-auto flex max-w-2xl items-center gap-3">
        <button type="button" onClick={onQuit} aria-label="Leave match" className="-ml-2 grid size-11 shrink-0 place-items-center rounded-lg text-2xl text-mist hover:text-chalk">‹</button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-mist">{title}</p>
          <ol className="mt-1.5 flex gap-1.5" aria-label="Rounds">
            {match.promptIds.map((id, i) => {
              const r = match.results[i];
              const label = r ? (r.tier ? `${TIERS[r.tier].label}, ${r.points} points` : "missed") : i === current ? "current" : "to come";
              return (
                <li key={id} aria-label={`Round ${i + 1}: ${label}`} aria-current={i === current ? "step" : undefined}
                  className={`font-display grid h-7 max-w-11 flex-1 place-items-center rounded text-sm font-bold ${r?.tier ? "text-bug" : r ? "bg-chalk/10 text-mist line-through" : i === current ? "bg-chalk text-bug" : "border border-chalk/30 text-mist"}`}
                  style={r?.tier ? { background: TIERS[r.tier].color } : undefined}>
                  {i + 1}
                </li>
              );
            })}
          </ol>
        </div>
        <p className="font-display shrink-0 text-right text-4xl leading-none font-bold tabular-nums" aria-label={`Score ${totalScore(match)}`}>{totalScore(match)}</p>
      </div>
    </header>
  );
}
