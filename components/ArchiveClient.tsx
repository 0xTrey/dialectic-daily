"use client";

import { useState, useSyncExternalStore } from "react";

import { DigestView } from "@/components/DigestView";
import {
  clearStoredDigests,
  listStoredDigests,
} from "@/lib/local-cache";

function formatDate(value: string) {
  const date = new Date(`${value}T12:00:00.000Z`);

  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "long",
    day: "numeric",
  }).format(date);
}

function formatTimestamp(value: string) {
  const date = new Date(value);

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function ArchiveClient() {
  const entries = useSyncExternalStore(
    () => () => undefined,
    () => listStoredDigests(),
    () => [],
  );
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const effectiveSelectedKey =
    selectedKey && entries.some((entry) => entry.cacheKey === selectedKey)
      ? selectedKey
      : entries[0]?.cacheKey ?? null;
  const selectedEntry =
    entries.find((entry) => entry.cacheKey === effectiveSelectedKey) ?? null;

  return (
    <div className="space-y-8">
      <section className="grid gap-8 rounded-[36px] border border-black/10 bg-white/65 p-6 md:grid-cols-[minmax(0,0.9fr)_minmax(260px,1.1fr)] md:p-8">
        <div className="space-y-4">
          <div className="eyebrow">On this device</div>
          <h1 className="font-serif text-5xl leading-[0.95] text-foreground">
            Reopen saved digests from this browser.
          </h1>
          <p className="max-w-xl text-base leading-8 text-foreground/72">
            No login, no cloud sync, no cross-device restore. If you clear
            browser storage, the archive is gone.
          </p>
        </div>

        <div className="card-panel rounded-[28px] p-6">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-foreground/45">
              Saved digests
            </p>
            <button
              type="button"
              onClick={() => {
                clearStoredDigests();
                setSelectedKey(null);
              }}
              className="text-sm font-semibold text-rose-800"
            >
              Clear local archive
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {entries.length === 0 ? (
              <p className="text-sm leading-7 text-foreground/65">
                Nothing has been saved yet. Generate a digest on the homepage
                first, then it will appear here automatically.
              </p>
            ) : (
              entries.map((entry) => (
                <button
                  key={entry.cacheKey}
                  type="button"
                  onClick={() => setSelectedKey(entry.cacheKey)}
                  className={`w-full rounded-2xl border px-4 py-4 text-left transition-colors ${
                    entry.cacheKey === effectiveSelectedKey
                      ? "border-[var(--accent)] bg-white"
                      : "border-black/8 bg-white/60 hover:bg-white"
                  }`}
                >
                  <p className="font-serif text-2xl">{formatDate(entry.date)}</p>
                  {entry.digest.editionLabel ? (
                    <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-foreground/45">
                      {entry.digest.editionLabel}
                    </p>
                  ) : null}
                  <p className="mt-1 text-sm text-foreground/65">
                    {entry.digest.stories.length} stories · saved{" "}
                    {formatTimestamp(entry.generatedAt)}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      </section>

      {selectedEntry ? <DigestView digest={selectedEntry.digest} /> : null}
    </div>
  );
}
