import { MetadataRoute } from "next";
import { FLAGSHIP_VIDEO_TOOL_HREF, SITE_DESCRIPTION, SITE_NAME } from "@/lib/siteConfig";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — Free AI Video Studio`,
    short_name: "Darkshanu AI",
    description: SITE_DESCRIPTION,
    start_url: FLAGSHIP_VIDEO_TOOL_HREF,
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#030712",
    theme_color: "#030712",
    categories: ["multimedia", "utilities", "productivity"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "AI Video Studio",
        short_name: "AI Video",
        description: "Create Reels & AI Cinema videos from 1 prompt",
        url: FLAGSHIP_VIDEO_TOOL_HREF,
      },
      {
        name: "Free AI Chat",
        short_name: "AI Chat",
        description: "Chat with AI free without API key",
        url: "/tools/developer/ai-chat/",
      },
    ],
  };
}
