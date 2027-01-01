"use client";

import { Pause, Play } from "lucide-react";
import { useState, type ReactNode } from "react";

/** A slow loop with a pause button. Children are shown twice so the loop has no seam. */
export function Marquee({ title, children }: { title: ReactNode; children: ReactNode }) {
  const [paused, setPaused] = useState(false);
  const Icon = paused ? Play : Pause;

  return (
    <div data-paused={paused ? "" : undefined}>
      <div className="shell relative flex min-h-11 items-center justify-center">
        {/* Equal padding on both sides keeps the title centred and clear of the button. */}
        <div className="px-12 text-center">{title}</div>
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          className="absolute right-[clamp(1.25rem,4vw,3rem)] grid size-11 place-items-center rounded-full border border-input text-brand transition-colors hover:border-brand motion-reduce:hidden"
        >
          <Icon aria-hidden className="size-4 fill-current" />
          <span className="sr-only">{paused ? "Play" : "Pause"} the moving logos</span>
        </button>
      </div>
      <div className="mt-8 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)] motion-reduce:[mask-image:none]">
        <div className="marquee flex w-max motion-reduce:w-auto">
          {children}
          <div aria-hidden className="contents motion-reduce:hidden">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
