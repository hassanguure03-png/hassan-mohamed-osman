"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";

import type { ProjectImage } from "@/lib/project-types";
import { cn } from "@/lib/utils";

type VideoPlayerProps = {
  src: string;
  title: string;
  poster: ProjectImage | null;
  /** For upright videos, such as YouTube Shorts. */
  portrait?: boolean;
};

/** Shows the cover first. YouTube or Vimeo load only when the visitor presses play. */
export function VideoPlayer({ src, title, poster, portrait }: VideoPlayerProps) {
  const [playing, setPlaying] = useState(false);

  return (
    <div
      className={cn(
        "relative mx-auto overflow-hidden rounded-lg bg-ink shadow-frame",
        portrait ? "aspect-[9/16] max-w-[min(100%,49svh)]" : "aspect-video max-w-[min(100%,156svh)]",
      )}
    >
      {playing ? (
        <iframe
          src={`${src}${src.includes("?") ? "&" : "?"}autoplay=1`}
          title={title}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 size-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 size-full cursor-pointer -outline-offset-8 outline-white"
        >
          {poster && (
            <Image
              src={poster.image}
              alt=""
              fill
              preload
              sizes="(min-width: 1344px) 1248px, 92vw"
              unoptimized={poster.image.endsWith(".gif")}
              className="object-contain"
            />
          )}
          <PlayMark title={title} />
        </button>
      )}
    </div>
  );
}

function PlayMark({ title }: { title: string }) {
  return (
    <>
      <span className="absolute top-1/2 left-1/2 grid size-20 -translate-1/2 place-items-center rounded-full bg-ember text-ink shadow-frame transition-transform duration-300 ease-out group-hover:scale-110 md:size-24">
        <Play aria-hidden className="ml-1 size-8 fill-current md:size-10" />
      </span>
      <span className="sr-only">Play video: {title}</span>
    </>
  );
}

type VideoFileProps = {
  video: { url: string; width: number; height: number };
  title: string;
  poster: ProjectImage | null;
};

/** A video uploaded in the dashboard. Nothing downloads until the visitor presses play. */
export function VideoFile({ video, title, poster }: VideoFileProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const ratio = video.width / video.height;

  return (
    <div
      className="relative mx-auto overflow-hidden rounded-lg bg-ink shadow-frame"
      style={{ aspectRatio: ratio, maxWidth: `min(100%, ${(88 * ratio).toFixed(1)}svh)` }}
    >
      <video
        ref={ref}
        src={video.url}
        controls={started}
        playsInline
        preload="none"
        aria-label={title}
        className="absolute inset-0 size-full"
      />
      {!started && (
        <button
          type="button"
          onClick={() => {
            setStarted(true);
            ref.current?.focus();
            // Phones only allow sound when playback starts from the tap itself.
            ref.current?.play().catch(() => undefined);
          }}
          className="group absolute inset-0 size-full cursor-pointer -outline-offset-8 outline-white"
        >
          {poster && (
            <Image
              src={poster.image}
              alt=""
              fill
              preload
              sizes={ratio < 1 ? "(min-width: 768px) 50svh, 92vw" : "(min-width: 1344px) 1248px, 92vw"}
              className="object-contain"
            />
          )}
          <PlayMark title={title} />
        </button>
      )}
    </div>
  );
}
