import { ArrowDown, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import { Dotted } from "@/components/heading";
import { Button } from "@/components/ui/button";
import { site, stats } from "@/content/site";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

export function Hero() {
  const [first, ...rest] = site.name.split(" ");

  return (
    <section id="home" aria-labelledby="hero-title" className="overflow-x-clip">
      <div className="hero-gradient on-dark text-white">
        <div className="shell grid md:min-h-[min(100svh-13.5rem,54rem,60vw)] md:grid-cols-2">
          <div className="relative z-10 flex flex-col justify-center pt-12 md:py-12">
            <h1 id="hero-title" className="enter font-display text-hero -ml-[0.05em]">
              {first}{" "}
              {rest.map((word, index) => (
                <span key={word} className="block">
                  {index === rest.length - 1 ? <Dotted>{word}</Dotted> : `${word} `}
                </span>
              ))}
            </h1>
            <p className="enter font-display text-title mt-8 text-[#ffb37f]" style={step(1)}>
              {site.role}
            </p>
            <p
              className="enter text-lead mt-3 max-w-[32rem] md:max-lg:max-w-[21rem] text-white/85"
              style={step(2)}
            >
              {site.statement}
            </p>
            <div className="enter mt-8 flex flex-wrap items-center gap-x-8 gap-y-4" style={step(3)}>
              <Button asChild size="lg" variant="ember">
                <Link href="/#projects">
                  View My Work
                  <ArrowDown aria-hidden />
                </Link>
              </Button>
              <Link
                href="/#contact"
                className="group flex items-center gap-2.5 border-b border-white/70 py-2 font-semibold transition-colors duration-200 hover:border-white hover:text-[#ffb37f]"
              >
                Let&apos;s Talk
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>

          {site.heroPortrait && (
            <div className="relative mx-auto mt-8 aspect-[10/11] w-full max-w-[34rem] md:mt-0 md:aspect-auto md:h-full md:max-h-[52vw] md:max-w-none md:self-end">
              <div className="absolute inset-x-0 bottom-0 flex h-full justify-center overflow-hidden">
                {/* The cutout has empty space above the head; the extra height crops it. */}
                <Image
                  src={site.heroPortrait.src}
                  width={site.heroPortrait.width}
                  height={site.heroPortrait.height}
                  alt={`Portrait of ${site.name}`}
                  sizes="(min-width: 768px) 45vw, 90vw"
                  preload
                  className="stand absolute bottom-0 h-[122%] w-auto max-w-none"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="border-b bg-white">
        <dl className="shell grid grid-cols-3 gap-4 py-6 md:py-7">
          {stats.map(({ value, label }) => (
            <div
              key={label}
              className="flex flex-col-reverse justify-end gap-x-4 gap-y-1 md:flex-row-reverse md:items-center"
            >
              <dt className="text-sm text-muted-foreground md:text-base">{label}</dt>
              <dd className="font-display text-[clamp(2.25rem,4vw,3.25rem)] leading-none tracking-[-0.05em]">
                {value}
                <span className="text-ember">+</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
