import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export const inputClass =
  "w-full rounded-lg border border-ink/25 bg-white px-4 py-3 text-base transition-colors duration-200 hover:border-ink/50 focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring aria-invalid:border-destructive";

export function Field({
  id,
  label,
  hint,
  className,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("grid content-start gap-2", className)}>
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="text-[0.9375rem] text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

export function Notice({ kind, children }: { kind: "error" | "success"; children: ReactNode }) {
  return (
    <p
      role={kind === "error" ? "alert" : "status"}
      className={cn(
        "rounded-lg px-4 py-3 font-medium",
        kind === "error" ? "bg-[#fdecea] text-[#8c1408]" : "bg-[#e7f4ea] text-[#155427]",
      )}
    >
      {children}
    </p>
  );
}
