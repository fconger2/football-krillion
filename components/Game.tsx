"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { CONFIG } from "@/lib/config";
import { source } from "@/lib/data/source";
import type { Prompt, RarityMode } from "@/lib/data/types";
import { dateKeyOf, matchNumber } from "@/lib/game/daily";
import { matchReducer, newMatch, type MatchAction, type MatchState } from "@/lib/game/engine";
import { rateAnswers, type PickCounts } from "@/lib/game/scoring";
import { emptySave, liveStreak, loadSave, recordMatch, writeSave, type Save } from "@/lib/game/storage";
import { setHaptics } from "@/lib/haptics";
import { Home, type SheetName } from "./Home";
import { HowItWorks, Privacy, Support } from "./Info";
import { Match } from "./Match";
import { SettingsPanel, StatsPanel } from "./Panels";
import { Result } from "./Result";
import { Button, Sheet } from "./ui";

interface Session { match: MatchState; prompts: Prompt[]; picks: Record<string, PickCounts> }

async function loadPicks(prompts: Prompt[], rarity: RarityMode): Promise<Record<string, PickCounts>> {
  if (rarity === "record") return {};
  return Object.fromEntries(await Promise.all(prompts.map(async (p) => [p.id, await source.getPickCounts(p.id)] as const)));
}

const TITLES: Record<SheetName, string> = { how: "How scoring works", settings: "Settings", stats: "Your stats", privacy: "Privacy", support: "Support" };

export function Game() {
  const [today, setToday] = useState("");
  const [save, setSave] = useState<Save>(emptySave);
  const [session, setSession] = useState<Session | null>(null);
  const [sheet, setSheet] = useState<SheetName | null>(null);
  const [error, setError] = useState(false);
  const saveRef = useRef(save);
  const sessionRef = useRef(session);
  const busy = useRef(false);

  const commit = useCallback((next: Save) => { saveRef.current = next; setSave(next); writeSave(next); setHaptics(next.settings.haptics); }, []);
  const show = useCallback((next: Session | null) => { sessionRef.current = next; setSession(next); }, []);

  // The date and the save only exist in the browser, so they load after the first paint.
  useEffect(() => {
    const s = loadSave();
    saveRef.current = s; setSave(s); setHaptics(s.settings.haptics);
    const tick = () => setToday(dateKeyOf(Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  /** Every transition goes through here: reduce, persist, and record the result exactly once. */
  const dispatch = useCallback((action: MatchAction) => {
    const cur = sessionRef.current;
    if (!cur) return;
    const match = matchReducer(cur.match, action);
    if (match === cur.match) return;
    show({ ...cur, match });
    const s = saveRef.current;
    const finished = match.phase === "done" && cur.match.phase !== "done";
    const daily = match.mode === "daily";
    if (finished) void source.submitRun(match).catch(() => {});
    if (daily || finished) commit({ ...s, daily: daily ? match : s.daily, stats: finished ? recordMatch(s.stats, match) : s.stats });
  }, [commit, show]);

  const open = useCallback(async (build: () => Promise<Session>) => {
    if (busy.current) return;
    busy.current = true; setError(false);
    try { show(await build()); window.scrollTo(0, 0); } catch { setError(true); } finally { busy.current = false; }
  }, [show]);

  const playDaily = () => open(async () => {
    const dateKey = dateKeyOf(Date.now());
    const saved = saveRef.current.daily;
    if (saved?.dateKey === dateKey) {
      // Falls through to a new board only if an update removed one of the saved prompts.
      const prompts = await source.getPrompts(saved.promptIds).catch(() => null);
      if (prompts) return { match: saved, prompts, picks: await loadPicks(prompts, saved.rarity) };
    }
    const { prompts } = await source.getDailyBoard(dateKey);
    const match = newMatch({ mode: "daily", dateKey, rarity: CONFIG.dailyRarity, promptIds: prompts.map((p) => p.id) });
    return { match, prompts, picks: await loadPicks(prompts, match.rarity) };
  });

  const playPractice = () => open(async () => {
    const s = saveRef.current;
    const rarity = s.settings.practiceRarity;
    const prompts = await source.getPracticeBoard(s.recentPractice);
    const ids = prompts.map((p) => p.id);
    commit({ ...s, recentPractice: [...s.recentPractice.filter((id) => !ids.includes(id)), ...ids].slice(-28) });
    return { match: newMatch({ mode: "practice", dateKey: dateKeyOf(Date.now()), rarity, promptIds: ids }), prompts, picks: await loadPicks(prompts, rarity) };
  });

  const ratingsOf = useCallback((p: Prompt) => rateAnswers(p, session?.match.rarity ?? "record", session?.picks[p.id]), [session?.match.rarity, session?.picks]);
  const goHome = () => { show(null); window.scrollTo(0, 0); };
  const daily = save.daily?.dateKey === today ? save.daily : null;

  return (
    <>
      {!session && <Home today={today} save={save} daily={daily} onDaily={playDaily} onPractice={playPractice} onSheet={setSheet} />}
      {session && session.match.phase !== "done" && (
        <Match match={session.match} prompts={session.prompts} ratingsOf={ratingsOf} dispatch={dispatch} onQuit={goHome} onHelp={() => setSheet("how")}
          title={session.match.mode === "daily" ? `${CONFIG.appName} #${matchNumber(session.match.dateKey)}` : "Practice"} />
      )}
      {session?.match.phase === "done" && (
        <Result key={session.match.promptIds.join()} match={session.match} prompts={session.prompts} ratingsOf={ratingsOf} streak={liveStreak(save.stats, today)} onHome={goHome} onPractice={playPractice} />
      )}
      {sheet && (
        <Sheet title={TITLES[sheet]} onClose={() => setSheet(null)}>
          {sheet === "how" && <HowItWorks />}
          {sheet === "settings" && <SettingsPanel settings={save.settings} onChange={(settings) => commit({ ...saveRef.current, settings })} onReset={() => { commit(emptySave()); setSheet(null); }} />}
          {sheet === "stats" && <StatsPanel save={save} />}
          {sheet === "privacy" && <Privacy />}
          {sheet === "support" && <Support />}
        </Sheet>
      )}
      {error && (
        <Sheet title="Couldn’t load the match" onClose={() => setError(false)}>
          <p className="mb-4 text-lg text-mist">The board didn’t load. Check your connection and try again.</p>
          <Button onClick={() => setError(false)}>OK</Button>
        </Sheet>
      )}
    </>
  );
}
