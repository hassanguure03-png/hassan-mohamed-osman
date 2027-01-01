import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { SectionHeader } from "@/components/section-header";
import { ServicePanel } from "@/components/service-panel";
import { Button } from "@/components/ui/button";
import { getProjectsByService } from "@/lib/projects";

export async function ProjectsSection() {
  const services = await getProjectsByService();

  return (
    <section id="projects" aria-labelledby="projects-title" className="section-y pt-0!">
      <div className="shell">
        <SectionHeader id="projects-title" title="Selected projects" />
        {services.length > 0 ? (
          <div className="mt-12 grid gap-6 md:mt-16 lg:gap-10">
            {services.map((service, index) => (
              <ServicePanel key={service.id} service={service} index={index} />
            ))}
          </div>
        ) : (
          <EmptyProjects />
        )}
        {services.length > 0 && (
          <p className="mt-12 md:mt-16">
            <Button asChild size="lg" variant="outline">
              <Link href="/projects">
                See all projects
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          </p>
        )}
      </div>
    </section>
  );
}

export function EmptyProjects() {
  return (
    <p className="text-lead mt-12 max-w-[36rem] border-t pt-8 text-muted-foreground">
      New work is on its way. Until then,{" "}
      <Link href="/#contact" className="text-link text-brand">
        ask me about recent work
      </Link>
      .
    </p>
  );
}
