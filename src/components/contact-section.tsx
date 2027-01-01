import { ArrowUpRight, Mail } from "lucide-react";

import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";
import { emailUrl, phoneUrl, whatsappUrl } from "@/lib/contact-links";

const detail =
  "text-link text-[clamp(0.875rem,min(4.4vw,1rem+1vw),1.5rem)] leading-tight font-semibold tracking-[-0.02em] py-2 [overflow-wrap:anywhere]";

export function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="on-dark section-y bg-brand bg-[radial-gradient(60rem_32rem_at_0%_100%,rgb(238_112_34/0.28),transparent_70%)] text-white"
    >
      <div className="shell">
        <h2 id="contact-title" className="reveal font-display text-hero">
          <span className="block">
            Have an idea<span className="text-ember">?</span>
          </span>
          <span className="font-display mt-6 block text-[clamp(1.75rem,3.6vw,3.25rem)] leading-tight tracking-[-0.03em] text-white/85 md:mt-8">
            Let&apos;s build something great.
          </span>
        </h2>
        <p className="text-lead mt-6 max-w-[36rem] text-white/80">
          Tell me what you want to build, who it is for and when you need it. A few lines are enough
          to start.
        </p>
        <div className="mt-8 flex flex-wrap gap-3 md:mt-10">
          <Button asChild size="lg" variant="ember" className="max-sm:w-full">
            <a href={whatsappUrl} target="_blank" rel="noreferrer">
              Chat on WhatsApp
              <span className="sr-only">(opens in a new tab)</span>
              <ArrowUpRight aria-hidden />
            </a>
          </Button>
          <Button
            asChild
            size="lg"
            className="border border-white/40 bg-transparent hover:border-white hover:bg-transparent max-sm:w-full"
          >
            <a href={emailUrl}>
              Write an email
              <Mail aria-hidden />
            </a>
          </Button>
        </div>
        <address className="mt-14 grid gap-x-8 gap-y-8 border-t border-white/25 pt-8 not-italic md:mt-20 lg:grid-cols-2">
          <div>
            <p className="text-white/75">Email</p>
            <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-2">
              <a href={emailUrl} className={detail}>
                {site.email}
              </a>
              <CopyButton value={site.email} label="email address" />
            </div>
          </div>
          <div>
            <p className="text-white/75">Phone</p>
            <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-2">
              <a href={phoneUrl} className={detail}>
                {site.phone}
              </a>
              <CopyButton value={site.phone} label="phone number" />
            </div>
          </div>
        </address>
      </div>
    </section>
  );
}
