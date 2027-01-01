import { Badge } from "@/components/ui/badge";
import type { Project } from "@/lib/project-types";
import { serviceTitle } from "@/lib/services";
import { cn } from "@/lib/utils";

type MetaProps = { project: Project; className?: string };

/** Says plainly that an entry is a stand-in, not real work. */
export function SampleBadge({ project }: { project: Project }) {
  if (!project.placeholder) return null;
  return (
    <Badge className="bg-white px-3.5 py-1.5 text-[0.8125rem] font-semibold text-ink ring-1 ring-ink/15">
      Sample project
    </Badge>
  );
}

/** Category, role and year on one line. Skips whatever is missing. */
export function ProjectFacts({ project, className }: MetaProps) {
  const facts = project.placeholder
    ? []
    : [serviceTitle(project.category), project.role, project.year].filter(Boolean);
  if (facts.length === 0) return null;

  return (
    <ul
      className={cn(
        "flex flex-wrap gap-x-5 gap-y-1 text-[0.9375rem] text-muted-foreground",
        className,
      )}
    >
      {facts.map((fact) => (
        <li key={fact}>{fact}</li>
      ))}
    </ul>
  );
}

export function TechList({ project, className }: MetaProps) {
  const { technologies } = project;
  if (technologies.length === 0) return null;

  return (
    <ul aria-label="Technologies" className={cn("flex flex-wrap gap-2", className)}>
      {technologies.map((name) => (
        <li key={name}>
          <Badge variant="outline" className="border-current/25 px-3 py-1 text-[0.8125rem] text-current">
            {name}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
