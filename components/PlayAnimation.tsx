"use client";
import { useEffect, useRef } from "react";
import { buzz } from "@/lib/haptics";
import type { Tier } from "@/lib/data/types";
import { Ball } from "./Result";

/** Points are yards: the pass travels exactly as far as the answer scored. */
const PLAYS: Record<number, { call: string; ms: number; apex: number }> = {
  0: { call: "Incomplete", ms: 850, apex: 75 },
  1: { call: "Checkdown", ms: 550, apex: 40 },
  2: { call: "First down!", ms: 750, apex: 55 },
  3: { call: "Big play!", ms: 1000, apex: 80 },
  4: { call: "Deep ball!", ms: 1250, apex: 100 },
  5: { call: "Touchdown!", ms: 1600, apex: 112 },
};
export const playLength = (tier: Tier | null): number => PLAYS[tier ?? 0].ms;

const GROUND = 206;
const X0 = 62;
const yard = (y: number) => 62 + y * 4.7;
const CONFETTI = Array.from({ length: 54 }, (_, i) => ({
  a: (i * 2.399) % 6.283, v: 90 + ((i * 53) % 130), s: 5 + (i % 4) * 1.6, spin: 200 + ((i * 97) % 500),
  c: ["#ff6a2b", "#7df3ec", "#ffd84a", "#f4f7f1"][i % 4],
}));

