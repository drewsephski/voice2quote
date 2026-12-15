import { ImageResponse } from "next/og"

export const dynamic = "force-static"

// Social preview image for the landing page (referenced from app/page.tsx metadata).
export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          backgroundColor: "#13233a",
          color: "#f4f5f1",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "20px", fontSize: 36, fontWeight: 700 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              backgroundColor: "#ffd23f",
              color: "#13233a",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 34,
            }}
          >
            V
          </div>
          Voice-to-Quote
        </div>
        <div style={{ display: "flex", fontSize: 72, fontWeight: 800, lineHeight: 1.05, letterSpacing: "-0.03em" }}>
          Turn a 10-second voice note into a signed quote and paid deposit.
        </div>
        <div style={{ display: "flex", gap: "16px", fontSize: 28, color: "#a9b3c1" }}>
          Built for solo tradespeople. Free for 3 quotes a month.
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  )
}
