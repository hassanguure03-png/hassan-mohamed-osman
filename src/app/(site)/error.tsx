"use client";

import { Button } from "@/components/ui/button";
import { site } from "@/content/site";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="shell section-y">
      <h1 className="font-display text-display">This page didn&apos;t load.</h1>
      <p className="text-lead mt-5 max-w-[34rem] text-muted-foreground">
        Try again. If it keeps happening, email me at{" "}
        <a href={`mailto:${site.email}`} className="text-link text-brand">
          {site.email}
        </a>
        .
      </p>
      <Button size="lg" className="mt-8" onClick={reset}>
        Try again
      </Button>
    </section>
  );
}
