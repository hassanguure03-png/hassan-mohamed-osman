import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Marks information that has not been supplied. Hidden when site.showPlaceholders is false. */
export function PlaceholderNote({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "rounded-md border border-dashed border-ink/35 px-4 py-3 text-[0.9375rem] text-muted-foreground",
        className,
      )}
    >
      <span className="font-semibold text-foreground">To be added: </span>
      {children}
    </p>
  );
}
