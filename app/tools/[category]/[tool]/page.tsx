import React from "react";
import type { Metadata } from "next";
import { onlineUtilities } from "@/data/onlineUtilities";
import { SITE_NAME, SITE_URL } from "@/lib/siteConfig";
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

  const title = `${utility.name} — Free Online ${utility.category}`;
  const description = `Run ${utility.name} securely client-side in your browser. ${utility.description} Zero downloads, instant output.`;
  const canonicalUrl = `${SITE_URL}/tools/${category}/${tool}/`;

  return {
    title,
    description,
    keywords: [utility.name, utility.category, "Darkshanu", "ToolNova", "free online tool", "client-side"],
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
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function ToolPage({ params }: PageProps) {
  const { category, tool } = await params;
  return <ToolContainer category={category} tool={tool} />;
}
