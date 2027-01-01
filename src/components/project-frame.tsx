import Image from "next/image";

import type { ProjectImage } from "@/lib/project-types";
import { cn } from "@/lib/utils";

type ProjectFrameProps = {
  image: ProjectImage | null;
  /** Where the missing screenshot should go; shown on the placeholder. */
  slug: string;
  file?: string;
  sizes: string;
  priority?: boolean;
  className?: string;
};

/**
 * A piece of work at its own proportions, never cropped. Tall pieces are narrowed to fit the window;
 * very tall ones, such as long page layouts, stay wide enough to read.
 */
export function ProjectFrame({
  image,
  slug,
  file = "cover.png",
  sizes,
  priority,
  className,
}: ProjectFrameProps) {
  return (
    <div
      className={cn(
        "mx-auto overflow-hidden rounded-lg bg-white shadow-frame ring-1 ring-ink/10",
        className,
      )}
      style={
        image ? { maxWidth: `max(20rem, ${((88 * image.width) / image.height).toFixed(1)}svh)` } : undefined
      }
    >
      {image ? (
        <Image
          src={image.image}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes={sizes}
          preload={priority}
          unoptimized={image.image.endsWith(".gif")}
          className="h-auto w-full"
        />
      ) : (
        <div className="flex aspect-[16/10] flex-col items-center justify-center gap-1 bg-mist p-4 text-center">
          <p className="font-semibold">Screenshot to be added</p>
          <p className="text-sm text-muted-foreground">
            public/projects/{slug}/{file}
          </p>
        </div>
      )}
    </div>
  );
}
