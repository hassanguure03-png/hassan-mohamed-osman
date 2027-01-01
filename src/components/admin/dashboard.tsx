"use client";

import { getUser, logout, refreshSession } from "@netlify/identity";
import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { AlertDialog } from "radix-ui";
import { useEffect, useState, useTransition } from "react";

import { deleteProject, moveProject, type ActionResult } from "@/app/admin/actions";
import { Notice } from "@/components/admin/field";
import { IconButton, ProjectForm } from "@/components/admin/project-form";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";
import type { StoredProject } from "@/lib/project-store";
import { projectServices, type ServiceId } from "@/lib/services";

type Editing = { project: StoredProject | null; service: ServiceId };

/** A session lasts an hour. If it ran out, renew it and try the request once more. */
async function withSession<T>(run: () => Promise<T>, signedOut: (result: T) => boolean) {
  const result = await run();
  if (!signedOut(result)) return result;
  return (await refreshSession().catch(() => null)) ? run() : result;
}

export function Dashboard({
  initialProjects,
  email,
}: {
  initialProjects: StoredProject[];
  email: string;
}) {
  const [projects, setProjects] = useState(initialProjects);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [doomed, setDoomed] = useState<StoredProject | null>(null);
  const [message, setMessage] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    // Keeps the session fresh for as long as this tab is open.
    void getUser();
  }, []);

  function open(next: Editing | null) {
    setEditing(next);
    setMessage(null);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function run(action: () => Promise<ActionResult>, done: string | null) {
    startTransition(async () => {
      const result = await withSession(
        action,
        (answer) => !answer.ok && answer.reason === "signed-out",
      ).catch(() => ({ ok: false, reason: "failed" }) as const);
      if (result.ok) {
        setProjects(result.projects);
        setMessage(done ? { kind: "success", text: done } : null);
      } else if (result.reason === "signed-out") {
        window.location.reload();
      } else {
        setMessage({ kind: "error", text: "Lama samayn. Bogga dib u fur, kadibna mar kale isku day." });
      }
    });
  }

  if (editing) {
    return (
      <div className="shell py-8 md:py-12">
        <ProjectForm
          project={editing.project}
          service={editing.service}
          withSession={withSession}
          onCancel={() => open(null)}
          onSaved={(next) => {
            setProjects(next);
            open(null);
            setMessage({ kind: "success", text: "Waa la kaydiyay, bogguna waa la cusboonaysiiyay." });
          }}
        />
      </div>
    );
  }

  return (
    <div className="shell py-8 md:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[clamp(2rem,4vw,3rem)] leading-tight tracking-[-0.035em]">
            Mashaariicdaada
          </h1>
          <p className="mt-1 break-all text-muted-foreground">{email}</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button asChild variant="outline" className="h-11 px-5 text-base">
            <a href="/projects" target="_blank">
              Eeg bogga
              <ExternalLink aria-hidden />
            </a>
          </Button>
          <Button
            variant="outline"
            className="h-11 px-5 text-base"
            onClick={async () => {
              await logout().catch(() => undefined);
              window.location.replace("/admin");
            }}
          >
            Ka bax
          </Button>
        </div>
      </header>
      <div className="mt-6">{message && <Notice kind={message.kind}>{message.text}</Notice>}</div>

      {projectServices.map(({ id, title }) => {
        const group = projects.filter(({ service }) => service === id);
        return (
          <section
            key={id}
            aria-labelledby={`${id}-title`}
            className="mt-6 rounded-[1.5rem] bg-white p-5 shadow-frame md:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 id={`${id}-title`} className="font-display text-title">
                {title}
                <span className="ml-3 text-base font-medium text-muted-foreground tabular-nums">
                  {group.length}
                </span>
              </h2>
              <Button
                className="h-11 px-5 text-base"
                onClick={() => open({ project: null, service: id })}
              >
                <Plus aria-hidden />
                Ku dar mashruuc
                <span className="sr-only"> {title}</span>
              </Button>
            </div>
            {group.length === 0 ? (
              <p className="mt-4 text-muted-foreground">
                {site.showSampleProjects
                  ? "Weli waxba ma jiraan, markaa bogga waxaa ka muuqda sample. Marka aad mashruuc ku darto sample-ku wuu baxayaa."
                  : "Weli waxba ma jiraan, markaa adeeggani bogga kama muuqdo."}
              </p>
            ) : (
              <ol className="mt-4">
                {group.map((project, index) => (
                  <li
                    key={project.slug}
                    className="grid grid-cols-[6rem_1fr] items-center gap-x-4 gap-y-2 border-t py-4 md:grid-cols-[8rem_1fr_auto] md:gap-x-6"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-mist">
                      {/* eslint-disable-next-line @next/next/no-img-element -- small, owner-only preview */}
                      <img
                        src={`/media/${project.images[0].id}`}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 size-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-lg leading-snug font-semibold">
                        <Link
                          href={`/projects/${project.slug}`}
                          target="_blank"
                          prefetch={false}
                          className="hover:text-brand hover:underline"
                        >
                          {project.title}
                        </Link>
                      </h3>
                      <p className="mt-0.5 text-[0.9375rem] text-muted-foreground">
                        {[
                          project.year,
                          `${project.images.length} sawir`,
                          (project.video || project.link) && (project.video || id !== "graphic-design" ? "video" : "link"),
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </div>
                    <div className="col-span-2 flex items-center md:col-span-1">
                      <IconButton
                        label={`Kor u qaad: ${project.title}`}
                        disabled={pending || index === 0}
                        onClick={() => run(() => moveProject(project.slug, "up"), null)}
                      >
                        <ArrowUp aria-hidden />
                      </IconButton>
                      <IconButton
                        label={`Hoos u dhig: ${project.title}`}
                        disabled={pending || index === group.length - 1}
                        onClick={() => run(() => moveProject(project.slug, "down"), null)}
                      >
                        <ArrowDown aria-hidden />
                      </IconButton>
                      <IconButton
                        label={`Wax ka beddel: ${project.title}`}
                        disabled={pending}
                        onClick={() => open({ project, service: id })}
                      >
                        <Pencil aria-hidden />
                      </IconButton>
                      <IconButton
                        label={`Tirtir: ${project.title}`}
                        disabled={pending}
                        className="text-destructive"
                        onClick={() => setDoomed(project)}
                      >
                        <Trash2 aria-hidden />
                      </IconButton>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        );
      })}

      <AlertDialog.Root open={doomed !== null} onOpenChange={(isOpen) => !isOpen && setDoomed(null)}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 z-40 bg-ink/60" />
          <AlertDialog.Content
            lang="so"
            className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-[28rem] -translate-1/2 rounded-[1.5rem] bg-white p-6 shadow-frame focus:outline-none md:p-8"
          >
            <AlertDialog.Title className="font-display text-title">
              Ma tirtirtaa &ldquo;{doomed?.title}&rdquo;?
            </AlertDialog.Title>
            <AlertDialog.Description className="mt-3 text-muted-foreground">
              Mashruuca iyo sawirradiisa bogga waa laga saarayaa. Dib looma soo celin karo.
            </AlertDialog.Description>
            <div className="mt-6 flex flex-wrap gap-3">
              <AlertDialog.Action asChild>
                <Button
                  variant="destructive"
                  className="h-11 px-5 text-base"
                  onClick={() => doomed && run(() => deleteProject(doomed.slug), "Waa la tirtiray.")}
                >
                  Haa, tirtir
                </Button>
              </AlertDialog.Action>
              <AlertDialog.Cancel asChild>
                <Button variant="outline" className="h-11 px-5 text-base">
                  Iska daa
                </Button>
              </AlertDialog.Cancel>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </div>
  );
}
