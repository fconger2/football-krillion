"use client";
import { useEffect, useRef, useState } from "react";

const R = 34;
const C = 2 * Math.PI * R;

/** Runs off an absolute deadline, so backgrounding the app never pauses or stretches the clock. */
export function CountdownRing({ deadline, seconds, onExpire }: { deadline: number; seconds: number; onExpire: () => void }) {
  const [left, setLeft] = useState(() => Math.max(0, deadline - Date.now()));
  const expire = useRef(onExpire);
  useEffect(() => { expire.current = onExpire; });
  useEffect(() => {
    let fired = false;
    const tick = () => {
      const ms = Math.max(0, deadline - Date.now());
      setLeft(ms);
      if (ms === 0 && !fired) { fired = true; expire.current(); }
    };
    tick();
    const id = window.setInterval(tick, 100);
    document.addEventListener("visibilitychange", tick);
    return () => { window.clearInterval(id); document.removeEventListener("visibilitychange", tick); };
  }, [deadline]);

  const s = Math.ceil(left / 1000);
  const hot = s <= 5;
  return (
    <div className="relative size-20 shrink-0" role="timer" aria-label={`${s} seconds left`}>
      <svg viewBox="0 0 80 80" className="size-full -rotate-90" aria-hidden>
        <circle cx="40" cy="40" r={R} fill="var(--color-bug)" stroke="rgb(244 247 241 / .16)" strokeWidth="7" />
        <circle cx="40" cy="40" r={R} fill="none" stroke={hot ? "var(--color-pylon)" : "var(--color-chalk)"} strokeWidth="7" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - Math.min(1, left / (seconds * 1000)))} />
      </svg>
      <span className={`font-display absolute inset-0 grid place-items-center text-4xl font-bold tabular-nums ${hot ? "text-pylon" : ""}`} aria-hidden>{s}</span>
      <span className="sr-only" aria-live="assertive">{s === 10 ? "10 seconds left" : s === 5 ? "5 seconds left" : ""}</span>
    </div>
  );
}
