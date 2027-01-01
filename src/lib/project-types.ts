import { z } from "zod";

/** Long-form case study copy. Stored as JSON because it is only ever read whole. */
export const caseStudySchema = z.object({
  problem: z.string().optional(),
  solution: z.string().optional(),
  roleDetail: z.string().optional(),
  features: z.array(z.object({ title: z.string(), body: z.string() })).default([]),
  process: z.array(z.object({ title: z.string(), body: z.string() })).default([]),
  challenges: z.string().optional(),
  results: z.string().optional(),
});

export type CaseStudy = z.infer<typeof caseStudySchema>;

export type ProjectImage = { image: string; alt: string; width: number; height: number };

export type Project = {
  slug: string;
  title: string;
  description: string;
  longDescription: string | null;
  /** A service id from src/lib/services.ts. Projects are grouped by it. */
  category: string | null;
  year: number | null;
  role: string | null;
  featured: boolean;
  /** True for the sample entries: labelled as such, and kept out of search engines. */
  placeholder: boolean;
  thumbnail: ProjectImage | null;
  technologies: string[];
  liveUrl: string | null;
  /** A video file that plays on the project page. */
  video: { url: string; width: number; height: number } | null;
  githubUrl: string | null;
  order: number;
  caseStudy: CaseStudy;
  images: ProjectImage[];
};
