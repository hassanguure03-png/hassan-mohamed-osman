import { Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ProjectFacts, SampleBadge } from "@/components/project-meta";
import type { Project } from "@/lib/project-types";
import { cn } from "@/lib/utils";

/** True when every piece is upright, such as phone videos. Their mats are then taller too. */
export const allUpright = (projects: Project[]) =>
  projects.every(({ thumbnail }) => thumbnail && thumbnail.width / thumbnail.height < 0.85);

type ProjectTileProps = {
  project: Project;
  heading: "h3" | "h4";
  sizes: string;
  eager?: boolean;
  /** Title only, for the panels on the home page. */
  compact?: boolean;
  /** For panels on a coloured background. */
  className?: string;
  matClassName?: string;
};

/**
 * One project. Posters, square posts and wide frames all sit whole on the same mat, so a grid
 * stays even without cropping anyone's work.
 */
export function ProjectTile({
  project,
  heading: Heading,
  sizes,
  eager,
  compact,
  className,
  matClassName,
}: ProjectTileProps) {
  const { thumbnail } = project;
  // Art that is already close to the shape of the mat fills it edge to edge.
  const ratio = thumbnail ? thumbnail.width / thumbnail.height : 1.6;
  const fills = ratio > 1.5 && ratio < 1.8;
  const isVideo = Boolean(project.video) || (Boolean(project.liveUrl) && project.category !== "graphic-design");

  return (
    <article className={cn("group/tile relative", className)}>
      <div
        className={cn(
          "relative overflow-hidden rounded-xl bg-white ring-1 ring-ink/10",
          fills ? undefined : "aspect-[16/10]",
          matClassName,
        )}
        style={fills ? { aspectRatio: ratio } : undefined}
      >
        {thumbnail && !fills && (
          // The same picture, blurred, in place of empty bands beside tall or square work.
          <Image
            src={thumbnail.image}
            alt=""
            fill
            sizes="96px"
            className="scale-125 object-cover opacity-70 blur-2xl"
          />
        )}
        {thumbnail && (
          <div className={cn("absolute", fills ? "inset-0" : "inset-[5%] drop-shadow-lg")}>
            <Image
              src={thumbnail.image}
              alt={thumbnail.alt}
              fill
              sizes={sizes}
              preload={eager}
              unoptimized={thumbnail.image.endsWith(".gif")}
              className="object-contain transition-transform duration-700 ease-out motion-safe:group-hover/tile:scale-[1.03]"
            />
          </div>
        )}
        {isVideo && (
          <span
            aria-hidden
            className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-full bg-white text-brand shadow-frame"
          >
            <Play className="ml-0.5 size-4.5 fill-current" />
          </span>
        )}
      </div>
      <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-2", compact ? "mt-3" : "mt-5")}>
        <Heading
          className={cn(
            compact ? "text-lg leading-snug font-semibold" : "font-display text-title",
          )}
        >
          <Link
            href={`/projects/${project.slug}`}
            className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-4 focus-visible:after:outline-current"
          >
            {project.title}
            {isVideo && <span className="sr-only"> (video)</span>}
          </Link>
        </Heading>
        <SampleBadge project={project} />
      </div>
      {!compact && (
        <>
          {project.description && (
            <p className="mt-2 max-w-[34rem] text-muted-foreground">{project.description}</p>
          )}
          <ProjectFacts project={{ ...project, category: null }} className="mt-2" />
        </>
      )}
    </article>
  );
}
