"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { navigation } from "@/content/site";

/** Which nav item the visitor is looking at: by scroll position at home, by route elsewhere. */
export function useActiveSection(): string | null {
  const pathname = usePathname();
  const [visible, setVisible] = useState<string>("home");

  useEffect(() => {
    if (pathname !== "/") return;
    // A thin band 40% down the viewport; whichever section crosses it is current.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setVisible(entry.target.id);
        }
      },
      { rootMargin: "-40% 0px -59% 0px" },
    );
    for (const { section } of navigation) {
      const element = document.getElementById(section);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [pathname]);

  if (pathname === "/") return visible;
  return pathname.startsWith("/projects") ? "projects" : null;
}
