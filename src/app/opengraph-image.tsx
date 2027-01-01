import { site } from "@/content/site";
import { renderShareImage, shareImageSize } from "@/lib/share-image";

export const alt = `${site.name}, ${site.role}`;
export const size = shareImageSize;
export const contentType = "image/png";

export default function Image() {
  return renderShareImage(site.name, site.role);
}
