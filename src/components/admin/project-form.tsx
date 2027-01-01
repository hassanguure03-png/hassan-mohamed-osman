"use client";

import { ArrowLeft, ArrowRight, Film, ImagePlus, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { saveProject, type ActionResult } from "@/app/admin/actions";
import { Field, inputClass, Notice } from "@/components/admin/field";
import { ImageProblem, prepareImage } from "@/components/admin/prepare-image";
import { prepareVideo } from "@/components/admin/prepare-video";
import { Button } from "@/components/ui/button";
import type { StoredProject } from "@/lib/project-store";
import { projectServices, type ServiceId } from "@/lib/services";
import { videoEmbed } from "@/lib/video";
import { cn } from "@/lib/utils";

const MAX_IMAGES = 20;
const MAX_VIDEO_MB = 100;
/** The same size as VIDEO_PART on the server. */
const PART_BYTES = 2 * 1024 * 1024;

/** A picture already on the site has an id; a new one still has its file. */
type Picture = {
  key: string;
  preview: string;
  alt: string;
  id?: string;
  file?: File;
  width?: number;
  height?: number;
};

/** As with pictures: a video on the site has an id, a new one still has its file. */
type Video = { preview: string; width: number; height: number; id?: string; file?: File };

type ProjectFormProps = {
  project: StoredProject | null;
  service: ServiceId;
  /** Runs a request, renewing the session and trying once more if it has run out. */
  withSession: <T>(run: () => Promise<T>, signedOut: (result: T) => boolean) => Promise<T>;
  onSaved: (projects: StoredProject[], service: ServiceId) => void;
  onCancel: () => void;
};

const parseLink = (value: string) => {
  const text = value.trim();
  if (!text) return null;
  const link = /^https?:\/\//i.test(text) ? text : `https://${text}`;
  return URL.canParse(link) && new URL(link).hostname.includes(".") ? link : undefined;
};

export function ProjectForm({ project, service, withSession, onSaved, onCancel }: ProjectFormProps) {
  const [chosen, setChosen] = useState<ServiceId>(project?.service ?? service);
  const [link, setLink] = useState(project?.link ?? "");
  const [pictures, setPictures] = useState<Picture[]>(
    () =>
      project?.images.map((image) => ({
        ...image,
        key: image.id,
        preview: `/media/${image.id}`,
      })) ?? [],
  );
  const [video, setVideo] = useState<Video | null>(
    () =>
      project?.video ? { ...project.video, preview: `/media/${project.video.id}` } : null,
  );
  const [readingVideo, setReadingVideo] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [dropping, setDropping] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const isVideo = chosen !== "graphic-design";

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView({ block: "center" });
  }, [error]);

  function addFiles(files: FileList | null) {
    if (!files?.length) return;
    const images = [...files].filter((file) => /^image\/(jpeg|png|webp|gif)$/.test(file.type));
    const room = MAX_IMAGES - pictures.length;
    setError(
      images.length < files.length
        ? "Faylasha qaar lama qaadan. Isticmaal JPG, PNG, WebP ama GIF."
        : images.length > room
          ? `Mashruuc wuxuu qaadaa ugu badnaan ${MAX_IMAGES} sawir.`
          : null,
    );
    setDirty(true);
    setPictures([
      ...pictures,
      ...images.slice(0, room).map((file) => ({
        key: crypto.randomUUID(),
        preview: URL.createObjectURL(file),
        alt: "",
        file,
      })),
    ]);
  }

  async function addVideo(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (!/^video\/(mp4|webm|quicktime)$/.test(file.type)) {
      return setError("Video-ga u soo saar MP4 (H.264).");
    }
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
      return setError(`Video-gu waa ka weyn yahay ${MAX_VIDEO_MB} MB. Yaree, ama link YouTube isticmaal.`);
    }
    setReadingVideo(true);
    try {
      const { width, height, cover } = await prepareVideo(file);
      setVideo({ file, width, height, preview: URL.createObjectURL(file) });
      setDirty(true);
      if (cover) {
        const still = { key: crypto.randomUUID(), preview: URL.createObjectURL(cover), alt: "", file: cover };
        setPictures((current) => (current.length > 0 ? current : [still]));
      }
    } catch {
      setError("Video-gan browser-ku ma furi karo. MP4 (H.264) u soo saar.");
    }
    setReadingVideo(false);
  }

  function move(index: number, by: number) {
    const next = [...pictures];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    setPictures(next);
    setDirty(true);
  }

  async function upload(picture: Picture): Promise<Picture> {
    if (picture.id || !picture.file) return picture;
    const { data, width, height } = await prepareImage(picture.file);
    const response = await withSession(
      () => fetch("/admin/upload", { method: "POST", body: data }),
      ({ status }) => status === 401,
    );
    if (!response.ok) throw new Error(response.status === 401 ? "signed-out" : "upload");
    const { id } = (await response.json()) as { id: string };
    return { ...picture, id, width, height };
  }

  async function uploadVideo({ file, width, height }: Video) {
    if (!file) throw new Error("upload");
    const id = `${crypto.randomUUID()}.${file.type === "video/webm" ? "webm" : "mp4"}`;
    const send = async (query: string, body?: Blob) => {
      const response = await withSession(
        () => fetch(`/admin/upload?video=${id}&${query}`, { method: "POST", body }),
        ({ status }) => status === 401,
      );
      if (!response.ok) throw new Error(response.status === 401 ? "signed-out" : "upload");
    };
    for (let start = 0; start < file.size; start += PART_BYTES) {
      setProgress(`Video-ga waa la dirayaa… ${Math.round((start / file.size) * 100)}%`);
      await send(`part=${start / PART_BYTES}`, file.slice(start, start + PART_BYTES));
    }
    await send(`size=${file.size}`);
    return { id, width, height };
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsedLink = parseLink(link);
    if (pictures.length === 0) return setError("Ugu yaraan hal sawir geli.");
    if (parsedLink === undefined) return setError("Link-ga ma saxna. Koobi ka soo qaado browser-ka.");

    setError(null);
    const ready = [...pictures];
    let current = 0;
    try {
      const fresh = ready.filter(({ id }) => !id).length;
      let sent = 0;
      for (; current < ready.length; current++) {
        if (!ready[current].id) setProgress(`Sawirka ${++sent} ee ${fresh} waa la dirayaa…`);
        ready[current] = await upload(ready[current]);
      }
      let sentVideo = video?.id ? { id: video.id, width: video.width, height: video.height } : null;
      if (video && !sentVideo) {
        sentVideo = await uploadVideo(video);
        setVideo({ ...sentVideo, preview: video.preview });
      }
      setProgress("Waa la kaydinayaa…");

      const year = String(form.get("year") ?? "").trim();
      const input = {
        title: form.get("title"),
        description: form.get("description"),
        service: chosen,
        year: year ? Number(year) : null,
        link: parsedLink,
        video: sentVideo,
        images: ready.map(({ id, alt, width, height }) => ({ id, alt, width, height })),
      };
      const result = await withSession<ActionResult>(
        () => saveProject(project?.slug ?? null, input),
        (answer) => !answer.ok && answer.reason === "signed-out",
      );
      if (result.ok) return onSaved(result.projects, chosen);
      setError(
        {
          "signed-out": "Waqtigii login-ka wuu dhacay. Tab kale ka gal /admin, kadibna halkan mar kale ka kaydi.",
          invalid: "Wax baan saxnayn. Cinwaanka, sanadka iyo link-ga hubi.",
          missing: "Mashruucan hore ayaa loo tirtiray.",
          failed: "Lama kaydin. Mar kale isku day.",
        }[result.reason],
      );
    } catch (problem) {
      const name = ready[current]?.file?.name;
      if (problem instanceof ImageProblem) {
        setError(
          problem.reason === "too-big"
            ? `"${name}" aad buu u weyn yahay. GIF-ku waa inuu ka yaraadaa 4 MB.`
            : `"${name}" lama furi karo. JPG ama PNG u beddel.`,
        );
      } else if (problem instanceof Error && problem.message === "signed-out") {
        setError("Waqtigii login-ka wuu dhacay. Tab kale ka gal /admin, kadibna halkan mar kale ka kaydi.");
      } else {
        setError("Lama dirin. Internet-ka hubi, kadibna mar kale taabo Kaydi.");
      }
    }
    // What was sent stays sent, so trying again continues from here.
    setPictures(ready);
    setProgress(null);
  }

  function cancel() {
    if (!dirty || window.confirm("Isbeddelladaada lama kaydin. Ma ka baxdaa?")) onCancel();
  }

  return (
    <form onSubmit={submit} onChange={() => setDirty(true)} className="mx-auto max-w-[56rem]">
      <button
        type="button"
        onClick={cancel}
        disabled={progress !== null}
        className="inline-flex items-center gap-2 py-2 font-semibold text-brand"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Ku noqo mashaariicda
      </button>
      <h1 className="font-display mt-4 text-[clamp(2rem,4vw,3rem)] leading-tight tracking-[-0.035em]">
        {project ? "Wax ka beddel mashruuca" : "Mashruuc cusub"}
      </h1>

      <fieldset disabled={progress !== null} className="mt-8 grid gap-8 rounded-[1.5rem] bg-white p-5 shadow-frame md:p-10">
        <legend className="sr-only">Mashruuca</legend>
        <div role="radiogroup" aria-labelledby="service-label">
          <p id="service-label" className="font-semibold">
            Adeegga
          </p>
          <div className="mt-2 flex flex-wrap gap-2.5">
            {projectServices.map(({ id, title }) => (
              <label
                key={id}
                className="cursor-pointer rounded-full border border-ink/25 px-5 py-2.5 font-semibold transition-colors duration-200 hover:border-brand has-checked:border-brand has-checked:bg-brand has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
              >
                <input
                  type="radio"
                  name="service"
                  value={id}
                  checked={chosen === id}
                  onChange={() => setChosen(id)}
                  className="sr-only"
                />
                {title}
              </label>
            ))}
          </div>
        </div>

        <div>
          <p id="pictures-label" className="font-semibold">
            Sawirrada
          </p>
          <p className="mt-1 text-[0.9375rem] text-muted-foreground">
            Sawirka koowaad waa kan bogga ka muuqda. Sawirrada lama jarayo, waana la yareeyaa si ay u fududaadaan.
          </p>
          <label
            onDragOver={(event) => {
              event.preventDefault();
              setDropping(true);
            }}
            onDragLeave={() => setDropping(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDropping(false);
              if (progress === null) addFiles(event.dataTransfer.files);
            }}
            className={cn(
              "mt-4 flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed border-ink/25 bg-mist px-4 py-10 text-center transition-colors duration-200 hover:border-brand has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
              dropping && "border-brand bg-[#f5e7df]",
            )}
          >
            <ImagePlus aria-hidden className="size-8 text-brand" strokeWidth={1.75} />
            <span className="font-semibold">Dooro sawirro, ama halkan ku soo jiid</span>
            <span className="text-[0.9375rem] text-muted-foreground">JPG, PNG, WebP ama GIF</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              className="sr-only"
              onChange={(event) => {
                addFiles(event.target.files);
                event.target.value = "";
              }}
            />
          </label>
          {pictures.length > 0 && (
            <ol aria-labelledby="pictures-label" className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {pictures.map((picture, index) => (
                <li key={picture.key} className="rounded-xl border border-ink/15 p-3">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-mist">
                    {/* eslint-disable-next-line @next/next/no-img-element -- a local file, or a private preview */}
                    <img src={picture.preview} alt="" className="absolute inset-0 size-full object-contain" />
                    {index === 0 && (
                      <span className="absolute top-2 left-2 rounded-full bg-brand px-3 py-1 text-[0.8125rem] font-semibold text-white">
                        Sawirka hore
                      </span>
                    )}
                  </div>
                  <input
                    value={picture.alt}
                    maxLength={200}
                    onChange={({ target }) =>
                      setPictures(
                        pictures.map((item) =>
                          item.key === picture.key ? { ...item, alt: target.value } : item,
                        ),
                      )
                    }
                    placeholder="Maxaa ka muuqda? (ikhtiyaari)"
                    aria-label={`Sharaxaadda sawirka ${index + 1}`}
                    className={cn(inputClass, "mt-3 px-3 py-2 text-[0.9375rem]")}
                  />
                  <div className="mt-2 flex items-center gap-1">
                    <IconButton
                      label={`Sawirka ${index + 1} hore u dhaqaaji`}
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                    >
                      <ArrowLeft aria-hidden />
                    </IconButton>
                    <IconButton
                      label={`Sawirka ${index + 1} dib u dhaqaaji`}
                      disabled={index === pictures.length - 1}
                      onClick={() => move(index, 1)}
                    >
                      <ArrowRight aria-hidden />
                    </IconButton>
                    <IconButton
                      label={`Ka saar sawirka ${index + 1}`}
                      className="ml-auto"
                      onClick={() => {
                        setPictures(pictures.filter(({ key }) => key !== picture.key));
                        setDirty(true);
                      }}
                    >
                      <X aria-hidden />
                    </IconButton>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>

        {(isVideo || video) && (
          <div>
            <p id="video-label" className="font-semibold">
              Faylka video-ga
            </p>
            <p className="mt-1 text-[0.9375rem] text-muted-foreground">
              MP4 (H.264), ugu badnaan {MAX_VIDEO_MB} MB. Haddii uu YouTube ama Vimeo ku jiro, link-ga hoose ayaa ka
              fiican.
            </p>
            {video ? (
              <div className="mt-4 flex flex-wrap items-end gap-4">
                <video
                  key={video.preview}
                  src={video.preview}
                  controls
                  playsInline
                  preload="metadata"
                  aria-labelledby="video-label"
                  className="max-h-80 max-w-full rounded-lg bg-ink"
                />
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 px-5 text-base"
                  onClick={() => {
                    setVideo(null);
                    setDirty(true);
                  }}
                >
                  <X aria-hidden />
                  Ka saar video-ga
                </Button>
              </div>
            ) : (
              <label className="mt-4 flex cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-dashed border-ink/25 bg-mist px-4 py-7 text-center font-semibold transition-colors duration-200 hover:border-brand has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring">
                <Film aria-hidden className="size-7 text-brand" strokeWidth={1.75} />
                {readingVideo ? "Video-ga waa la akhrinayaa…" : "Dooro video"}
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  disabled={readingVideo}
                  className="sr-only"
                  onChange={(event) => {
                    void addVideo(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
              </label>
            )}
          </div>
        )}

        <Field id="title" label="Cinwaanka" hint="Af-Ingiriis ku qor, sida bogga intiisa kale.">
          <input
            id="title"
            name="title"
            required
            maxLength={90}
            defaultValue={project?.title}
            aria-describedby="title-hint"
            className={inputClass}
          />
        </Field>
        <Field id="description" label="Sharaxaad (ikhtiyaari)" hint="Hal ama laba weedh: cidda loo sameeyay iyo waxa ay ahayd.">
          <textarea
            id="description"
            name="description"
            rows={3}
            maxLength={600}
            defaultValue={project?.description}
            aria-describedby="description-hint"
            className={inputClass}
          />
        </Field>
        <div className="grid gap-8 sm:grid-cols-[1fr_9rem]">
          <Field
            id="link"
            label={isVideo ? "Link-ga video-ga (haddii aanu fayl jirin)" : "Link (ikhtiyaari)"}
            hint={
              videoEmbed(parseLink(link) ?? null)
                ? "Video-gan wuxuu ka dhex shaqayn doonaa bogga."
                : isVideo
                  ? "YouTube ama Vimeo wuxuu ka dhex shaqeeyaa bogga. Link kale wuxuu noqdaa badhan."
                  : "Tusaale: Behance, ama bogga shaqadu taal."
            }
          >
            <input
              id="link"
              name="link"
              inputMode="url"
              autoComplete="off"
              maxLength={500}
              value={link}
              onChange={({ target }) => setLink(target.value)}
              placeholder="https://"
              aria-describedby="link-hint"
              className={inputClass}
            />
          </Field>
          <Field id="year" label="Sanadka">
            <input
              id="year"
              name="year"
              type="number"
              inputMode="numeric"
              min={1990}
              max={2100}
              defaultValue={project?.year ?? undefined}
              className={inputClass}
            />
          </Field>
        </div>
      </fieldset>

      <div ref={errorRef} className="mt-6">
        {error && <Notice kind="error">{error}</Notice>}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={progress !== null || readingVideo}>
          {project ? "Kaydi isbeddelka" : "Ku dar bogga"}
        </Button>
        <Button type="button" size="lg" variant="outline" onClick={cancel} disabled={progress !== null}>
          Iska daa
        </Button>
        <p role="status" className="text-muted-foreground">
          {progress}
        </p>
      </div>
    </form>
  );
}

export function IconButton({
  label,
  className,
  ...props
}: React.ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "grid size-11 place-items-center rounded-full transition-colors duration-200 hover:bg-mist disabled:pointer-events-none disabled:opacity-30 [&_svg]:size-5",
        className,
      )}
      {...props}
    />
  );
}
