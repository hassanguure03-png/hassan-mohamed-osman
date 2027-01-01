import "server-only";

import { getStore } from "@netlify/blobs";
import { z } from "zod";

import type { Project } from "@/lib/project-types";
import { serviceIds } from "@/lib/services";

/**
 * Projects added in the dashboard. Each is one JSON entry in Netlify Blobs, and each picture is
 * another entry, served by src/app/media/[id]/route.ts.
 */
export const mediaId = /^[0-9a-f-]{36}\.(webp|jpg|png|gif)$/;

export const videoId = /^[0-9a-f-]{36}\.(mp4|webm)$/;
/** Videos are stored and served in parts, because a function can neither take nor send a whole one. */
export const VIDEO_PART = 2 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

const text = (max: number) => z.string().trim().max(max);

export const projectInput = z.object({
  title: text(90).min(1, "title"),
  description: text(600),
  service: z.enum(serviceIds),
  year: z.number().int().min(1990).max(2100).nullable(),
  link: z
    .url({ protocol: /^https?$/ })
    .max(500)
    .nullable(),
  video: z
    .object({
      id: z.string().regex(videoId),
      width: z.number().int().min(1).max(8000),
      height: z.number().int().min(1).max(8000),
    })
    .nullable()
    .default(null),
  images: z
    .array(
      z.object({
        id: z.string().regex(mediaId),
        alt: text(200),
        width: z.number().int().min(1).max(20000),
        height: z.number().int().min(1).max(20000),
      }),
    )
    .min(1, "images")
    .max(20),
});

const storedProject = projectInput.extend({ slug: z.string(), order: z.number() });

export type ProjectInput = z.infer<typeof projectInput>;
export type StoredProject = z.infer<typeof storedProject>;

/**
 * Next.js keeps a copy of each fetch response, and throwing away an unread body then waits forever.
 * The Blobs client does that whenever an entry is missing, so those bodies are read to the end here.
 */
const readErrors: typeof fetch = async (input, init) => {
  const response = await fetch(input, { ...init, cache: "no-store" });
  if (response.ok) return response;
  await response.arrayBuffer();
  const { status, statusText, headers } = response;
  return new Response(null, { status, statusText, headers });
};

// Strong reads, so a change shows up the moment it is saved.
const store = (name: string) => getStore({ name, consistency: "strong", fetch: readErrors });
const projectStore = () => store("projects");
const mediaStore = () => store("project-media");

export const validSlug = (slug: string) => /^[a-z0-9-]{1,80}$/.test(slug);

export async function listStoredProjects(): Promise<StoredProject[]> {
  const entriesStore = projectStore();
  const { blobs } = await entriesStore.list();
  const entries = await Promise.all(blobs.map(({ key }) => entriesStore.get(key, { type: "json" })));
  return entries
    .flatMap((entry) => {
      const parsed = storedProject.safeParse(entry);
      return parsed.success ? [parsed.data] : [];
    })
    .sort((a, b) => a.order - b.order);
}

export async function readStoredProject(slug: string): Promise<StoredProject | null> {
  const parsed = storedProject.safeParse(await projectStore().get(slug, { type: "json" }));
  return parsed.success ? parsed.data : null;
}

export const writeStoredProject = (project: StoredProject) =>
  projectStore().setJSON(project.slug, project);

export const removeStoredProject = (slug: string) => projectStore().delete(slug);

export const writeMedia = (id: string, data: ArrayBuffer) => mediaStore().set(id, data);
export const readMedia = (id: string) => mediaStore().get(id, { type: "arrayBuffer" });
export const removeMedia = (ids: string[]) =>
  Promise.all(ids.map((id) => mediaStore().delete(id)));

const partKey = (id: string, index: number) => `${id}.parts/${String(index).padStart(4, "0")}`;

export const writeVideoPart = (id: string, index: number, data: ArrayBuffer) =>
  mediaStore().set(partKey(id, index), data);

export const readVideoPart = (id: string, index: number) =>
  mediaStore().get(partKey(id, index), { type: "arrayBuffer" });

/** Written last, so a video that did not arrive whole is never served. */
export const writeVideoSize = (id: string, size: number) => mediaStore().setJSON(id, { size });

export async function readVideoSize(id: string): Promise<number | null> {
  const info = (await mediaStore().get(id, { type: "json" })) as { size?: number } | null;
  return info?.size ?? null;
}

export async function countVideoParts(id: string) {
  return (await mediaStore().list({ prefix: `${id}.parts/` })).blobs.length;
}

export async function removeVideo(id: string) {
  const { blobs } = await mediaStore().list({ prefix: `${id}.parts/` });
  await removeMedia([id, ...blobs.map(({ key }) => key)]);
}

export function toProject(stored: StoredProject): Project {
  const [thumbnail, ...images] = stored.images.map(({ id, alt, width, height }) => ({
    image: `/media/${id}`,
    alt: alt || stored.title,
    width,
    height,
  }));
  return {
    slug: stored.slug,
    title: stored.title,
    description: stored.description,
    longDescription: null,
    category: stored.service,
    year: stored.year,
    role: null,
    featured: true,
    placeholder: false,
    thumbnail,
    technologies: [],
    liveUrl: stored.link,
    video: stored.video && {
      url: `/media/${stored.video.id}`,
      width: stored.video.width,
      height: stored.video.height,
    },
    githubUrl: null,
    order: stored.order,
    caseStudy: { features: [], process: [] },
    images,
  };
}
