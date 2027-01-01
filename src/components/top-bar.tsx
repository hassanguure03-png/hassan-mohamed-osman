import { Mail, Phone } from "lucide-react";

import { site } from "@/content/site";
import { emailUrl, phoneUrl } from "@/lib/contact-links";

export function TopBar() {
  return (
    <aside aria-label="Availability and contact" className="on-dark bg-brand-deep text-sm text-white">
      <div className="shell flex min-h-10 items-center justify-between gap-6">
        {site.availability && (
          <p className="flex items-center gap-2.5">
            <span aria-hidden className="size-2 rounded-full bg-ember ring-4 ring-ember/25" />
            {site.availability}
          </p>
        )}
        <div className="hidden items-center gap-7 md:flex">
          <a
            href={phoneUrl}
            className="flex items-center gap-2 py-2 hover:text-ember"
          >
            <Phone aria-hidden className="size-4" />
            {site.phone}
          </a>
          <a href={emailUrl} className="flex items-center gap-2 py-2 hover:text-ember">
            <Mail aria-hidden className="size-4" />
            {site.email}
          </a>
        </div>
      </div>
    </aside>
  );
}
