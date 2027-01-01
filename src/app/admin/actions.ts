"use server";

import { randomUUID } from "node:crypto";

import { updateTag } from "next/cache";

import { getSession } from "@/lib/admin/session";
import {
  listStoredProjects,
  projectInput,
  readStoredProject,
  removeMedia,
  removeStoredProject,
  removeVideo,
  validSlug,
  writeStoredProject,
  type StoredProject,
} from "@/lib/project-store";

export type ActionResult =
  | { ok: true; projects: StoredProject[] }
  | { ok: false; reason: "signed-out" | "invalid" | "missing" | "failed" };

/** Checks who is asking, runs the change, then refreshes the public pages. */
async function change(
  run: () => Promise<"invalid" | "missing" | void>,
): Promise<ActionResult> {
  if ((await getSession()).state !== "admin") return { ok: false, reason: "signed-out" };
  try {
    const problem = await run();
    if (problem) return { ok: false, reason: problem };
    updateTag("projects");
    return { ok: true, projects: await listStoredProjects() };
  } catch (error) {
    console.error("Dashboard: the change was not saved", error);
    return { ok: false, reason: "failed" };
  }
}

const slugFrom = (title: string) => {
  const base = title
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
  return `${base || "project"}-${randomUUID().slice(0, 6)}`;
};

export async function saveProject(slug: string | null, input: unknown): Promise<ActionResult> {
  return change(async () => {
    const parsed = projectInput.safeParse(input);
    if (!parsed.success || (slug !== null && !validSlug(slug))) return "invalid";

    if (slug === null) {
      // New work goes first.
      const first = (await listStoredProjects())[0]?.order ?? 0;
      await writeStoredProject({ ...parsed.data, slug: slugFrom(parsed.data.title), order: first - 1 });
      return;
    }
    const before = await readStoredProject(slug);
    if (!before) return "missing";
    await writeStoredProject({ ...parsed.data, slug, order: before.order });
    const kept = new Set(parsed.data.images.map(({ id }) => id));
    await removeMedia(before.images.map(({ id }) => id).filter((id) => !kept.has(id)));
    if (before.video && before.video.id !== parsed.data.video?.id) await removeVideo(before.video.id);
  });
}

export async function deleteProject(slug: string): Promise<ActionResult> {
  return change(async () => {
    const project = validSlug(slug) ? await readStoredProject(slug) : null;
    if (!project) return "missing";
    await removeStoredProject(slug);
    await removeMedia(project.images.map(({ id }) => id));
    if (project.video) await removeVideo(project.video.id);
  });
}

/** Swaps a project with its neighbour in the same service. */
export async function moveProject(slug: string, direction: "up" | "down"): Promise<ActionResult> {
  return change(async () => {
    const all = await listStoredProjects();
    const project = all.find((item) => item.slug === slug);
    if (!project) return "missing";
    const group = all.filter((item) => item.service === project.service);
    const other = group[group.indexOf(project) + (direction === "up" ? -1 : 1)];
    if (!other) return;
    await writeStoredProject({ ...project, order: other.order });
    await writeStoredProject({ ...other, order: project.order });
  });
}
