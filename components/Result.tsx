"use client";
import { useEffect, useRef, useState } from "react";
import { CONFIG } from "@/lib/config";
import type { Prompt } from "@/lib/data/types";
import { matchNumber, msUntilNextMatch } from "@/lib/game/daily";
import { totalScore, type MatchState } from "@/lib/game/engine";
import { MISS_EMOJI, TIERS, type Ratings } from "@/lib/game/scoring";
import { shareText } from "@/lib/game/share";
import { AnswerReview } from "./AnswerReview";
import { Button, Sheet } from "./ui";

function verdict(score: number, max: number): string {
  const p = score / max;
  return p >= 0.85 ? "Film-room legend" : p >= 0.65 ? "Front-office material" : p >= 0.45 ? "Solid starter" : p >= 0.25 ? "Moving the chains" : "Three and out";
}

export function NextMatch() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(id); }, []);
  const s = Math.floor(msUntilNextMatch(now) / 1000);
  const two = (n: number) => String(n).padStart(2, "0");
  return <span className="tabular-nums">{two(Math.floor(s / 3600))}:{two(Math.floor(s / 60) % 60)}:{two(s % 60)}</span>;
}

/** Touch devices get the system share sheet; everything else copies to the clipboard. */
async function share(text: string): Promise<"shared" | "copied" | "manual"> {
  if (typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches) {
    try { await navigator.share({ text }); return "shared"; } catch (e) { if ((e as Error).name === "AbortError") return "shared"; }
  }
  try { await navigator.clipboard.writeText(text); return "copied"; } catch { return "manual"; }
}

