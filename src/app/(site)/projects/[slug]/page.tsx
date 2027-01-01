import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CTASection } from "@/components/cta-section";
import { Dotted } from "@/components/heading";
import { PlaceholderNote } from "@/components/placeholder-note";
import { ProjectFrame } from "@/components/project-frame";
import { ProjectGallery } from "@/components/project-gallery";
import { SampleBadge, TechList } from "@/components/project-meta";
import { VideoFile, VideoPlayer } from "@/components/video-player";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";
import type { Project } from "@/lib/project-types";
import { getProject, getProjects } from "@/lib/projects";
import { serviceTitle } from "@/lib/services";
import { videoEmbed } from "@/lib/video";

// Render complete pages, so an unknown slug gets a real 404 status.
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const projects = await getProjects();
  // Next.js needs at least one entry; this one resolves to the not-found page.
  return projects.length > 0
    ? projects.map(({ slug }) => ({ slug }))
    : [{ slug: "none-yet" }];
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const result = await getProject((await params).slug);
  if (!result) return { title: "Project not found" };

  const { project } = result;
  const url = `/projects/${project.slug}`;
  return {
    title: project.title,
    description: project.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: site.name,
      title: project.title,
      description: project.description,
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.description,
    },
    robots: project.placeholder ? { index: false } : undefined,
  };
}

