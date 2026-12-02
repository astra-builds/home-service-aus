import { ImageResponse } from "next/og";

// Generated rather than committed as a binary, so it follows the brand when this codebase is
// re-tenanted. There was previously no icon at all, which meant a browser-tab 404.
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#14120f",
          color: "#f6f2ea",
          fontSize: 40,
          fontWeight: 600,
          letterSpacing: "-0.04em",
          borderRadius: 12,
        }}
      >
        T
      </div>
    ),
    size,
  );
}
