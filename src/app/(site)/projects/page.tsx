import type { Metadata } from "next";

import { CTASection } from "@/components/cta-section";
import { allUpright, ProjectTile } from "@/components/project-tile";
import { EmptyProjects } from "@/components/projects-section";
import { site } from "@/content/site";
import { getProjectsByService } from "@/lib/projects";

const description = `Graphic design, motion graphics and video editing by ${site.name}.`;

export const metadata: Metadata = {
  title: "Projects",
  description,
  alternates: { canonical: "/projects" },
  openGraph: { url: "/projects", siteName: site.name, title: "Projects", description },
  twitter: { card: "summary_large_image", title: "Projects", description },
};

export default async function ProjectsPage() {
  const services = await getProjectsByService();

  return (
    <>
      <section className="shell pt-16 pb-24 md:pt-24 md:pb-36">
        <h1 className="enter font-display text-display">All projects</h1>
        {services.length > 1 && (
          <nav aria-label="Services" className="mt-8 flex flex-wrap gap-2.5 md:mt-10">
            {services.map(({ id, title }) => (
              <a
                key={id}
                href={`#${id}`}
                className="rounded-full border border-ink/20 bg-white px-5 py-2.5 font-semibold transition-colors duration-200 hover:border-brand hover:bg-brand hover:text-white"
              >
                {title}
              </a>
            ))}
          </nav>
        )}
        {services.map((service, group) => (
          <section
            key={service.id}
            id={service.id}
            aria-labelledby={`${service.id}-title`}
            className="mt-16 scroll-mt-28 border-t pt-10 md:mt-24 md:pt-14"
          >
            <h2
              id={`${service.id}-title`}
              className="font-display text-[clamp(2rem,4vw,3.25rem)] leading-none tracking-[-0.035em]"
            >
              {service.title}
            </h2>
            <p className="text-lead mt-4 max-w-[36rem] text-muted-foreground">
              {service.description}
            </p>
            <div className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:gap-x-12">
              {service.projects.map((project, index) => (
                <ProjectTile
                  key={project.slug}
                  project={project}
                  heading="h3"
                  matClassName={allUpright(service.projects) ? "aspect-square" : undefined}
                  sizes="(min-width: 768px) 45vw, 90vw"
                  eager={group === 0 && index === 0}
                />
              ))}
            </div>
          </section>
        ))}
        {services.length === 0 && <EmptyProjects />}
      </section>
      <CTASection />
    </>
  );
}
