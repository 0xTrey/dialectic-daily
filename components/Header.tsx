import Link from "next/link";

import { AnalyzeStoryNavButton } from "@/components/AnalyzeStoryNavButton";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-black/8 bg-white/70 backdrop-blur-xl">
      <div className="page-shell flex items-center justify-between gap-4 py-4">
        <div>
          <Link href="/" className="font-serif text-2xl tracking-tight">
            Dialectic Digest
          </Link>
          <p className="text-sm text-foreground/60">
            Read the argument and the counterargument.
          </p>
        </div>
        <nav className="flex flex-wrap items-center gap-3 text-sm font-medium text-foreground/70">
          <Link href="/">Today</Link>
          <Link href="/archive">Library</Link>
          <Link href="/about">Method</Link>
          <Link href="/standards">Standards</Link>
          <Link href="/faq">FAQ</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy</Link>
          <AnalyzeStoryNavButton />
        </nav>
      </div>
    </header>
  );
}
