"use client";

import { Tabs } from "radix-ui";

import type { Technology } from "@/content/site";

export function TechTabs({ stack }: { stack: { category: string; items: Technology[] }[] }) {
  return (
    <Tabs.Root defaultValue={stack[0]?.category}>
      <Tabs.List
        aria-label="Technology categories"
        className="inline-flex max-w-full rounded-full bg-ink/8 p-1.5"
      >
        {stack.map(({ category }) => (
          <Tabs.Trigger
            key={category}
            value={category}
            className="h-11 rounded-full px-[clamp(0.375rem,4.5vw-0.45rem,1rem)] text-[clamp(0.875rem,4vw,1rem)] font-semibold transition-colors duration-200 hover:text-brand data-[state=active]:bg-brand data-[state=active]:text-white sm:px-8"
          >
            {category}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {stack.map(({ category, items }) => (
        <Tabs.Content key={category} value={category} className="mt-8 rounded-lg">
          <ul className="grid max-sm:divide-y max-sm:overflow-hidden max-sm:rounded-lg max-sm:border max-sm:bg-white sm:grid-cols-2 sm:gap-4 lg:grid-cols-[repeat(var(--cols),1fr)]" style={{ "--cols": items.length === 4 ? 2 : 3 } as React.CSSProperties}>
            {items.map(({ name, use, icon }, index) => (
              <li
                key={name}
                className="enter flex items-center gap-4 bg-white px-4 py-3.5 transition-colors duration-200 sm:gap-5 sm:rounded-lg sm:border sm:p-6 sm:hover:border-brand md:p-7"
                style={{ "--i": index } as React.CSSProperties}
              >
                <span
                  aria-hidden
                  className="grid size-12 shrink-0 place-items-center font-display text-3xl leading-none text-brand"
                >
                  {icon ? (
                    // Small local SVGs gain nothing from the image optimizer.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`/tools/${icon}.svg`}
                      alt=""
                      className="size-10 object-contain"
                    />
                  ) : (
                    name[0].toUpperCase()
                  )}
                </span>
                <span>
                  <span className="font-display block text-xl tracking-[-0.03em]">{name}</span>
                  <span className="text-[0.9375rem] text-muted-foreground">{use}</span>
                </span>
              </li>
            ))}
          </ul>
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