export function Result({ match, prompts, streak, ratingsOf, onHome, onPractice }: {
  match: MatchState; prompts: Prompt[]; streak: number; ratingsOf: (p: Prompt) => Ratings; onHome: () => void; onPractice: () => void;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const [status, setStatus] = useState<"idle" | "copied" | "manual" | "shared">("idle");
  const manual = useRef<HTMLTextAreaElement>(null);
  const score = totalScore(match);
  const max = prompts.length * TIERS[5].max;
  const daily = match.mode === "daily";
  const text = shareText(match, streak);
  useEffect(() => { window.scrollTo(0, 0); }, []);
  useEffect(() => { if (status === "manual") manual.current?.select(); }, [status]);

  return (
    <div className="turf min-h-dvh">
      <main className="safe safe-top safe-bottom mx-auto max-w-2xl">
        <section className="stamp mt-4 overflow-hidden rounded-2xl bg-bug" aria-label="Result card">
          <div className="px-6 pt-6 pb-5">
            <p className="text-mist">{CONFIG.appName} {daily ? `#${matchNumber(match.dateKey)}` : "practice"}</p>
            <div className="mt-2 flex items-end justify-between gap-4">
              <h1 className="text-4xl sm:text-5xl">{verdict(score, max)}</h1>
              <p className="font-display text-7xl leading-[0.8] font-bold tabular-nums sm:text-8xl" aria-label={`${score} out of ${max}`}>{score}</p>
            </div>
          </div>
          <Drive score={score} max={max} />
          <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5">
            <p className="text-3xl tracking-wide" aria-label={match.results.map((r) => (r.tier ? TIERS[r.tier].label : "Miss")).join(", ")}>
              {match.results.map((r) => (r.tier ? TIERS[r.tier].emoji : MISS_EMOJI)).join("")}
            </p>
            {daily && streak > 0 && <p className="font-display text-2xl font-bold">{streak}-day streak</p>}
          </div>
        </section>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button onClick={async () => setStatus(await share(text))}>Share result</Button>
          <Button kind="outline" onClick={onPractice}>{daily ? "Play practice" : "Play another"}</Button>
          <Button kind="quiet" onClick={onHome}>Home</Button>
          <p role="status" className="text-mist">{status === "copied" ? "Copied. Paste it anywhere." : status === "manual" ? "Copy the text below." : ""}</p>
        </div>
        {status === "manual" && <textarea ref={manual} readOnly rows={5} value={text} aria-label="Result text" className="mt-3 w-full rounded-lg bg-chalk p-3 text-base text-bug" />}
        {daily && <p className="mt-4 text-mist">Next match in <strong className="font-semibold text-chalk"><NextMatch /></strong></p>}

        <h2 className="mt-9 mb-2 text-2xl">Round by round</h2>
        <ol className="divide-y divide-chalk/15 border-y border-chalk/15">
          {match.results.map((r, i) => {
            const a = prompts[i].answers.find((x) => x.id === r.answerId);
            return (
              <li key={r.promptId}>
                <button type="button" onClick={() => setOpen(i)} className="flex w-full items-center gap-4 py-3 text-left hover:bg-chalk/5">
                  <span className="font-display grid h-11 w-14 shrink-0 place-items-center rounded-md text-2xl font-bold text-bug tabular-nums" style={{ background: r.tier ? TIERS[r.tier].color : "var(--color-mist)" }}>{r.points}</span>
                  <span className="min-w-0 flex-1 leading-snug"><span className="block text-mist">{prompts[i].text}</span><strong className="font-semibold">{a ? a.name : "No answer"}</strong></span>
                  <span className="shrink-0 text-mist underline underline-offset-4">Answers</span>
                </button>
              </li>
            );
          })}
        </ol>
      </main>
      {open !== null && (
        <Sheet title="Accepted answers" onClose={() => setOpen(null)}>
          <p className="mb-5 text-lg text-mist">{prompts[open].text}</p>
          <AnswerReview prompt={prompts[open]} result={match.results[open]} ratings={ratingsOf(prompts[open])} />
        </Sheet>
      )}
    </div>
  );
}

/** The score as a drive: goal line to goal line is a perfect match. */
function Drive({ score, max }: { score: number; max: number }) {
  const x = 40 + (score / max) * 520;
  return (
    <svg viewBox="0 0 600 96" className="block w-full" role="img" aria-label={`Drive covered ${Math.round((score / max) * 100)} of 100 yards`}>
      <rect width="600" height="96" fill="#176339" />
      <rect width="40" height="96" fill="#0c3b25" /><rect x="560" width="40" height="96" fill="var(--color-pylon)" />
      <rect x="40" width={x - 40} height="96" fill="#fff" opacity=".12" />
      {Array.from({ length: 11 }, (_, i) => <line key={i} x1={40 + i * 52} x2={40 + i * 52} y1="0" y2="96" stroke="#f4f7f1" strokeWidth={i % 10 ? 1.5 : 3} opacity={i % 10 ? 0.55 : 1} />)}
      {Array.from({ length: 9 }, (_, i) => (
        <text key={i} x={40 + (i + 1) * 52} y="88" textAnchor="middle" fill="#f4f7f1" opacity=".8" fontSize="17" fontWeight="700" style={{ fontFamily: "var(--font-display)", paintOrder: "stroke" }} stroke="#176339" strokeWidth="6">{i < 5 ? (i + 1) * 10 : (9 - i) * 10}</text>
      ))}
      <Ball x={x} y={42} s={1} />
    </svg>
  );
}

export function Ball({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(-18)`}>
      <path d="M-26 0C-16-17 16-17 26 0 16 17-16 17-26 0Z" fill="#8a4522" />
      <path d="M-26 0C-16 17 16 17 26 0 14 8-14 8-26 0Z" fill="#6b3216" />
      <path d="M-17-9.6C-14.5-3-14.5 3-17 9.6M17-9.6C14.5-3 14.5 3 17 9.6" stroke="#f4f7f1" strokeWidth="2.6" fill="none" />
      <path d="M-8-4H8M-5-7v6M0-7v6M5-7v6" stroke="#f4f7f1" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  );
}
