import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { MobileNavigation } from "@/components/mobile-navigation";
import { NavLinks, NavList } from "@/components/nav-links";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/wordmark";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b bg-white">
      <div className="shell flex h-18 items-center justify-between gap-6">
        <Wordmark />
        <nav aria-label="Main" className="hidden md:block">
          <Suspense fallback={<NavList active={null} />}>
            <NavLinks />
          </Suspense>
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild className="h-11 bg-ink px-5 hover:bg-brand max-[22rem]:hidden">
            <Link href="/#contact">
              Let&apos;s Talk
              <ArrowRight aria-hidden />
            </Link>
          </Button>
          <MobileNavigation />
        </div>
      </div>
    </header>
  );
}
