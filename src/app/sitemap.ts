import type { MetadataRoute } from "next";

import { getProjects } from "@/lib/projects";
import { siteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = (await getProjects()).filter((project) => !project.placeholder);
  return [
    { url: siteUrl, priority: 1 },
    { url: `${siteUrl}/projects`, priority: 0.8 },
    ...projects.map(({ slug }) => ({ url: `${siteUrl}/projects/${slug}`, priority: 0.7 })),
  ];
}
