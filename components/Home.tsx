"use client";
import { CONFIG, MAX_SCORE } from "@/lib/config";
import { matchNumber } from "@/lib/game/daily";
import { totalScore, type MatchState } from "@/lib/game/engine";
import { liveStreak, type Save } from "@/lib/game/storage";
import { DISCLAIMER } from "./Info";
import { Ball, NextMatch } from "./Result";
import { Button } from "./ui";

export type SheetName = "how" | "settings" | "stats" | "privacy" | "support";

export function Home({ today, save, daily, onDaily, onPractice, onSheet }: {
  /** Empty until the browser has loaded, because the date and the save live there. */
  today: string; save: Save; daily: MatchState | null; onDaily: () => void; onPractice: () => void; onSheet: (s: SheetName) => void;
}) {
  const streak = today ? liveStreak(save.stats, today) : 0;
  const done = daily?.phase === "done";
  const label = done ? "See today’s result" : daily && daily.phase !== "ready" ? `Resume, round ${Math.min(daily.results.length + 1, CONFIG.roundsPerMatch)}` : "Play today’s match";
  return (
    <div className="turf flex min-h-dvh flex-col">
      <Stadium />
      <main className="safe mx-auto w-full max-w-3xl flex-1 pb-8 text-center">
        <h1 className="relative -mt-16 text-6xl drop-shadow-[0_3px_0_rgb(7_40_25)] sm:-mt-24 sm:text-8xl">{CONFIG.appName}</h1>
        <p className="mx-auto mt-3 max-w-md text-xl text-mist">{CONFIG.tagline}</p>
        <div className="mx-auto mt-7 flex max-w-sm flex-col gap-3">
          <Button onClick={onDaily} disabled={!today} className="min-h-16 text-2xl">{label}</Button>
          <Button kind="outline" onClick={onPractice} disabled={!today}>Unlimited practice</Button>
        </div>
        <p className="mt-4 min-h-6 text-mist">
          {today && (done && daily ? <>You scored {totalScore(daily)}. Next match in <strong className="font-semibold text-chalk"><NextMatch /></strong></> : <>Match #{matchNumber(today)}</>)}
        </p>
        <dl className="mx-auto mt-6 grid max-w-md grid-cols-3 rounded-xl bg-bug py-4">
          {[["Streak", streak], ["Best streak", save.stats.bestStreak], [`Best of ${MAX_SCORE}`, save.stats.bestDaily]].map(([k, v]) => (
            <div key={k} className="flex flex-col-reverse px-2"><dt className="text-sm text-mist">{k}</dt><dd className="font-display text-4xl leading-none font-bold tabular-nums">{v}</dd></div>
          ))}
        </dl>
        <nav className="mt-4 flex flex-wrap justify-center gap-x-3" aria-label="More">
          <Button kind="quiet" onClick={() => onSheet("how")}>How scoring works</Button>
          <Button kind="quiet" onClick={() => onSheet("stats")}>Stats</Button>
          <Button kind="quiet" onClick={() => onSheet("settings")}>Settings</Button>
          <Button kind="quiet" onClick={() => onSheet("support")}>Support</Button>
          <Button kind="quiet" onClick={() => onSheet("privacy")}>Privacy</Button>
        </nav>
      </main>
      <footer className="safe safe-bottom bg-turf-deep pt-5"><p className="mx-auto max-w-2xl text-center text-sm leading-relaxed text-mist">{DISCLAIMER}</p></footer>
    </div>
  );
}

/** Night game from behind the kicker: stands, lights, uprights, field running to the horizon. */
function Stadium() {
  const H = 210;
  const yard = [0, 14, 32, 56, 88, 130, 186];
  return (
    <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMin slice" className="block h-[34vh] max-h-96 min-h-60 w-full" aria-hidden>
      <defs>
        <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#06170f" /><stop offset="1" stopColor="#14533a" /></linearGradient>
        <linearGradient id="grass" x2="0" y2="1"><stop stopColor="#2b8a4c" /><stop offset="1" stopColor="#0c3b25" /></linearGradient>
        <linearGradient id="beam" x2="0" y2="1"><stop stopColor="#f4f7f1" stopOpacity=".34" /><stop offset="1" stopColor="#f4f7f1" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width="1200" height="400" fill="url(#sky)" />
      <path d="M0 96Q600 190 1200 96V214H0Z" fill="#0a2418" />
      <path d="M0 138Q600 206 1200 138V214H0Z" fill="#103424" />
      {Array.from({ length: 170 }, (_, i) => {
        const x = (i * 71) % 1200, k = 1 - Math.abs(x - 600) / 600;
        return <circle key={i} cx={x} cy={118 + k * 40 + ((i * 37) % 48) * (1 - k * 0.45)} r="2.3" fill={["#d5ddd7", "#ff6a2b", "#6fb1ff", "#b9cfc0"][i % 4]} opacity=".55" />;
      })}
      {[210, 990].map((x) => (
        <g key={x}>
          <path d={`M${x - 46} 52L${x + 46} 52 ${x < 600 ? 860 : 740} 400 ${x < 600 ? 180 : 60} 400Z`} fill="url(#beam)" />
          <rect x={x - 4} y="60" width="8" height="110" fill="#06170f" /><rect x={x - 50} y="20" width="100" height="44" rx="4" fill="#06170f" />
          {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={x - 38 + (i % 5) * 19} cy={i < 5 ? 32 : 51} r="6.5" fill="#fffbe6" />)}
        </g>
      ))}
      <rect y={H} width="1200" height={400 - H} fill="url(#grass)" />
      {yard.slice(1).map((y, i) => i % 2 === 0 && <rect key={y} y={H + yard[i]} width="1200" height={y - yard[i]} fill="#fff" opacity=".05" />)}
      {yard.map((y, i) => <rect key={y} y={H + y} width="1200" height={1 + i * 0.7} fill="#f4f7f1" opacity=".6" />)}
      {[-1, 1].map((d) => yard.slice(1).map((y, i) => <rect key={`${d}${y}`} x={600 + d * (46 + y * 0.75) - 5 - i} y={H + y - 5 - i} width={10 + i * 2} height={2 + i * 0.5} fill="#f4f7f1" opacity=".7" />))}
      <g fill="none" stroke="#ffd84a" strokeLinecap="round"><path d="M600 214V158" strokeWidth="9" /><path d="M528 44V158H672V44" strokeWidth="7" strokeLinejoin="round" /></g>
      <Ball x={622} y={92} s={1.05} />
    </svg>
  );
}
