import Image from "next/image";

import { Marquee } from "@/components/marquee";
import { clients } from "@/content/site";

export function Clients() {
  if (clients.length === 0) return null;

  return (
    <section aria-labelledby="clients-title" className="bg-white py-12 md:py-14">
      <Marquee
        title={
          <h2 id="clients-title" className="font-display text-title">
            Trusted by brands and organizations
          </h2>
        }
      >
        <ul className="flex items-center motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-8">
          {clients.map(({ name, src, width, height }) => (
            <li key={name} className="px-8 md:px-12">
              <Image
                src={src}
                width={width}
                height={height}
                alt={name}
                sizes="180px"
                className="h-16 w-auto max-w-none object-contain md:h-20"
              />
            </li>
          ))}
        </ul>
      </Marquee>
    </section>
  );
}
