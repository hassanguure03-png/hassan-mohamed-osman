import { ArrowUp } from "lucide-react";
import { cacheLife } from "next/cache";
import { Anton } from "next/font/google";
import Image from "next/image";
import Link from "next/link";

import { SocialLinks } from "@/components/social-links";
import { navigation, site } from "@/content/site";
import { phoneUrl } from "@/lib/contact-links";
import { cn } from "@/lib/utils";

/** A tall poster face in the style of Impact, which most phones do not have. For the large name only. */
const anton = Anton({ weight: "400", subsets: ["latin"], display: "swap", preload: false });

async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function Footer() {
  const year = await getCurrentYear();

  return (
    <footer className="on-dark bg-brand-deep text-white">
      <div className="shell grid grid-cols-2 gap-x-8 gap-y-12 pt-16 pb-12 md:grid-cols-12 md:pt-20">
        <div className="col-span-2 md:col-span-5">
          {site.logoOnDark && (
            <Image
              src={site.logoOnDark.src}
              width={site.logoOnDark.width}
              height={site.logoOnDark.height}
              alt=""
              className="mb-6 h-14 w-auto"
            />
          )}
          <p className="text-lg font-semibold">{site.name}</p>
          <p className="mt-1 text-white/75">{site.role}</p>
        </div>
        <nav aria-label="Footer" className="md:col-span-3">
          <p className="font-semibold">Explore</p>
          <ul className="mt-3">
            {navigation.map(({ label, href }) => (
              <li key={label}>
                <Link href={href} className="inline-block py-1.5 text-white/75 hover:text-white">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4">
          <p className="font-semibold">Get in touch</p>
          <ul className="mt-3">
            <li>
              <a
                href={phoneUrl}
                className="inline-block py-1.5 text-white/75 hover:text-white"
              >
                {site.phone}
              </a>
            </li>
          </ul>
          <SocialLinks />
        </div>
      </div>
      <div className="shell">
        <div className="flex flex-wrap items-center justify-between gap-x-6 border-t border-white/15 py-6 text-white/75">
          <p>
            © {year} {site.name}
          </p>
          <Link href="#top" className="flex items-center gap-2 py-2 hover:text-white">
            Back to top
            <ArrowUp aria-hidden className="size-4" />
          </Link>
        </div>
      </div>
      {/* Each line is sized to fill the width, and fades out towards the bottom of the letters. The space below clears the Netlify badge. */}
      <div aria-hidden className="shell pt-6 pb-20 md:pt-10">
        <div className="@container">
          <p
            className={cn(
              anton.className,
              "leading-none uppercase select-none md:text-[14.3cqi] md:whitespace-nowrap",
            )}
          >
            {site.shortName.split(" ").map((word, index) => (
              <span
                key={word}
                className={cn(
                  "block w-fit bg-linear-to-b from-ember from-20% to-ember/0 to-90% bg-clip-text text-transparent not-last:md:mr-[0.2em] md:inline-block",
                  index === 0 ? "max-md:text-[34.4cqi]" : "max-md:text-[25.7cqi]",
                )}
              >
                {word}
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}
