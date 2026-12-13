import { ImageResponse } from "next/og";
import { WINGS } from "@/content/wings";

export const alt = "The AI Museum — From artificial intelligence to human possibility.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0E0D0C", padding: 72, color: "#F4EEE3", fontFamily: "serif" }}>
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 6, color: "#A69D8E" }}>AN INDEPENDENT INTERACTIVE EXHIBITION</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 120, lineHeight: 1 }}>The AI Museum</div>
          <div style={{ fontSize: 40, color: "#CBAA6F", fontStyle: "italic", marginTop: 20 }}>From artificial intelligence to human possibility.</div>
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          {WINGS.map((w) => (
            <div key={w.id} style={{ display: "flex", flexDirection: "column", flex: 1, borderTop: `6px solid ${w.accent}`, paddingTop: 14 }}>
              <div style={{ fontSize: 30, color: w.accent }}>{w.numeral}</div>
              <div style={{ fontSize: 24, color: "#CFC6B6" }}>{w.name}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
