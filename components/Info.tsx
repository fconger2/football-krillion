import { CONFIG } from "@/lib/config";
import { TIER_ORDER, TIERS } from "@/lib/game/scoring";

export const DISCLAIMER = `${CONFIG.appName} is an independent fan-made game. It is not affiliated with, endorsed by or sponsored by the NFL, its teams or players, any college, the Heisman Trust, or Krillion. Names are used only to identify them.`;

export function HowItWorks() {
  return (
    <div className="space-y-5 text-lg leading-snug">
      <p>Every prompt has a fixed list of correct answers. The rarer yours is, the more you score, right down to the point. Exactly one answer per prompt is the One in a Krillion.</p>
      <ul className="overflow-hidden rounded-xl">
        {[...TIER_ORDER].reverse().map((t) => (
          <li key={t} className="flex items-center gap-4 px-4 py-2.5 text-bug" style={{ background: TIERS[t].color }}>
            <span className="font-display w-20 shrink-0 text-3xl leading-none font-bold tabular-nums">{t === 5 ? 100 : `${TIERS[t].min}–${TIERS[t].max}`}</span>
            <span className="min-w-0"><strong className="font-semibold">{TIERS[t].label}</strong><span className="block text-base">{TIERS[t].blurb}</span></span>
            <span className="ml-auto text-2xl" aria-hidden>{TIERS[t].emoji}</span>
          </li>
        ))}
      </ul>
      <ul className="list-disc space-y-2 pl-5 text-mist marker:text-pylon">
        <li>You have {CONFIG.secondsPerRound} seconds. Guess as often as you like, but your first correct answer locks.</li>
        <li>Last names, common nicknames and small typos are fine. If two answers share a name, you’ll be asked for more.</li>
        <li>A correct answer still in the box when time runs out counts.</li>
        <li>A new daily match starts at midnight UTC, the same for everyone. Finish one every day to build a streak.</li>
        <li>Rarity comes from career records. Practice can switch to crowd rarity, which currently uses simulated pick rates, not real players’ picks.</li>
      </ul>
      <p className="text-base text-mist">{DISCLAIMER}</p>
    </div>
  );
}

export function Privacy() {
  return (
    <div className="space-y-4 text-lg leading-snug text-mist">
      <p>{CONFIG.appName} does not collect personal data. There are no accounts, ads, analytics or trackers.</p>
      <p>Your progress, streak, scores and settings are stored only on your device. Deleting the app or clearing your browser’s site data removes them.</p>
      <p>When you share a result, the text goes only to the app or person you choose.</p>
      <p>If you play in a browser, the website’s host may keep standard server logs, as with any website.</p>
      {CONFIG.supportEmail && <p>Questions: <a className="text-chalk underline" href={`mailto:${CONFIG.supportEmail}`}>{CONFIG.supportEmail}</a></p>}
    </div>
  );
}

export function Support() {
  return (
    <div className="space-y-4 text-lg leading-snug text-mist">
      <p>Think a correct answer was rejected? Every list covers a fixed period, shown in the prompt. Anything that happened after it doesn’t count yet.</p>
      <p>Lost a streak? Matches run on UTC dates, so the day may change in your evening or morning.</p>
      {CONFIG.supportEmail && <p>Contact: <a className="text-chalk underline" href={`mailto:${CONFIG.supportEmail}`}>{CONFIG.supportEmail}</a></p>}
      <p>Player and game records: nflverse, used under CC BY 4.0, with corrections and hand-curated additions.</p>
      <p>{DISCLAIMER}</p>
    </div>
  );
}
