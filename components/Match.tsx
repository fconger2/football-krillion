"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type Dispatch, type FormEvent } from "react";
import { CONFIG } from "@/lib/config";
import type { Prompt } from "@/lib/data/types";
import { roundIndex, type MatchAction, type MatchState } from "@/lib/game/engine";
import { matchAnswer } from "@/lib/game/match";
import { TIERS, type Ratings } from "@/lib/game/scoring";
import { buzz } from "@/lib/haptics";
import { AnswerReview } from "./AnswerReview";
import { CountdownRing } from "./CountdownRing";
import { PlayAnimation, playLength } from "./PlayAnimation";
import { Scorebug } from "./Scorebug";
import { Button } from "./ui";

interface Props {
  match: MatchState;
  prompts: Prompt[];
  title: string;
  ratingsOf: (p: Prompt) => Ratings;
  dispatch: Dispatch<MatchAction>;
  onQuit: () => void;
  onHelp: () => void;
}

export function Match({ match, prompts, title, ratingsOf, dispatch, onQuit, onHelp }: Props) {
  const i = roundIndex(match);
  return (
    <div className="turf flex min-h-dvh flex-col">
      <Scorebug match={match} title={title} onQuit={onQuit} />
      <main className="safe safe-bottom mx-auto flex w-full max-w-2xl flex-1 flex-col pt-5">
        {match.phase === "ready" && <Ready daily={match.mode === "daily"} onStart={() => dispatch({ type: "start", now: Date.now() })} onHelp={onHelp} />}
        {match.phase === "playing" && <Playing key={i} match={match} prompt={prompts[i]} ratings={ratingsOf(prompts[i])} dispatch={dispatch} />}
        {match.phase === "reveal" && <Reveal key={i} match={match} prompt={prompts[i]} ratings={ratingsOf(prompts[i])} dispatch={dispatch} />}
      </main>
    </div>
  );
}

function Ready({ daily, onStart, onHelp }: { daily: boolean; onStart: () => void; onHelp: () => void }) {
  return (
    <div className="my-auto py-8">
      <h1 className="text-5xl sm:text-6xl">{CONFIG.roundsPerMatch} prompts, {CONFIG.secondsPerRound} seconds each</h1>
      <p className="mt-4 max-w-md text-lg text-mist">
        Any correct answer scores. The less obvious it is, the more it’s worth. Your first correct answer locks in, so think before you hit enter.
      </p>
      {daily && <p className="mt-3 max-w-md text-lg text-mist">Everyone gets this board today, and you get one shot at it. The clock keeps running if you leave.</p>}
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Button onClick={onStart} autoFocus>Start the clock</Button>
        <Button kind="quiet" onClick={onHelp}>How scoring works</Button>
      </div>
    </div>
  );
}

/** Word joiners stop "1999–2025" from breaking across lines. */
const keepYears = (s: string): string => s.replace(/([\dIVXL])–([\dIVXL])/g, "$1\u2060–\u2060$2");

function PromptHead({ prompt, small }: { prompt: Prompt; small?: boolean }) {
  return (
    <>
      <p className="text-base font-semibold text-t3">{prompt.category}</p>
      <h1 className={small ? "mt-1 text-2xl" : "mt-1 text-4xl sm:text-5xl"}>{keepYears(prompt.text)}</h1>
    </>
  );
}

function Playing({ match, prompt, ratings, dispatch }: { match: MatchState; prompt: Prompt; ratings: Ratings; dispatch: Dispatch<MatchAction> }) {
  const [text, setText] = useState("");
  const [note, setNote] = useState({ n: 0, msg: "" });
  const input = useRef<HTMLInputElement>(null);
  const deadline = match.deadline ?? 0;
  // Layout effect keeps focus inside the tap that started the round, which iOS needs to open the keyboard.
  useLayoutEffect(() => { input.current?.focus(); }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const typed = text.trim();
    if (!typed) return;
    const r = matchAnswer(prompt, typed);
    if (r.type === "match") {
      buzz("hit");
      dispatch({ type: "lock", answerId: r.answer.id, ...ratings[r.answer.id], now: Date.now() });
      return;
    }
    input.current?.focus();
    if (r.type === "ambiguous") {
      setNote((s) => ({ n: s.n + 1, msg: `More than one answer fits “${typed}”. Add the full name.` }));
      return;
    }
    buzz("miss");
    if (!match.tries.includes(typed)) dispatch({ type: "miss", input: typed });
    setNote((s) => ({ n: s.n + 1, msg: `“${typed}” isn’t on the list. Keep going.` }));
    setText("");
  };
  // Buzzer beater: a correct answer already typed when the clock hits zero still counts.
  const expire = useCallback(() => {
    const r = matchAnswer(prompt, text);
    if (r.type === "match" && Date.now() - deadline < 1500) dispatch({ type: "lock", answerId: r.answer.id, ...ratings[r.answer.id], now: deadline });
    else dispatch({ type: "timeout" });
  }, [prompt, text, ratings, deadline, dispatch]);

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-5">
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1"><PromptHead prompt={prompt} /></div>
        <CountdownRing deadline={deadline} seconds={CONFIG.secondsPerRound} onExpire={expire} />
      </div>
      {prompt.hint && <p className="-mt-2 text-mist">{prompt.hint}</p>}
      <div key={note.n} className={`flex gap-2 ${note.n ? "nudge" : ""}`}>
        <NameInput inputRef={input} value={text} onChange={setText} kind={prompt.answerKind} />
        <Button type="submit" className="min-h-14">Lock in</Button>
      </div>
      <p role="status" className="min-h-6 font-semibold break-words text-t3">{note.msg}</p>
      {match.tries.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Tried">
          {match.tries.map((t) => <li key={t} className="max-w-full truncate rounded bg-bug/60 px-2.5 py-1 text-mist line-through">{t}</li>)}
        </ul>
      )}
      <Button kind="quiet" className="self-start" onClick={() => dispatch({ type: "timeout" })}>Pass for 0 points</Button>
    </form>
  );
}

