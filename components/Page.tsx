import Link from "next/link";
import type { ReactNode } from "react";
import { CONFIG } from "@/lib/config";

export function InfoPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="safe safe-top safe-bottom mx-auto max-w-2xl">
      <Link href="/" className="inline-flex min-h-12 items-center text-mist underline underline-offset-4">{CONFIG.appName}</Link>
      <h1 className="mt-4 mb-6 text-5xl">{title}</h1>
      {children}
    </main>
  );
}