export function PlayAnimation({ points, tier }: { points: number; tier: Tier | null }) {
  const root = useRef<SVGSVGElement>(null);
  const play = PLAYS[tier ?? 0];
  const miss = tier === null;
  const td = tier === 5;
  const target = yard(miss ? 42 : points) + (td ? 26 : 0);

  useEffect(() => {
    const svg = root.current;
    if (!svg) return;
    const $ = (id: string) => svg.querySelector<SVGGElement>(`[data-a=${id}]`)!;
    const [ball, trail, wr, legA, legB, armUp, armDown, line, call, ref, bits, flash] =
      ["ball", "trail", "wr", "legA", "legB", "armUp", "armDown", "line", "call", "ref", "bits", "flash"].map($);
    const handY = GROUND - 62;
    const endY = miss ? GROUND - 6 : GROUND - 86;
    const flight = (k: number) => ({ x: X0 + (target - X0) * k, y: handY + (endY - handY) * k - 4 * play.apex * k * (1 - k) });
    let landed = false;

    /** Draws the whole scene for a moment in time, so any frame, including the last, is exact. */
    const draw = (ms: number) => {
      const k = Math.min(1, ms / play.ms);
      const after = Math.max(0, ms - play.ms) / 1000;
      let { x, y } = flight(k);
      const ahead = flight(Math.min(1, k + 0.02)), behind = flight(Math.max(0, k - 0.02));
      let turn = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI + 18;
      if (k === 1 && miss) { const h = Math.min(after, 0.9); x += h * 62; y -= Math.abs(Math.sin(h * 6.98)) * 30 * (1 - h / 0.9); turn = 40 + h * 560; }
      if (k === 1 && td) {
        const h = after - 0.3; // hold it up, then spike it
        if (h > 0) { const d = Math.min(1, h / 0.14), b = Math.min(1, Math.max(0, h - 0.14) / 0.75); x += 16 * d + 34 * b; y += 80 * d - Math.abs(Math.sin(b * Math.PI * 2)) * 58 * (1 - b); turn = h * 900 * (1 - b * 0.5); }
      }
      ball.setAttribute("transform", `translate(${x} ${y}) rotate(${turn}) scale(.62 ${0.62 * (k < 1 ? 0.86 + 0.14 * Math.cos(ms / 26) : 1)})`);
      const pts = Array.from({ length: 25 }, (_, i) => flight((i / 24) * k)).map((p) => `${p.x},${p.y}`).join(" ");
      trail.setAttribute("points", pts);
      trail.setAttribute("opacity", String(Math.max(0, 0.75 - after * 0.9)));

      const run = Math.max(0, Math.min(1, k * 1.04));
      const from = X0 + 34, wx = miss ? from + (target + 52 - from) * run : from + (target - from) * run;
      const stride = k < 1 ? Math.sin(ms / 48) * 34 : 9;
      wr.setAttribute("transform", `translate(${wx} ${GROUND - (td && after > 0 ? Math.abs(Math.sin(Math.min(after, 1.5) * 6.28 * 1.33)) * 11 : 0)})`);
      legA.setAttribute("transform", `rotate(${stride} 0 -26)`);
      legB.setAttribute("transform", `rotate(${-stride} 0 -26)`);
      const reach = !miss && k > 0.86;
      armUp.setAttribute("opacity", reach ? "1" : "0");
      armDown.setAttribute("opacity", reach ? "0" : "1");

      line.setAttribute("opacity", !miss && !td && k === 1 ? "1" : "0");
      const pop = Math.min(1, after / 0.2);
      call.setAttribute("opacity", String(pop));
      call.setAttribute("transform", `translate(300 ${td ? 74 : 62}) scale(${1.7 - 0.7 * pop}) rotate(-3)`);
      ref.setAttribute("opacity", td && after > 0.12 ? "1" : "0");
      flash.setAttribute("opacity", td && after > 0 && after < 0.5 ? String(0.55 * (1 - after / 0.5)) : "0");
      bits.setAttribute("opacity", td && after > 0 ? String(Math.max(0, Math.min(1, 2.6 - after))) : "0");
      if (td) for (let i = 0; i < bits.children.length; i++) {
        const c = CONFETTI[i], t = Math.min(after, 2.6);
        bits.children[i].setAttribute("transform", `translate(${target - 30 + Math.cos(c.a) * c.v * t * 1.5} ${100 + Math.sin(c.a) * c.v * t - 60 * t + 95 * t * t}) rotate(${c.spin * t})`);
      }
      if (k === 1 && !landed) { landed = true; if (td) buzz("hit"); }
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { landed = true; draw(play.ms + (td ? 250 : 1000)); return; }
    let id = 0, start = 0;
    const end = play.ms + 2700;
    const frame = (now: number) => { start ||= now; const t = Math.min(end, now - start); draw(t); if (t < end) id = requestAnimationFrame(frame); };
    draw(0);
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [play, miss, td, target]);

  return (
    <svg ref={root} viewBox="0 0 600 240" className="mt-4 block w-full rounded-t-xl" aria-hidden>
      <rect width="600" height="240" fill="#061710" />
      {[90, 300, 510].map((x) => <g key={x}><path d={`M${x - 26} 14H${x + 26}L${x + 120} 170H${x - 120}Z`} fill="#f4f7f1" opacity=".07" />{[-20, -7, 7, 20].map((d) => <circle key={d} cx={x + d} cy="12" r="5" fill="#fffbe6" />)}</g>)}
      <rect y="128" width="600" height="44" fill="#0f3323" />
      {Array.from({ length: 96 }, (_, i) => <circle key={i} cx={(i * 47) % 600} cy={133 + ((i * 29) % 34)} r="2.4" fill={["#d5ddd7", "#ff6a2b", "#6fb1ff", "#b9cfc0"][i % 4]} opacity=".6" />)}
      <rect y="170" width="600" height="70" fill="#1d7443" />
      <path d={`M0 170H${yard(0) - 14}L${yard(0) - 20} 240H0Z`} fill="#0c3b25" />
      <path d={`M${yard(100)} 170H600V240H${yard(100)}Z`} fill="#1f4e9e" />
      {Array.from({ length: 11 }, (_, i) => <line key={i} x1={yard(i * 10)} x2={yard(i * 10)} y1="170" y2="240" stroke="#f4f7f1" strokeWidth={i % 10 ? 1.5 : 3.5} opacity={i % 10 ? 0.5 : 0.95} />)}
      {[10, 25, 50, 75].map((y) => <text key={y} x={yard(y)} y="234" textAnchor="middle" fill="#f4f7f1" stroke="#1d7443" strokeWidth="6" fontSize="18" fontWeight="700" style={{ fontFamily: "var(--font-display)", paintOrder: "stroke" }}>{y}</text>)}
      <rect data-a="line" x={target - 3} y="170" width="6" height="70" fill="var(--color-t3)" opacity="0" />
      <Quarterback />
      <g data-a="ref" transform={`translate(${target - 72} ${GROUND})`} opacity="0">
        <path d="M-5-26L-7 0M5-26L7 0" stroke="#f4f7f1" strokeWidth="7" strokeLinecap="round" />
        <path d="M-8-50L-12-84M8-50L12-84" stroke="#f4f7f1" strokeWidth="6" strokeLinecap="round" />
        <rect x="-10" y="-54" width="20" height="30" rx="4" fill="#f4f7f1" /><path d="M-6-54v30M0-54v30M6-54v30" stroke="#0b120e" strokeWidth="3" />
        <circle cy="-62" r="7.5" fill="#b9805a" /><path d="M-8-64a8 8 0 0 1 16 0h5v3H-8Z" fill="#0b120e" />
      </g>
      <g data-a="wr">
        <g data-a="legA"><path d="M0-26L5-12 2 0H9" stroke="#f4f7f1" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" /></g>
        <g data-a="legB"><path d="M0-26L5-12 2 0H9" stroke="#d5ddd7" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" /></g>
        <g data-a="armUp" opacity="0"><path d="M-6-48L-9-74M7-48L10-74" stroke="#b9805a" strokeWidth="6" strokeLinecap="round" /></g>
        <g data-a="armDown"><path d="M-3-47L-12-36-4-30M5-47L14-38 20-46" stroke="#b9805a" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" /></g>
        <PlayerTop />
      </g>
      <polyline data-a="trail" fill="none" stroke="#f4f7f1" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
      <g data-a="ball"><Ball x={0} y={0} s={1} /></g>
      <g data-a="bits" opacity="0">{CONFETTI.map((c, i) => <rect key={i} x={-c.s / 2} y={-c.s / 3} width={c.s} height={c.s * 0.66} fill={c.c} />)}</g>
      <rect data-a="flash" width="600" height="240" fill="#fff" opacity="0" />
      <g data-a="call" opacity="0">
        <text textAnchor="middle" fill="#f4f7f1" stroke="#061710" strokeWidth="10" fontSize={td ? 84 : 60} fontWeight="700" style={{ fontFamily: "var(--font-display)", paintOrder: "stroke", strokeLinejoin: "round" }}>{play.call}</text>
      </g>
    </svg>
  );
}

function PlayerTop() {
  return (
    <>
      <path d="M-11-52Q0-59 12-52L8-24H-7Z" fill="var(--color-pylon)" />
      <circle cx="1" cy="-63" r="9.5" fill="#f4f7f1" /><path d="M1-73v9" stroke="var(--color-pylon)" strokeWidth="3.5" /><path d="M6-62h8M6-58h7M13-62v5" stroke="#0b120e" strokeWidth="1.8" />
    </>
  );
}

function Quarterback() {
  return (
    <g transform={`translate(${X0 - 22} ${GROUND})`}>
      <path d="M0-26L-10-12-13 0H-6M0-26L10-13 12 0H19" stroke="#f4f7f1" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M6-49L18-58 23-64M-6-48L-15-38-9-32" stroke="#b9805a" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <PlayerTop />
    </g>
  );
}
