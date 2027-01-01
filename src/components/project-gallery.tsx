import { ProjectFrame } from "@/components/project-frame";
import type { Project } from "@/lib/project-types";
import { cn } from "@/lib/utils";

/** Extra images. They sit in pairs; an odd one out leads at full width. */
export function ProjectGallery({ project }: { project: Project }) {
  const { images } = project;
  if (images.length === 0) return null;

  return (
    <section aria-label="More images" className="bg-white py-16 md:py-24">
      <ul className="shell grid gap-6 md:grid-cols-2 md:items-center md:gap-8">
        {images.map((image, index) => {
          const wide = index === 0 && images.length % 2 === 1;
          return (
            <li key={image.image} className={cn("reveal", wide && "md:col-span-2")}>
              <ProjectFrame
                image={image}
                slug={project.slug}
                file={`screen-${index + 1}.png`}
                sizes={wide ? "(min-width: 1344px) 1248px, 92vw" : "(min-width: 768px) 46vw, 92vw"}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
