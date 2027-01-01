import { AboutSection } from "@/components/about-section";
import { Clients } from "@/components/clients";
import { ContactSection } from "@/components/contact-section";
import { Hero } from "@/components/hero";
import { JsonLd } from "@/components/json-ld";
import { ProjectsSection } from "@/components/projects-section";
import { TechStack } from "@/components/tech-stack";
import { WorkSection } from "@/components/work-section";
import { site, stack } from "@/content/site";
import { siteUrl } from "@/lib/site-url";

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: site.name,
          jobTitle: site.role,
          description: site.statement,
          url: siteUrl,
          email: `mailto:${site.email}`,
          knowsAbout: stack.flatMap(({ items }) => items.map(({ name }) => name)),
          sameAs: [site.social.github, site.social.linkedin].filter(Boolean),
        }}
      />
      <Hero />
      <Clients />
      <WorkSection />
      <ProjectsSection />
      <AboutSection />
      <TechStack />
      <ContactSection />
    </>
  );
}
