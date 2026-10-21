"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

type AdSlotProps = {
  slot?: string;
  label: string;
  className?: string;
  format?: "auto" | "rectangle" | "horizontal";
};

const DEFAULT_ADSENSE_CLIENT = "ca-pub-4863807509558157";
const adsClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? DEFAULT_ADSENSE_CLIENT;
const adsEnabled =
  process.env.NODE_ENV === "production" &&
  process.env.NEXT_PUBLIC_ENABLE_ADS !== "false" &&
  Boolean(adsClient);
const showPlaceholder = process.env.NODE_ENV !== "production";

export function AdSlot({
  slot,
  label,
  className,
  format = "auto",
}: AdSlotProps) {
  const booted = useRef(false);
  const isLiveSlot = Boolean(slot && !slot.startsWith("demo-"));

  useEffect(() => {
    if (!adsEnabled || !adsClient || !isLiveSlot || booted.current) {
      return;
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      booted.current = true;
    } catch {
      booted.current = false;
    }
  }, [isLiveSlot]);

  if (!adsEnabled || !adsClient || !isLiveSlot) {
    if (!showPlaceholder) {
      return null;
    }

    return (
      <div
        className={`ad-shell rounded-[24px] p-4 text-sm text-foreground/60 ${className ?? ""}`}
      >
        <div className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-foreground/45">
          {label}
        </div>
        <p>
          AdSense placeholder. Set the client, enable ads, and provide a real
          slot ID to render a live display unit here.
        </p>
      </div>
    );
  }

  return (
    <div className={`rounded-[24px] border border-black/10 bg-white/60 p-3 ${className ?? ""}`}>
      <div className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-foreground/45">
        {label}
      </div>
      <ins
        className="adsbygoogle block"
        style={{ display: "block" }}
        data-ad-client={adsClient}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
