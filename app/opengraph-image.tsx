import { ImageResponse } from "next/og";

export const alt = "Juanma Molins — Senior Frontend Developer & UX Engineer";
export const contentType = "image/png";
export const size = { height: 630, width: 1200 };

/** Default social card in the site's graphite/copper identity. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          backgroundColor: "#121116",
          color: "#f2ede4",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "space-between",
          padding: "64px 72px",
          width: "100%",
        }}
      >
        <div style={{ color: "#e86a2c", display: "flex", fontSize: 28, letterSpacing: 6 }}>
          JMMC // JMMCDEVSIGN.COM
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 700, lineHeight: 1.02 }}>
            Juanma Molins
          </div>
          <div style={{ color: "#e86a2c", display: "flex", fontSize: 44, fontWeight: 600 }}>
            Senior Frontend Developer &amp; UX Engineer
          </div>
        </div>
        <div style={{ color: "#b8b2a6", display: "flex", fontSize: 30, letterSpacing: 3 }}>
          ANGULAR · REACT · NEXT.JS · STORYBOOK · UX
        </div>
      </div>
    ),
    size,
  );
}
