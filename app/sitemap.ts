import { MetadataRoute } from "next";
import { onlineUtilities } from "@/data/onlineUtilities";
import { SITE_URL } from "@/lib/siteConfig";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const categories = Array.from(new Set(onlineUtilities.map((t) => t.categorySlug)));

  const homeEntry: MetadataRoute.Sitemap[number] = {
    url: `${SITE_URL}/`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 1.0,
  };

  const staticPages: MetadataRoute.Sitemap = [
    "/about/",
    "/privacy-policy/",
    "/terms/",
    "/contact/",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const sarkariPortalEntry: MetadataRoute.Sitemap[number] = {
    url: `${SITE_URL}/sarkari-result-hindi/`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.96,
  };

  const categoryEntries: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${SITE_URL}/tools/${cat}/`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const toolEntries: MetadataRoute.Sitemap = onlineUtilities.map((tool) => ({
    url: `${SITE_URL}/tools/${tool.categorySlug}/${tool.slug}/`,
    lastModified: now,
    changeFrequency: tool.slug === "ai-video-studio" ? "daily" : "weekly",
    priority: tool.slug === "ai-video-studio" ? 0.98 : 0.85,
  }));

  return [homeEntry, sarkariPortalEntry, ...categoryEntries, ...toolEntries, ...staticPages];
}
