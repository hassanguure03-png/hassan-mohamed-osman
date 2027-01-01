import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { projects as contentProjects } from "@/content/projects";
import { site } from "@/content/site";
import { getDb } from "@/lib/db";
import { listStoredProjects, toProject } from "@/lib/project-store";
import { caseStudySchema, type Project } from "@/lib/project-types";
import { projectServices } from "@/lib/services";

/** Real projects, or null when nowhere to read them from is available. */
async function loadProjects(): Promise<Project[] | null> {
  const db = getDb();
  if (!db) return loadFromDashboard();

  try {
    const rows = await db.project.findMany({
      orderBy: { order: "asc" },
      include: { images: { orderBy: { order: "asc" } } },
    });
    return rows.map((row) => ({
      slug: row.slug,
      title: row.title,
      description: row.description,
      longDescription: row.longDescription,
      category: row.category,
      year: row.year,
      role: row.role,
      featured: row.featured,
      placeholder: row.placeholder,
      thumbnail: row.thumbnail
        ? {
            image: row.thumbnail,
            alt: row.thumbnailAlt,
            width: row.thumbnailWidth,
            height: row.thumbnailHeight,
          }
        : null,
      technologies: row.technologies,
      liveUrl: row.liveUrl,
      video: null,
      githubUrl: row.githubUrl,
      order: row.order,
      caseStudy: caseStudySchema.parse(row.caseStudy),
      images: row.images.map(({ image, alt, width, height }) => ({ image, alt, width, height })),
    }));
  } catch (error) {
    // A portfolio should stay up when its database does not.
    console.error("Could not load projects from the database", error);
    return null;
  }
}

async function loadFromDashboard(): Promise<Project[] | null> {
  try {
    return (await listStoredProjects()).map(toProject);
  } catch (error) {
    // The storage is out of reach during a build and in local development. On the live site a
    // failure is thrown instead, so the last good version of the page stays up.
    const building = process.env.NEXT_PHASE === "phase-production-build";
    const notConfigured = error instanceof Error && error.name === "MissingBlobsEnvironmentError";
    if (building || notConfigured) return null;
    throw error;
  }
}

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheTag("projects");

  const real = await loadProjects();
  // Without the real list, check again on the next visit.
  if (real) cacheLife("hours");
  else cacheLife({ stale: 30, revalidate: 1, expire: 86_400 });

  // A service shows its sample only until it has a real project.
  const samples = site.showSampleProjects
    ? contentProjects.filter(({ category }) => !real?.some((item) => item.category === category))
    : [];
  return [...(real ?? []), ...samples];
}

export async function getProjectsByService() {
  const projects = await getProjects();
  return projectServices
    .map((service) => ({
      ...service,
      projects: projects.filter(({ category }) => category === service.id),
    }))
    .filter((service) => service.projects.length > 0);
}

export async function getProject(slug: string) {
  const projects = await getProjects();
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) return null;
  return {
    project: projects[index],
    next: projects.length > 1 ? projects[(index + 1) % projects.length] : null,
  };
}
