import Image from "next/image";
import Link from "next/link";

import { site } from "@/content/site";

/** The supplied logo, or the name set in type until there is one. */
export function Wordmark() {
  return (
    <Link href="/" className="flex h-11 items-center">
      {site.logo ? (
        <Image
          src={site.logo.src}
          width={site.logo.width}
          height={site.logo.height}
          alt={`${site.name}, home`}
          loading="eager"
          className="h-10 w-auto md:h-11"
        />
      ) : (
        <span className="font-display text-lg tracking-tight">{site.shortName}<span className="sr-only">, home</span></span>
      )}
    </Link>
  );
}