const PLACEHOLDER: Record<Prompt["answerKind"], string> = {
  player: "Player name", coach: "Coach name", team: "Team name", college: "College name", stadium: "Stadium name", country: "Country name", performer: "Artist or band",
};

function NameInput({ inputRef, value, onChange, kind }: { inputRef: React.RefObject<HTMLInputElement | null>; value: string; onChange: (s: string) => void; kind: Prompt["answerKind"] }) {
  return (
    <input
      ref={inputRef} value={value} onChange={(e) => onChange(e.target.value)} aria-label={PLACEHOLDER[kind]} placeholder={PLACEHOLDER[kind]}
      type="text" name="answer" maxLength={60} autoComplete="off" autoCorrect="off" autoCapitalize="words" spellCheck={false} enterKeyHint="done"
      className="min-h-14 min-w-0 flex-1 rounded-lg bg-chalk px-4 text-xl font-semibold text-bug placeholder:text-bug/50"
    />
  );
}

function Reveal({ match, prompt, ratings, dispatch }: { match: MatchState; prompt: Prompt; ratings: Ratings; dispatch: Dispatch<MatchAction> }) {
  const result = match.results[match.results.length - 1];
  const answer = prompt.answers.find((a) => a.id === result.answerId);
  const last = match.results.length === match.promptIds.length;
  const next = useRef<HTMLButtonElement>(null);
  // Short delay so a double-tapped Enter cannot skip the reveal.
  useEffect(() => {
    window.scrollTo(0, 0);
    const id = window.setTimeout(() => next.current?.focus({ preventScroll: true }), 600);
    return () => window.clearTimeout(id);
  }, []);
  const best = prompt.answers.filter((a) => a.id !== result.answerId && ratings[a.id].points > result.points).sort((a, b) => ratings[b.id].points - ratings[a.id].points);
  const info = result.tier ? TIERS[result.tier] : null;
  return (
    <div className="flex flex-1 flex-col">
      <PromptHead prompt={prompt} small />
      <PlayAnimation points={result.points} tier={result.tier} />
      <div role="status" className="stamp flex items-center gap-5 rounded-b-xl px-5 py-3 text-bug" style={{ background: info?.color ?? "var(--color-mist)", animationDelay: `${playLength(result.tier)}ms` }}>
        <p className="font-display text-6xl leading-none font-bold tabular-nums">{result.points}</p>
        <div className="min-w-0">
          <p className="font-display text-2xl leading-tight font-bold">{info ? info.label : "No answer"}</p>
          <p className="leading-snug font-semibold break-words">{answer ? answer.name : "Nothing landed before the whistle."}</p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-4">
        <p className="text-mist">{best.length ? <>The One in a Krillion: <strong className="font-semibold text-chalk">{best[0].name}</strong></> : "You found it. Nothing beats that."}</p>
        <button ref={next} type="button" onClick={() => dispatch({ type: "next", now: Date.now() })}
          className="font-display min-h-12 shrink-0 rounded-lg bg-pylon px-6 text-xl font-bold text-bug hover:bg-[#ff7f49]">{last ? "See result" : "Next prompt"}</button>
      </div>
      <section className="rise -mx-4 mt-6 flex-1 rounded-t-2xl bg-turf-deep px-5 pt-5 pb-6 sm:mx-0 sm:rounded-2xl">
        <h2 className="mb-4 text-2xl">All {prompt.answers.length} accepted answers</h2>
        <AnswerReview prompt={prompt} result={result} ratings={ratings} />
      </section>
    </div>
  );
}
