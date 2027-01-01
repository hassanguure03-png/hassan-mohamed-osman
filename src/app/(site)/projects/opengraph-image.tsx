import { site } from "@/content/site";
import { renderShareImage, shareImageSize } from "@/lib/share-image";

export const alt = `Projects by ${site.name}`;
export const size = shareImageSize;
export const contentType = "image/png";

export default function Image() {
  return renderShareImage("Projects", site.name);
}
