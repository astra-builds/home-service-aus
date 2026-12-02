import { ImageResponse } from "next/og";
import { BRAND, STATS } from "@/lib/site";

// A link to this site previously previewed as a blank card with a globe icon, because
// `openGraph` declared no image. That is the first thing a prospect sees when the link is
// pasted into a message, so it is generated here from brand data.
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${BRAND.name} — ${BRAND.tagline}`;

export default function OpengraphImage() {
  const projects = STATS[0]?.value ?? "";
  const rating = STATS[3]?.value ?? "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#14120f",
          color: "#f6f2ea",
          padding: "72px 80px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 99,
              border: "1px solid rgba(246,242,234,0.35)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
            }}
          >
            T
          </div>
          <div
            style={{
              fontSize: 15,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "rgba(246,242,234,0.55)",
            }}
          >
            {`${BRAND.est} · ${BRAND.region}`}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              fontSize: 86,
              lineHeight: 1,
              letterSpacing: "-0.04em",
              fontWeight: 600,
              maxWidth: 940,
            }}
          >
            {BRAND.name}
          </div>
          <div
            style={{
              fontSize: 32,
              lineHeight: 1.3,
              color: "rgba(246,242,234,0.62)",
              maxWidth: 820,
            }}
          >
            {BRAND.tagline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 40,
            borderTop: "1px solid rgba(246,242,234,0.16)",
            paddingTop: 28,
            fontSize: 20,
            color: "rgba(246,242,234,0.55)",
          }}
        >
          <div style={{ color: "#cd7149" }}>{`${projects} projects delivered`}</div>
          <div>{`${rating}/5 across 63 reviews`}</div>
          <div>{BRAND.phoneDisplay}</div>
        </div>
      </div>
    ),
    size,
  );
}
