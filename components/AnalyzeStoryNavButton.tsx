"use client";

import { usePathname } from "next/navigation";

export function AnalyzeStoryNavButton() {
  const pathname = usePathname();

  function handleClick() {
    if (typeof window === "undefined") {
      return;
    }

    if (pathname === "/") {
      const target = document.getElementById("analyze-url");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        window.history.replaceState(null, "", "#analyze-url");
        return;
      }
    }

    window.location.assign("/#analyze-url");
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="rounded-full border border-black/10 bg-white/80 px-5 py-3 text-sm font-semibold text-foreground transition-transform hover:-translate-y-0.5"
    >
      Check your own news story
    </button>
  );
}
