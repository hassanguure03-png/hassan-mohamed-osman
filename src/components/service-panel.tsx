import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { allUpright, ProjectTile } from "@/components/project-tile";
import type { Project } from "@/lib/project-types";
import { cn } from "@/lib/utils";

const panels = [
  { panel: "on-dark bg-brand text-white", soft: "text-white/80", round: "bg-white text-ink" },
  { panel: "bg-white text-ink", soft: "text-muted-foreground", round: "bg-brand text-white", mat: "bg-mist" },
  { panel: "bg-ember text-ink", soft: "text-ink/85", round: "bg-ink text-white" },
];

type ServicePanelProps = {
  service: { id: string; title: string; description: string; projects: Project[] };
  index: number;
};

/**
 * One service with its latest work. On large, tall enough screens each panel sticks in place and
 * the next slides over it.
 */
export function ServicePanel({ service, index }: ServicePanelProps) {
  const { panel, soft, round, mat } = panels[index % panels.length];
  // One project gets the whole width; otherwise an even number keeps the grid full. Phones show two.
  const count = service.projects.length;
  const shown = service.projects.slice(0, count >= 4 ? 4 : count >= 2 ? 2 : 1);

  return (
    <article
      aria-labelledby={`work-${service.id}`}
      className={cn(
        "grid gap-8 rounded-[1.5rem] p-6 shadow-frame md:p-10 lg:top-[calc(5.5rem+var(--n)*0.75rem)] lg:grid-cols-12 lg:gap-10 lg:p-12 lg:[@media(min-height:50rem)]:sticky",
        panel,
      )}
      style={{ "--n": index } as React.CSSProperties}
    >
      <div className="flex flex-col items-start lg:col-span-4">
        <h3
          id={`work-${service.id}`}
          className="font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-[0.98] tracking-[-0.04em]"
        >
          {service.title}
        </h3>
        <p className={cn("text-lead mt-5 max-w-[26rem]", soft)}>{service.description}</p>
        <Link
          href={`/projects#${service.id}`}
          className="group mt-6 flex items-center gap-4 rounded-full py-1 pr-4 font-semibold lg:mt-auto lg:pt-8"
        >
          <span
            aria-hidden
            className={cn(
              "grid size-14 place-items-center rounded-full transition-transform duration-300 ease-out group-hover:rotate-45",
              round,
            )}
          >
            <ArrowUpRight className="size-6" />
          </span>
          {count > shown.length ? `See all ${count} projects` : "See this work"}
          <span className="sr-only"> in {service.title}</span>
        </Link>
      </div>
      <div className={cn("grid content-center gap-x-6 gap-y-7 lg:col-span-8", count > 1 && "sm:grid-cols-2")}>
        {shown.map((project, place) => (
          <ProjectTile
            key={project.slug}
            project={project}
            heading="h4"
            compact
            className={place > 1 ? "max-sm:hidden" : undefined}
            matClassName={cn(mat, count > 1 && allUpright(shown) && "aspect-[4/5]")}
            sizes={
              count > 1
                ? "(min-width: 1024px) 380px, (min-width: 640px) 45vw, 85vw"
                : "(min-width: 1024px) 760px, 85vw"
            }
          />
        ))}
      </div>
    </article>
  );
}
