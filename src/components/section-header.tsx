import type { ReactNode } from "react";

import { Dotted } from "@/components/heading";

type SectionHeaderProps = { id: string; title: string; children?: ReactNode };

export function SectionHeader({ id, title, children }: SectionHeaderProps) {
  return (
    <div className="reveal">
      <h2 id={id} className="font-display text-display -ml-[0.04em]">
        <Dotted>{title}</Dotted>
      </h2>
      {children && (
        <div className="text-lead mt-5 max-w-[32rem] text-muted-foreground">{children}</div>
      )}
    </div>
  );
}
