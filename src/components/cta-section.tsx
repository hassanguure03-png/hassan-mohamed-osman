import Link from "next/link";

import { Button } from "@/components/ui/button";

/** A short closing call to action for inner pages. */
export function CTASection() {
  return (
    <section aria-labelledby="cta-title" className="on-dark bg-brand text-white">
      <div className="shell flex flex-wrap items-center justify-between gap-8 py-16 md:py-24">
        <h2 id="cta-title" className="font-display text-display">
          Have an idea<span className="text-ember">?</span>
        </h2>
        <Button asChild size="lg" variant="ember">
          <Link href="/#contact">Start a conversation</Link>
        </Button>
      </div>
    </section>
  );
}
