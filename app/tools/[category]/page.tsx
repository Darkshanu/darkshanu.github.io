import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { onlineUtilities } from "@/data/onlineUtilities";
import { SITE_NAME, SITE_URL } from "@/lib/siteConfig";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Background from "@/components/Background";

interface CategoryPageProps {
  params: Promise<{ category: string }>;
}

const categoryMetaMap = new Map<string, string>();
for (const tool of onlineUtilities) {
  if (!categoryMetaMap.has(tool.categorySlug)) {
    categoryMetaMap.set(tool.categorySlug, tool.category);
  }
}

export function generateStaticParams() {
  return Array.from(categoryMetaMap.keys()).map((category) => ({ category }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  const label = categoryMetaMap.get(category);
  if (!label) {
    return { title: "Category Not Found" };
  }
  const title = `${label} — Free Client-Side Online Sandboxes`;
  const description = `Browse all free browser-based ${label} on ${SITE_NAME}. Fast, private, zero-login utilities ready to run instantly.`;
  const canonicalUrl = `${SITE_URL}/tools/${category}/`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalUrl,
      type: "website",
      siteName: SITE_NAME,
    },
    robots: { index: true, follow: true },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;
  const label = categoryMetaMap.get(category);
  const tools = onlineUtilities.filter((t) => t.categorySlug === category);

  if (!label || tools.length === 0) {
    notFound();
  }

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${label} — ${SITE_NAME}`,
    url: `${SITE_URL}/tools/${category}/`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: tools.map((t, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: t.name,
        url: `${SITE_URL}/tools/${t.categorySlug}/${t.slug}/`,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <Background />
      <Navbar />
      <main className="min-h-screen pt-28 pb-20 px-4 sm:px-6 max-w-7xl mx-auto relative z-10">
        <div className="mb-10 space-y-4">
          <Link
            href="/#playground"
            className="inline-flex items-center gap-2 text-xs font-semibold text-blue-400 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Back to All {onlineUtilities.length} Pro Tools
          </Link>
          <div className="flex items-center gap-2 px-3 py-1 rounded-full glass border border-blue-500/20 w-fit text-[11px] font-bold text-cyan-300 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> {tools.length} Zero-Login Sandboxes
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            {label}
          </h1>
          <p className="text-sm sm:text-base text-white/60 max-w-2xl">
            Run zero-latency {label.toLowerCase()} directly inside your browser with full privacy and zero sign-up.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map((tool) => (
            <Link
              key={tool.id}
              href={`/tools/${tool.categorySlug}/${tool.slug}/`}
              className="group glass-card p-6 rounded-3xl border border-white/10 hover:border-cyan-400/40 transition-all flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-300">
                  {tool.category}
                </span>
                <h2 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors mt-4">
                  {tool.name}
                </h2>
                <p className="text-xs text-white/60 leading-relaxed mt-2">
                  {tool.description}
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 group-hover:translate-x-1 transition-transform">
                Open Tool <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
