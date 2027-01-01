/** What the site can take in one upload. Netlify's own limit is about 4.5 MB. */
const MAX_BYTES = 4.2 * 1024 * 1024;
const MAX_WIDTH = 2400;
/** Safari on iPhone refuses canvases above about 16.7 million pixels. */
const MAX_PIXELS = 16_000_000;

export type PreparedImage = { data: Blob; width: number; height: number };

export class ImageProblem extends Error {
  constructor(readonly reason: "unreadable" | "too-big") {
    super(reason);
  }
}

/**
 * Shrinks a picture for the web. Saving it again also removes hidden details such as the place a
 * phone photo was taken. GIFs are sent as they are, because resizing would stop the animation.
 */
export async function prepareImage(file: File): Promise<PreparedImage> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new ImageProblem("unreadable");
  const { width, height } = bitmap;

  if (file.type === "image/gif") {
    bitmap.close();
    if (file.size > MAX_BYTES) throw new ImageProblem("too-big");
    return { data: file, width, height };
  }

  const scale = Math.min(1, MAX_WIDTH / width, 16_000 / height, Math.sqrt(MAX_PIXELS / (width * height)));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new ImageProblem("unreadable");
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const encode = (type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

  for (const quality of [0.92, 0.8, 0.65]) {
    let data = await encode("image/webp", quality);
    if (data?.type !== "image/webp") {
      // Safari cannot write WebP. JPEG has no transparency, so clear areas become white.
      context.globalCompositeOperation = "destination-over";
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      data = await encode("image/jpeg", quality);
    }
    if (data && data.size <= MAX_BYTES) {
      return { data, width: canvas.width, height: canvas.height };
    }
  }
  throw new ImageProblem("too-big");
}
