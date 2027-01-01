import { randomUUID } from "node:crypto";

import { getSession } from "@/lib/admin/session";
import {
  countVideoParts,
  MAX_VIDEO_BYTES,
  readVideoSize,
  VIDEO_PART,
  videoId,
  writeMedia,
  writeVideoPart,
  writeVideoSize,
} from "@/lib/project-store";

/** Netlify Functions accept about 4.5 MB of binary data per request. */
const MAX_BYTES = 4.3 * 1024 * 1024;

const ascii = (data: Uint8Array, from: number, to: number) =>
  String.fromCharCode(...data.subarray(from, to));

/** Reads the type from the file itself. SVG is left out because it can carry scripts. */
function imageType(data: Uint8Array): string | null {
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "jpg";
  if (data[0] === 0x89 && ascii(data, 1, 4) === "PNG") return "png";
  if (ascii(data, 0, 4) === "GIF8") return "gif";
  if (ascii(data, 0, 4) === "RIFF" && ascii(data, 8, 12) === "WEBP") return "webp";
  return null;
}

const isVideo = (data: Uint8Array, id: string) =>
  id.endsWith(".webm")
    ? data[0] === 0x1a && data[1] === 0x45 && data[2] === 0xdf && data[3] === 0xa3
    : ascii(data, 4, 8) === "ftyp";

const refuse = (status: number) => new Response(null, { status });

/**
 * Takes one picture, or one part of a video (?video=<id>&part=<n>). A last, empty request with
 * ?video=<id>&size=<bytes> checks that every part arrived and makes the video available.
 */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || new URL(origin).host !== host) return refuse(403);
  if ((await getSession()).state !== "admin") return refuse(401);

  const query = new URL(request.url).searchParams;
  const video = query.get("video");
  const data = await request.arrayBuffer();

  if (video !== null) {
    if (!videoId.test(video)) return refuse(400);
    if ((await readVideoSize(video)) !== null) return refuse(409);

    if (query.has("size")) {
      const size = Number(query.get("size"));
      if (!Number.isInteger(size) || size < 1 || size > MAX_VIDEO_BYTES) return refuse(413);
      if ((await countVideoParts(video)) !== Math.ceil(size / VIDEO_PART)) return refuse(400);
      await writeVideoSize(video, size);
      return Response.json({ id: video });
    }

    const part = Number(query.get("part"));
    if (!Number.isInteger(part) || part < 0 || part >= MAX_VIDEO_BYTES / VIDEO_PART) return refuse(400);
    if (data.byteLength === 0 || data.byteLength > VIDEO_PART) return refuse(413);
    if (part === 0 && !isVideo(new Uint8Array(data), video)) return refuse(415);
    await writeVideoPart(video, part, data);
    return Response.json({ id: video });
  }

  if (data.byteLength > MAX_BYTES) return refuse(413);
  const type = imageType(new Uint8Array(data));
  if (!type) return refuse(415);

  const id = `${randomUUID()}.${type}`;
  await writeMedia(id, data);
  return Response.json({ id });
}
