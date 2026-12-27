import React from "react";
import type { Metadata } from "next";
import { onlineUtilities } from "@/data/onlineUtilities";
import { APK_DOWNLOAD_URL, GITHUB_URL, GITHUB_USERNAME, SITE_NAME, SITE_URL } from "@/lib/siteConfig";
import ToolContainer from "@/components/ToolContainer";

interface PageProps {
  params: Promise<{ category: string; tool: string }>;
}

export function generateStaticParams() {
  return onlineUtilities.map((u) => ({
    category: u.categorySlug,
    tool: u.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { tool, category } = await params;

  const utility = onlineUtilities.find((u) => u.slug === tool);
  if (!utility) {
    return {
      title: "Tool Sandbox Not Found",
      description: "The requested browser utility tool is unavailable in this workspace.",
    };
  }

  const isVideoFlagship = tool === "ai-video-studio";
  const isDeepSeekFlagship = tool === "deepseek-reasoner";
  const isImageFlagship = tool === "ai-image-studio";

  const title = isVideoFlagship
    ? "Free AI Video Generator (Wan 2.2, No Login, No Watermark) — Text/Image to .MP4 & Reels Studio"
    : isDeepSeekFlagship
    ? "Free DeepSeek R1 & Qwen 2.5 Coder Online (No Login, No API Key)"
    : isImageFlagship
    ? "Free AI Image Generator (No Watermark, No Login) — Flux & Seedream Studio"
    : `${utility.name} — Free Online ${utility.category}`;

  const description = isVideoFlagship
    ? "Generate real Wan 2.2 AI motion videos (.MP4 text-to-video & image-to-video) plus multi-shot Reels, YouTube Shorts & Donghua / Seedance-style AI videos from 1 prompt for free. Zero login, no watermark, voiceover, .SRT & Android APK."
    : `Run ${utility.name} securely in your browser on ${SITE_NAME}. ${utility.description} Zero sign-up, instant output.`;

  const canonicalUrl = `${SITE_URL}/tools/${category}/${tool}/`;

  return {
    title,
    description,
    keywords: isVideoFlagship
      ? [
          "free AI video generator",
          "Wan 2.2 text to video free",
          "Wan 2.2 image to video online",
          "free AI mp4 video generator no watermark",
          "1 prompt AI video maker",
          "Seedance 2.5 free alternative",
          "free AI reels generator no watermark",
          "AI YouTube shorts maker no login",
          "Donghua 3D anime video generator",
          "karaoke caption video maker",
          "AI video maker Android APK",
          "Darkshanu",
        ]
      : isDeepSeekFlagship
      ? [
          "free DeepSeek R1 online no login",
          "Qwen 2.5 coder online free",
          "DeepSeek V3 free without signup",
          "Hinglish AI coding assistant",
          "Darkshanu AI Studio",
        ]
      : [utility.name, utility.category, "Darkshanu", "Darkshanu AI Studio", "free online tool", "no login"],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalUrl,
      type: "website",
      siteName: SITE_NAME,
      images: [{ url: "/og-cover.svg", width: 1200, height: 630, alt: utility.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: ["/og-cover.svg"],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function ToolPage({ params }: PageProps) {
  const { category, tool } = await params;
  const isVideoFlagship = tool === "ai-video-studio";

  const videoHowToSchema = isVideoFlagship
    ? {
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: "How to Generate a Free AI Reels or Shorts Video from 1 Prompt",
        description:
          "Create and export a complete 30fps multi-shot video with AI visuals, karaoke captions, and .SRT subtitles for free in your browser or Android app.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter 1 Prompt",
            text: "Type any video topic, story, or product idea in English or Hinglish.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Choose Cinema Style & Format",
            text: "Select Seedance Photoreal, Donghua 3D Anime, Cyberpunk 2099, or Motion Vector in 9:16 Reels, 16:9 YouTube, or 1:1 format.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Export Free .MP4 / .WebM Video & .SRT Captions",
            text: "Generate real Wan 2.2 AI motion (.MP4) or preview the 30fps multi-shot timeline and download your watermark-free .WebM video and .SRT captions.",
          },
        ],
      }
    : null;

  const videoAppSchema = isVideoFlagship
    ? {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "Auto AI Video Agent & Cinema Studio",
        operatingSystem: "Web, Android",
        applicationCategory: "MultimediaApplication",
        url: `${SITE_URL}/tools/${category}/${tool}/`,
        downloadUrl: APK_DOWNLOAD_URL,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        author: { "@type": "Person", name: GITHUB_USERNAME, url: GITHUB_URL },
      }
    : null;

  return (
    <>
      {videoAppSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(videoAppSchema) }}
        />
      )}
      {videoHowToSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(videoHowToSchema) }}
        />
      )}
      <ToolContainer category={category} tool={tool} />
    </>
  );
}
