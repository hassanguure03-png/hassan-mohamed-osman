import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

export const shareImageSize = { width: 1200, height: 630 };

/** The image shown when a page is shared: large type on the brand colour. */
export async function renderShareImage(title: string, subtitle: string) {
  const font = await readFile(join(process.cwd(), "src/assets/Montserrat-Bold.ttf"));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#5B1A03",
          color: "#fff",
          fontFamily: "Montserrat",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: title.length > 26 ? 84 : 124,
            lineHeight: 1,
            letterSpacing: "-0.055em",
            maxWidth: 1000,
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", fontSize: 40, color: "#EE7022" }}>{subtitle}</div>
      </div>
    ),
    {
      ...shareImageSize,
      fonts: [{ name: "Montserrat", data: font, weight: 700, style: "normal" }],
    },
  );
}
