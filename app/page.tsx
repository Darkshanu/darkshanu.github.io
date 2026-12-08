import HomeShell from "@/components/HomeShell";
import { onlineUtilities } from "@/data/onlineUtilities";
import {
  GITHUB_REPOS,
  GITHUB_URL,
  GITHUB_USERNAME,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/siteConfig";

export default function Home() {
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: GITHUB_USERNAME,
    url: SITE_URL,
    sameAs: [GITHUB_URL, ...GITHUB_REPOS.map((r) => r.repoUrl)],
    jobTitle: "AI Agent & Web3 Developer",
    knowsAbout: [
      "Model Context Protocol (MCP)",
      "Motion Graphics Engineering",
      "Web3 & EVM Security",
      "Injective",
      "Retrieval-Augmented Generation (RAG)",
      "Next.js & TypeScript",
    ],
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    publisher: { "@type": "Person", name: GITHUB_USERNAME, url: GITHUB_URL },
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Darkshanu × ToolNova Free Browser Utilities & GitHub Tools",
    numberOfItems: onlineUtilities.length,
    itemListElement: onlineUtilities.map((tool, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: tool.name,
      url: `${SITE_URL}/tools/${tool.categorySlug}/${tool.slug}/`,
    })),
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Are the Online Utilities completely free and safe?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes, 100%. All utility execution runs locally inside your browser sandbox with zero server uploads.",
        },
      },
      {
        "@type": "Question",
        name: "Can I use Darkshanu's Web3 & Motion Agent Skills in Claude Code, Cursor, or Antigravity?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes! Both motion-graphics-skills and web3-agent-skills provide open-standard SKILL.md packs and zero-dependency MCP servers on github.com/Darkshanu.",
        },
      },
      {
        "@type": "Question",
        name: "Do I need to sign up or create an account to use the utilities?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "No registration is required. Every developer, Web3, motion, PDF, image, SEO, and calculator tool runs instantly in-browser.",
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <HomeShell />
    </>
  );
}
