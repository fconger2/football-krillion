"use client";
import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";

export function Button({ kind = "primary", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: "primary" | "outline" | "quiet" }) {
  const look = {
    primary: "bg-pylon text-bug hover:bg-[#ff7f49] active:translate-y-px px-6 text-xl",
    outline: "border-2 border-chalk/45 text-chalk hover:border-chalk px-5 text-lg",
    quiet: "text-mist underline decoration-mist/40 underline-offset-4 hover:text-chalk px-2 text-base font-sans! font-medium!",
  }[kind];
  return <button type="button" className={`font-display min-h-12 rounded-lg font-bold transition-colors disabled:opacity-40 ${look} ${className}`} {...p} />;
}

/** Native modal dialog: focus trapping, Escape and screen-reader semantics come with it. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, []);
  return (
    <dialog
      ref={ref} aria-label={title} onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}
      className="m-auto max-h-[88dvh] w-[min(560px,calc(100vw-24px))] overflow-hidden rounded-2xl bg-turf-deep p-0 text-chalk open:flex max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none"
    >
      <div className="rise flex min-h-0 w-full flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-chalk/15 py-2 pr-2 pl-5">
          <h2 className="text-2xl">{title}</h2>
          <button type="button" aria-label="Close" onClick={() => ref.current?.close()} className="grid size-12 shrink-0 place-items-center rounded-lg text-3xl leading-none text-mist hover:text-chalk">×</button>
        </div>
        <div className="safe-bottom min-h-0 overflow-y-auto overscroll-contain px-5 pt-4">{children}</div>
      </div>
    </dialog>
  );
}
