/** Turns a YouTube or Vimeo link into its player address. Anything else returns null. */
export function videoEmbed(link: string | null): string | null {
  if (!link) return null;
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www|m)\./, "");
  const path = url.pathname.split("/").filter(Boolean);

  if (host === "youtu.be" || host === "youtube.com") {
    const id =
      host === "youtu.be"
        ? path[0]
        : ["shorts", "embed", "live"].includes(path[0])
          ? path[1]
          : url.searchParams.get("v");
    return id && /^[\w-]{6,20}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = path.find((part) => /^\d{5,}$/.test(part));
    return id ? `https://player.vimeo.com/video/${id}?dnt=1` : null;
  }
  return null;
}
