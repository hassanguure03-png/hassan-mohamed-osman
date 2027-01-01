import { mediaId, readMedia, readVideoPart, readVideoSize, VIDEO_PART, videoId } from "@/lib/project-store";

const types: Record<string, string> = {
  webp: "image/webp",
  jpg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
};

const notFound = () => new Response("Not found", { status: 404 });

/**
 * Sends the part of a video that the player asks for. An answer stops at the end of a stored part,
 * and the player then asks for the next one. A request for the whole file gets it as a stream.
 */
async function serveVideo(request: Request, id: string) {
  const size = await readVideoSize(id);
  if (size === null) return notFound();

  const headers = {
    "Content-Type": id.endsWith(".webm") ? "video/webm" : "video/mp4",
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
    // Shared caches could mix up the parts; the visitor's own browser keeps them apart.
    "Netlify-CDN-Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  };

  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const asked = range[1] && range[2] ? Number(range[2]) : size - 1;
    if (start >= size || asked < start) {
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    }
    const index = Math.floor(start / VIDEO_PART);
    const offset = index * VIDEO_PART;
    const end = Math.min(asked, size - 1, offset + VIDEO_PART - 1);
    const part = await readVideoPart(id, index);
    if (!part) return notFound();
    return new Response(part.slice(start - offset, end - offset + 1), {
      status: 206,
      headers: {
        ...headers,
        "Content-Range": `bytes ${start}-${end}/${size}`,
        "Content-Length": String(end - start + 1),
      },
    });
  }

  let index = 0;
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const part = index * VIDEO_PART < size ? await readVideoPart(id, index++) : null;
      if (part) controller.enqueue(new Uint8Array(part));
      else controller.close();
    },
  });
  return new Response(body, { headers: { ...headers, "Content-Length": String(size) } });
}

/** Serves a picture or video uploaded in the dashboard. Its name never points to different contents. */
export async function GET(request: Request, { params }: RouteContext<"/media/[id]">) {
  const { id } = await params;
  if (videoId.test(id)) return serveVideo(request, id);
  const data = mediaId.test(id) ? await readMedia(id) : null;
  if (!data) return notFound();

  return new Response(data, {
    headers: {
      "Content-Type": types[id.split(".")[1]],
      "Cache-Control": "public, max-age=31536000, immutable",
      "Netlify-CDN-Cache-Control": "public, durable, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
