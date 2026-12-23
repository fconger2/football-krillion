"use client";
import { useState } from "react";
import type { Save, Settings } from "@/lib/game/storage";
import { MISS_EMOJI, TIER_ORDER, TIERS } from "@/lib/game/scoring";
import { Button } from "./ui";

export function SettingsPanel({ settings, onChange, onReset }: { settings: Settings; onChange: (s: Settings) => void; onReset: () => void }) {
  const [sure, setSure] = useState(false);
  return (
    <div className="space-y-7">
      <fieldset>
        <legend className="text-lg font-semibold">Practice rarity</legend>
        <p className="mt-1 text-mist">The daily match always uses career records, so scores are comparable.</p>
        <div className="mt-3 space-y-2">
          {([["record", "Career records", "Each answer keeps a fixed tier."], ["crowd", "Crowd picks", "Tiers follow how often an answer gets picked. Simulated for now."]] as const).map(([v, t, d]) => (
            <label key={v} className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 px-4 py-3 ${settings.practiceRarity === v ? "border-pylon bg-turf" : "border-chalk/20"}`}>
              <input type="radio" name="rarity" className="mt-1 size-5 accent-pylon" checked={settings.practiceRarity === v} onChange={() => onChange({ ...settings, practiceRarity: v })} />
              <span><span className="font-semibold">{t}</span><span className="block text-mist">{d}</span></span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 text-lg font-semibold">Vibration
        <input type="checkbox" className="size-6 accent-pylon" checked={settings.haptics} onChange={(e) => onChange({ ...settings, haptics: e.target.checked })} />
      </label>
      <div className="border-t border-chalk/15 pt-4">
        {sure ? (
          <div className="flex flex-wrap items-center gap-3"><p className="w-full">Erase your streak, scores and today’s result from this device? This can’t be undone.</p>
            <Button onClick={onReset}>Erase everything</Button><Button kind="quiet" onClick={() => setSure(false)}>Keep it</Button></div>
        ) : <Button kind="quiet" className="-ml-2" onClick={() => setSure(true)}>Erase my progress</Button>}
      </div>
    </div>
  );
}

export function StatsPanel({ save: { stats } }: { save: Save }) {
  const top = Math.max(1, ...stats.tiers);
  const rows = [...[...TIER_ORDER].reverse().map((t) => ({ k: TIERS[t].label, e: TIERS[t].emoji, c: TIERS[t].color, n: stats.tiers[t] })), { k: "Missed", e: MISS_EMOJI, c: "var(--color-mist)", n: stats.tiers[0] }];
  const cells = [["Matches", stats.played], ["Average", stats.played ? Math.round(stats.totalPoints / stats.played) : 0], ["Best", stats.bestDaily], ["Streak record", stats.bestStreak], ["Practice games", stats.practicePlayed], ["Best practice", stats.bestPractice]];
  return (
    <div>
      <dl className="grid grid-cols-3 gap-y-5">
        {cells.map(([k, v]) => <div key={k} className="flex flex-col-reverse"><dt className="text-sm text-mist">{k}</dt><dd className="font-display text-4xl leading-none font-bold tabular-nums">{v}</dd></div>)}
      </dl>
      <h3 className="mt-8 mb-3 text-xl">Your daily answers by tier</h3>
      {stats.played === 0 ? <p className="text-mist">Finish a daily match to see where your answers land.</p> : (
        <ul className="space-y-2">
          {rows.map((r) => (
            <li key={r.k} className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-3">
              <span>{r.k}</span><span className="h-5 rounded-sm" style={{ width: `${Math.max(1, (r.n / top) * 100)}%`, background: r.c }} /><span className="text-right tabular-nums">{r.n}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
