"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

/** For visitors whose browser has no mail or phone app behind a mailto: or tel: link. */
export function CopyButton({ value, label }: { value: string; label: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2500);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      setState("failed");
    }
  };

  const Icon = state === "copied" ? Check : Copy;
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex h-11 items-center gap-2 rounded-full border border-white/40 px-4 text-[0.9375rem] font-semibold transition-colors duration-200 hover:border-white"
    >
      <Icon aria-hidden className="size-4" />
      <span aria-live="polite">
        {state === "idle" && "Copy"}
        {state === "copied" && "Copied"}
        {state === "failed" && "Couldn't copy"}
      </span>
      <span className="sr-only"> {label}</span>
    </button>
  );
}
