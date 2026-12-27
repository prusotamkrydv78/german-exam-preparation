import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

// The picture that WhatsApp, Facebook and others show with a link
export const dynamic = "force-static";
export const alt = `${SITE}: learn German, explained in Nepali`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", background: "#12312c", color: "#ffffff", display: "flex", padding: 28 }}>
      <div style={{ flex: 1, border: "10px solid #ffd84a", borderRadius: 28, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "52px 60px" }}>
        <div style={{ fontSize: 38, display: "flex" }}>{SITE}</div>
        <div style={{ fontSize: 100, color: "#ffd84a", lineHeight: 1.05, letterSpacing: -3, display: "flex" }}>Learn German, explained in Nepali</div>
        <div style={{ fontSize: 38, display: "flex" }}>A1 and A2, free, with sound and exam practice</div>
      </div>
    </div>,
    size,
  );
}
