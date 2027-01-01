import type { Project } from "@/lib/project-types";
import type { ServiceId } from "@/lib/services";

/**
 * One invented sample per service. Real projects are added at /admin, and a service stops showing
 * its sample once it has one.
 *
 * Projects can also be kept here or in a database. Put pictures in /public/projects/<slug>/, and
 * with a database connected run `npm run db:seed` after editing.
 *
 * A finished entry looks like this:
 *
 *   {
 *     slug: "my-product",
 *     title: "My Product",
 *     description: "What it is, and who it was for, in one sentence.",
 *     longDescription: "The overview paragraph of the case study.",
 *     category: "graphic-design", // an id from src/lib/services.ts
 *     year: 2026,
 *     role: "Design and fullstack engineering",
 *     featured: true,
 *     placeholder: false,
 *     thumbnail: { image: "/projects/my-product/cover.png", alt: "Dashboard showing…", width: 2400, height: 1500 },
 *     technologies: ["Next.js", "TypeScript", "PostgreSQL"],
 *     liveUrl: "https://…",
 *     video: null,
 *     githubUrl: null,
 *     order: 1,
 *     caseStudy: { problem: "…", solution: "…", features: [{ title: "…", body: "…" }], process: [] },
 *     images: [],
 *   }
 */
const sample = (
  order: number,
  category: ServiceId,
  slug: string,
  title: string,
  description: string,
  alts: [cover: string, ...screens: string[]],
): Project => {
  const [thumbnail, ...images] = alts.map((alt, index) => ({
    image: `/projects/${slug}/${index === 0 ? "cover" : `screen-${index}`}.png`,
    alt: `Sample artwork: ${alt}`,
    width: 2400,
    height: 1500,
  }));
  return {
    slug,
    title,
    description,
    longDescription: null,
    category,
    year: null,
    role: null,
    featured: true,
    placeholder: true,
    thumbnail,
    technologies: [],
    liveUrl: null,
    video: null,
    githubUrl: null,
    order,
    caseStudy: { features: [], process: [] },
    images,
  };
};

/** Invented work with drawn pictures, standing in until the real projects arrive. */
export const projects: Project[] = [
  sample(
    1,
    "graphic-design",
    "sample-coffee-brand",
    "Coffee brand identity",
    "A logo, packaging and posters for a small coffee roaster.",
    [
      "three coffee bags in green, cream and dark red, each with a large coffee bean",
      "three posters with coffee beans and a rising sun",
      "the logo beside the typeface and colours of the brand",
    ],
  ),
  sample(
    2,
    "motion-graphics",
    "sample-logo-animation",
    "Logo animation",
    "A three-second opening in which a single dot grows into the full logo.",
    [
      "a ring-shaped logo in pink, violet and green, with a playback bar below",
      "a storyboard of six frames, from a dot to the finished logo",
      "the timing curves and keyframes behind the movement",
    ],
  ),
  sample(
    3,
    "video-editing",
    "sample-travel-film",
    "Short travel film",
    "A travel film cut to music, with voice-over, colour grading and titles.",
    [
      "the title The long way home over mountains at sunset",
      "an editing timeline with video, voice and music tracks",
      "three scenes before and after colour grading",
    ],
  ),
];
