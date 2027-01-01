"use client";

import Link from "next/link";

import { useActiveSection } from "@/components/use-active-section";
import { navigation } from "@/content/site";
import { cn } from "@/lib/utils";

export function NavLinks() {
  return <NavList active={useActiveSection()} />;
}

/** The links alone. Also the static fallback, so the nav is in the HTML before JavaScript runs. */
export function NavList({ active }: { active: string | null }) {
  return (
    <ul className="flex items-center lg:gap-2">
      {navigation.map(({ label, href, section }) => {
        const current = section === active;
        return (
          <li key={section}>
            <Link
              href={href}
              aria-current={current ? "true" : undefined}
              className={cn(
                "relative flex h-18 items-center px-3 text-[0.9375rem] font-medium transition-colors duration-200",
                "after:absolute after:inset-x-3 after:-bottom-px after:h-[3px] after:origin-left after:scale-x-0 after:bg-ember after:transition-transform after:duration-300 after:ease-out",
                current
                  ? "text-brand after:scale-x-100"
                  : "text-foreground hover:text-brand",
              )}
            >
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
