export type PreparedVideo = { file: File; width: number; height: number; cover: File | null };

/** Resolves on the event, or fails on an error or after 15 seconds. */
const once = (video: HTMLVideoElement, event: string) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), 15_000);
    video.addEventListener(event, () => (clearTimeout(timer), resolve()), { once: true });
    video.addEventListener("error", () => (clearTimeout(timer), reject(new Error("unreadable"))), {
      once: true,
    });
  });

/** Checks that browsers can play the video, and takes a still from it to use as the cover. */
export async function prepareVideo(file: File): Promise<PreparedVideo> {
  const source = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  try {
    const loaded = once(video, "loadeddata");
    video.src = source;
    await loaded;
    // Some formats, such as HEVC in many browsers, load as sound alone.
    const { videoWidth: width, videoHeight: height } = video;
    if (!width || !height) throw new Error("unreadable");

    let cover: File | null = null;
    try {
      const moved = once(video, "seeked");
      video.currentTime = Number.isFinite(video.duration) ? video.duration / 3 : 0.1;
      await moved;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d")?.drawImage(video, 0, 0);
      const still = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.95),
      );
      if (still) cover = new File([still], "cover.jpg", { type: "image/jpeg" });
    } catch {
      // Without a still, the owner picks a cover.
    }
    return { file, width, height, cover };
  } finally {
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(source);
  }
}
