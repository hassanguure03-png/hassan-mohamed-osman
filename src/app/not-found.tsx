import type { Metadata } from "next";
import Link from "next/link";

import { SiteChrome } from "@/components/site-chrome";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteChrome>
      <section className="shell section-y">
        <h1 className="font-display text-display">
          This page doesn&apos;t exist.
        </h1>
        <p className="text-lead mt-5 max-w-[34rem] text-muted-foreground">
          The link may be old, or the address mistyped. The projects are a good
          place to pick up again.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/projects">See projects</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/">Go home</Link>
          </Button>
        </div>
      </section>
    </SiteChrome>
  );
}