export default async function ProjectPage({
  params,
}: PageProps<"/projects/[slug]">) {
  const result = await getProject((await params).slug);
  if (!result) notFound();

  const { project, next } = result;
  const { caseStudy } = project;
  const embed = videoEmbed(project.liveUrl);

  return (
    <>
      <article>
        <header className="shell pt-8 md:pt-12">
          <Link
            href="/projects"
            className="group mb-8 inline-flex items-center gap-2 py-2 font-semibold text-brand md:mb-10"
          >
            <ArrowLeft
              aria-hidden
              className="size-4 transition-transform duration-200 ease-out group-hover:-translate-x-1"
            />
            All projects
          </Link>
          <div className="grid gap-x-8 gap-y-8 md:grid-cols-12">
            <div className="enter md:col-span-8">
              <SampleBadge project={project} />
              <h1 className="font-display text-display mt-5 first:mt-0">
                <Dotted>{project.title}</Dotted>
              </h1>
              <p className="text-lead mt-5 max-w-[40rem] text-muted-foreground">
                {project.description}
              </p>
              {project.placeholder && (
                <p className="mt-4 max-w-[40rem] text-muted-foreground">
                  This is a sample with invented artwork. A real project will
                  take its place.
                </p>
              )}
            </div>
            <ProjectActions project={project} />
          </div>
          <FactSheet project={project} />
        </header>

        <div className="bg-brand">
          <div className="shell py-[clamp(1.5rem,6vw,5.5rem)]">
            {project.video ? (
              <VideoFile video={project.video} title={project.title} poster={project.thumbnail} />
            ) : embed ? (
              <VideoPlayer
                src={embed}
                title={project.title}
                poster={project.thumbnail}
                portrait={/\/shorts\//.test(project.liveUrl ?? "")}
              />
            ) : (
              <ProjectFrame
                image={project.thumbnail}
                slug={project.slug}
                sizes="(min-width: 1344px) 1248px, 92vw"
                priority
              />
            )}
          </div>
        </div>

        <div className="shell py-10 empty:hidden md:py-16">
          <Prose
            title="Overview"
            body={project.longDescription}
            prompt="what the product is, in a short paragraph."
            project={project}
          />
          <Prose
            title="Problem"
            body={caseStudy.problem}
            prompt="what was slow, broken or missing before this existed, and for whom."
            project={project}
          />
          <Prose
            title="Solution"
            body={caseStudy.solution}
            prompt="what you built, and why this approach."
            project={project}
          />
          <Prose
            title="My role"
            body={caseStudy.roleDetail}
            prompt="which parts you owned, and who else was involved."
            project={project}
          />
        </div>

        <ProjectGallery project={project} />

        <div className="shell py-10 empty:hidden md:py-16">
          <Entries
            title="Key features"
            entries={caseStudy.features}
            prompt="three to five features, each with a sentence on what it does for the user."
            project={project}
          />
          <Entries
            title="Development process"
            entries={caseStudy.process}
            prompt="the main stages, from first idea to launch."
            project={project}
            ordered
          />
          <Prose
            title="Challenges"
            body={caseStudy.challenges}
            prompt="the hardest part, and how you solved it."
            project={project}
          />
          <Prose
            title="Results"
            body={caseStudy.results}
            prompt="what changed once it shipped. Only numbers you can stand behind."
            project={project}
          />
        </div>
      </article>

      {next && (
        <nav aria-label="Next project" className="border-t">
          <Link
            href={`/projects/${next.slug}`}
            className="group shell flex items-center justify-between gap-6 py-12 -outline-offset-4 md:py-16"
          >
            <span>
              <span className="text-muted-foreground">Next project</span>
              <span className="font-display text-display mt-1 block transition-colors duration-200 group-hover:text-brand">
                {next.title}
              </span>
            </span>
            <ArrowRight
              aria-hidden
              className="size-8 shrink-0 text-brand transition-transform duration-300 ease-out group-hover:translate-x-2 md:size-12"
              strokeWidth={1.5}
            />
          </Link>
        </nav>
      )}
      <CTASection />
    </>
  );
}

/** Whether to mark what is missing. Visitors see only what exists. */
const showSlots = (project: Project) =>
  project.placeholder && site.showPlaceholders;

function ProjectActions({ project }: { project: Project }) {
  const actions = [
    {
      label:
        project.category === "graphic-design" ? "View online" : "Watch video",
      // A video that plays on this page needs no button.
      href: videoEmbed(project.liveUrl) ? null : project.liveUrl,
      variant: "default" as const,
    },
    { label: "GitHub", href: project.githubUrl, variant: "outline" as const },
  ].filter(({ href }) => href || showSlots(project));

  return (
    <div className="flex flex-wrap items-start gap-3 md:col-span-4 md:justify-end md:pt-2">
      {actions.map(({ label, href, variant }) =>
        href ? (
          <Button key={label} asChild size="lg" variant={variant}>
            <a href={href} target="_blank" rel="noreferrer">
              {label}
              <ArrowUpRight aria-hidden />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </Button>
        ) : (
          <Button key={label} size="lg" variant={variant} disabled>
            {label}
          </Button>
        ),
      )}
      {actions.length === 0 && (
        <Button asChild size="lg">
          <Link href="/#contact">Discuss a similar project</Link>
        </Button>
      )}
    </div>
  );
}

function FactSheet({ project }: { project: Project }) {
  const missing = showSlots(project) ? "To be added" : null;
  const facts = [
    { label: "Service", value: serviceTitle(project.category) ?? missing },
    { label: "Role", value: project.role ?? missing },
    { label: "Year", value: project.year ?? missing },
    {
      label: "Technologies",
      value: project.technologies.length > 0 ? null : missing,
    },
  ].filter(({ value }) => value);
  const hasStack = project.technologies.length > 0;

  if (facts.length === 0 && !hasStack) return <div className="h-10 md:h-14" />;

  return (
    <dl className="my-10 grid grid-cols-2 gap-x-8 gap-y-6 border-t pt-6 md:my-14 md:grid-cols-12">
      {facts.map(({ label, value }) => (
        <div key={label} className="md:col-span-2">
          <dt className="text-[0.9375rem] text-muted-foreground">{label}</dt>
          <dd className="mt-1 font-semibold">{value}</dd>
        </div>
      ))}
      {hasStack && (
        <div className="col-span-2 md:col-span-6">
          <dt className="text-[0.9375rem] text-muted-foreground">
            Technology stack
          </dt>
          <dd className="mt-2">
            <TechList project={project} />
          </dd>
        </div>
      )}
    </dl>
  );
}

const row =
  "grid gap-x-8 gap-y-5 border-b py-10 last:border-b-0 md:grid-cols-12 md:py-14";

type BlockProps = { title: string; prompt: string; project: Project };

/** A titled passage. Missing copy shows a prompt while placeholders are on, and nothing on the live site. */
function Prose({
  title,
  body,
  prompt,
  project,
}: BlockProps & { body?: string | null }) {
  if (!body && !showSlots(project)) return null;
  return (
    <section className={row}>
      <h2 className="font-display text-title md:col-span-4">{title}</h2>
      <div className="md:col-span-8">
        {body ? (
          <p className="text-lead max-w-[42rem] whitespace-pre-line">{body}</p>
        ) : (
          <PlaceholderNote>{prompt}</PlaceholderNote>
        )}
      </div>
    </section>
  );
}

function Entries({
  title,
  entries,
  prompt,
  project,
  ordered,
}: BlockProps & {
  entries: { title: string; body: string }[];
  ordered?: boolean;
}) {
  if (entries.length === 0 && !showSlots(project)) return null;
  const List = ordered ? "ol" : "ul";
  return (
    <section className={row}>
      <h2 className="font-display text-title md:col-span-4">{title}</h2>
      <div className="md:col-span-8">
        {entries.length > 0 ? (
          <List
            className={
              ordered ? "grid gap-8" : "grid gap-x-8 gap-y-8 sm:grid-cols-2"
            }
          >
            {entries.map((entry, index) => (
              <li
                key={entry.title}
                className={ordered ? "grid grid-cols-[2.5rem_1fr]" : undefined}
              >
                {ordered && (
                  <span
                    aria-hidden
                    className="font-display text-xl text-brand tabular-nums"
                  >
                    {index + 1}
                  </span>
                )}
                <div>
                  <h3 className="text-lg font-semibold">{entry.title}</h3>
                  <p className="mt-1.5 max-w-[34rem] text-muted-foreground">
                    {entry.body}
                  </p>
                </div>
              </li>
            ))}
          </List>
        ) : (
          <PlaceholderNote>{prompt}</PlaceholderNote>
        )}
      </div>
    </section>
  );
}
