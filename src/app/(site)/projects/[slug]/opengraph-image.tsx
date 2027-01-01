import { site } from "@/content/site";
import { getProject, getProjects } from "@/lib/projects";
import { renderShareImage, shareImageSize } from "@/lib/share-image";

export const alt = `Project case study by ${site.name}`;
export const size = shareImageSize;
export const contentType = "image/png";

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.length > 0 ? projects.map(({ slug }) => ({ slug })) : [{ slug: "none-yet" }];
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const result = await getProject((await params).slug);
  return renderShareImage(result?.project.title ?? site.name, site.name);
}
