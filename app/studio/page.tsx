import type { Metadata } from "next";
import UnifiedAppStudio from "@/components/UnifiedAppStudio";

export const metadata: Metadata = {
  title: "Darkshanu AI — One Free AI for Everything",
  description:
    "Unified zero-login AI workspace for chat, coding, artwork, and 1-prompt video creation.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function StudioAppPage() {
  return <UnifiedAppStudio />;
}
