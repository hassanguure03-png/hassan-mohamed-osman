import type { ReactNode } from "react";

/** Heading text closed with the orange full stop that runs through the site. */
export function Dotted({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <span aria-hidden className="text-ember">
        .
      </span>
    </>
  );
}
