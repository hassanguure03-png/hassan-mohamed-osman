import {
  Clapperboard,
  CodeXml,
  GraduationCap,
  Megaphone,
  Palette,
  PanelsTopLeft,
  Plus,
  Shapes,
  type LucideIcon,
} from "lucide-react";

import { SectionHeader } from "@/components/section-header";
import { services, type Service } from "@/content/site";

/** In the same order as the services. */
const icons: LucideIcon[] = [
  Palette,
  Clapperboard,
  Shapes,
  Megaphone,
  PanelsTopLeft,
  CodeXml,
  GraduationCap,
];

export function WorkSection() {
  return (
    <section id="work" aria-labelledby="work-title" className="section-y">
      <div className="shell grid gap-x-8 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <SectionHeader id="work-title" title="What I do">
              <p>Design, video, marketing and web, from one person. Choose a service to read more.</p>
            </SectionHeader>
          </div>
        </div>
        <div className="border-t border-ink/20 lg:col-span-7">
          {services.map((service, index) => (
            <WorkItem
              key={service.title}
              service={service}
              Icon={icons[index % icons.length]}
              open={index === 0}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function WorkItem({
  service: { title, description },
  Icon,
  open,
}: {
  service: Service;
  Icon: LucideIcon;
  open: boolean;
}) {
  return (
    // Sharing a name makes the browser keep only one open at a time.
    <details name="services" open={open} className="group border-b border-ink/20">
      <summary className="flex cursor-pointer list-none items-center gap-5 py-5 md:py-6 [&::-webkit-details-marker]:hidden">
        <span
          aria-hidden
          className="grid size-13 shrink-0 place-items-center rounded-lg bg-white text-brand transition-colors duration-300 group-open:bg-brand group-open:text-white group-hover:bg-brand group-hover:text-white"
        >
          <Icon className="size-6" strokeWidth={1.75} />
        </span>
        <h3 className="font-display text-title flex-1">{title}</h3>
        <Plus
          aria-hidden
          className="size-6 shrink-0 transition-transform duration-300 ease-out group-open:rotate-45"
        />
      </summary>
      <p className="text-lead max-w-[38rem] pb-8 text-muted-foreground sm:pl-18">{description}</p>
    </details>
  );
}
