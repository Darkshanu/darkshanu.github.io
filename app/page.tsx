import HomeShell from "@/components/HomeShell";
import { onlineUtilities } from "@/data/onlineUtilities";
import {
  APK_DOWNLOAD_URL,
  FLAGSHIP_VIDEO_TOOL_HREF,
  GITHUB_REPOS,
  GITHUB_URL,
  GITHUB_USERNAME,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/siteConfig";

const buildFaq = (question: string, answer: string) => ({
  "@type": "Question",
  name: question,
  acceptedAnswer: {
    "@type": "Answer",
    text: answer,
  },
});

export default function Home() {
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: GITHUB_USERNAME,
    url: SITE_URL,
    sameAs: [GITHUB_URL, ...GITHUB_REPOS.map((r) => r.repoUrl)],
    jobTitle: "AI Agent & Web3 Developer",
    knowsAbout: [
      "DeepSeek R1 & Qwen AI Tools",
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
    name: "Darkshanu AI Studio Free DeepSeek, Video & Browser Tools",
    numberOfItems: onlineUtilities.length,
    itemListElement: onlineUtilities.map((tool, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: tool.name,
      url: `${SITE_URL}/tools/${tool.categorySlug}/${tool.slug}/`,
    })),
  };

  const flagshipAppSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Auto AI Video Agent & Cinema Studio",
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Web, Android",
    url: `${SITE_URL}${FLAGSHIP_VIDEO_TOOL_HREF}`,
    downloadUrl: APK_DOWNLOAD_URL,
    description:
      "Free 1-prompt AI Video, Reels, YouTube Shorts & Donghua Cinema generator with automatic multi-shot storyboards, karaoke captions, synth soundtrack, .SRT subtitles, and .WebM export — zero login and zero API key.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: [
      "1-Prompt AI Multi-Shot Script & Storyboard",
      "Seedance Photoreal, Donghua 3D Anime & Cyberpunk AI Visuals",
      "9:16 Reels, 16:9 YouTube & 1:1 Promo Export",
      "Word-by-Word Karaoke Captions + .SRT Download",
      "100% Free Android App (.APK) & Browser Studio",
    ],
    author: { "@type": "Person", name: GITHUB_USERNAME, url: GITHUB_URL },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      buildFaq(
        "How can I use DeepSeek R1, DeepSeek V3, and Qwen 2.5 Coder for free without login?",
        "Open Darkshanu AI Studio's DeepSeek R1 & Qwen Coder Studio or Free AI Chat Assistant to run step-by-step reasoning, code generation, Math/DSA solving, and Hinglish answers directly in your browser with zero account or API key."
      ),
      buildFaq(
        "How do I create a full AI Reels or Shorts video for free from 1 prompt?",
        "Open Darkshanu Auto AI Video Agent & Cinema Studio, enter any topic or story prompt in English or Hinglish, choose Seedance Photoreal, Donghua 3D, or Cyberpunk style, and click Generate Free Video to export a 30fps .WebM video and .SRT captions without signing up."
      ),
      buildFaq(
        "Is there a free Android APK available for the AI Video Studio?",
        "Yes! Download Darkshanu-AI-Video-Studio.apk directly from the website or GitHub Releases to create and save .WebM videos and .SRT captions straight to your Android phone Downloads folder."
      ),
      buildFaq(
        "Do I need an API key, credit card, or account to use any tool?",
        "No registration, credit card, or API key is required. All 30 tools — including DeepSeek R1 & Qwen Coder, AI Video Studio, AI Image Studio, and AI Hinglish Writer — run instantly for free."
      ),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(flagshipAppSchema) }}
      />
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
