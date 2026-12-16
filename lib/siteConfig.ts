export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://darkshanu.github.io"
).replace(/\/$/, "");

export const SITE_NAME = "Darkshanu AI Studio";
export const FLAGSHIP_VIDEO_TOOL_HREF = "/tools/web3-motion/ai-video-studio/";
export const DEEPSEEK_TOOL_HREF = "/tools/developer/deepseek-reasoner/";
export const IMAGE_STUDIO_HREF = "/tools/image/ai-image-studio/";
export const APK_DOWNLOAD_URL =
  "https://github.com/Darkshanu/darkshanu.github.io/releases/latest/download/Darkshanu-AI-Video-Studio.apk";
export const ANDROID_RELEASES_URL =
  "https://github.com/Darkshanu/darkshanu.github.io/releases";

export const SITE_TAGLINE =
  "Free DeepSeek R1/Qwen, 1-Prompt AI Video Studio & 30 Pro Tools";
export const SITE_DESCRIPTION =
  "Use DeepSeek R1/V3 & Qwen 2.5 Coder for free with zero login, generate 1-prompt AI Reels & Seedance-style videos, create no-watermark AI images, and run 30 browser utilities plus Android APK.";

export const GITHUB_USERNAME = "Darkshanu";
export const GITHUB_URL = "https://github.com/Darkshanu";
export const CONTACT_ISSUES_URL =
  "https://github.com/Darkshanu/darkshanu.github.io/issues";

/**
 * Monetization Configuration
 * Paste your Google AdSense Publisher ID (e.g. "ca-pub-1234567890123456")
 * and optional Display Ad Slot ID once approved, then commit & redeploy.
 */
export const ADSENSE_CLIENT_ID = "";
export const ADSENSE_TOOL_SLOT_ID = "";

export interface GitHubRepoProject {
  id: string;
  name: string;
  tagline: string;
  description: string;
  repoUrl: string;
  liveToolHref?: string;
  badge: string;
  stack: string[];
  featured?: boolean;
}

export const GITHUB_REPOS: GitHubRepoProject[] = [
  {
    id: "motion-graphics-skills",
    name: "motion-graphics-skills",
    tagline: "RK4 Physics · Lottie JSON · Kinetic SVG · GLSL Shaders",
    description:
      "Open-standard Motion Graphics Agent Skills (SKILL.md) + zero-dependency 7-tool MCP compiler for Claude Code, Cursor, Gemini CLI & Antigravity.",
    repoUrl: "https://github.com/Darkshanu/motion-graphics-skills",
    liveToolHref: "/tools/web3-motion/spring-physics-studio/",
    badge: "v0.1.0 · Trending",
    stack: ["Python", "MCP", "GLSL", "Lottie", "SVG"],
    featured: true,
  },
  {
    id: "web3-agent-skills",
    name: "web3-agent-skills",
    tagline: "6-Chain EVM Audit · ERC-20 Allowance · Injective Telemetry",
    description:
      "Open-standard Web3 Agent Skills (SKILL.md) + zero-dependency MCP Server & CLI for multi-chain wallet audits, ERC-1967/EIP-1167 proxy safety & Injective LCD.",
    repoUrl: "https://github.com/Darkshanu/web3-agent-skills",
    liveToolHref: "/tools/web3-motion/evm-wallet-auditor/",
    badge: "v0.2.0 · Web3",
    stack: ["Python", "MCP", "Ethereum", "Injective"],
    featured: true,
  },
  {
    id: "yt-shorts-clipper",
    name: "yt-shorts-clipper",
    tagline: "9:16 Vertical Shorts Exporter + Termux Web App",
    description:
      "Lightweight Python CLI & Android Termux web studio to download, crop, and export 1080x1920 vertical YouTube Shorts using yt-dlp and FFmpeg.",
    repoUrl: "https://github.com/Darkshanu/yt-shorts-clipper",
    badge: "CLI · Termux",
    stack: ["Python", "FFmpeg", "yt-dlp"],
  },
  {
    id: "ai-rag-knowledge-assistant",
    name: "ai-rag-knowledge-assistant",
    tagline: "Local TF-IDF Vector Search + LLM Synthesis",
    description:
      "Production-ready Retrieval-Augmented Generation (RAG) assistant with local document chunking and optional Groq/OpenAI orchestration.",
    repoUrl: "https://github.com/Darkshanu/ai-rag-knowledge-assistant",
    liveToolHref: "/tools/developer/ai-chat/",
    badge: "RAG · AI",
    stack: ["Python", "RAG", "TF-IDF"],
  },
  {
    id: "mcp-web3-agent-starter",
    name: "mcp-web3-agent-starter",
    tagline: "Lightweight MCP JSON-RPC 2.0 Web3 Starter",
    description:
      "Minimal Model Context Protocol (MCP) stdio agent starter with live EVM balance and gas telemetry endpoints.",
    repoUrl: "https://github.com/Darkshanu/mcp-web3-agent-starter",
    liveToolHref: "/tools/web3-motion/evm-wallet-auditor/",
    badge: "MCP Starter",
    stack: ["Python", "MCP", "JSON-RPC"],
  },
  {
    id: "autonomous-crypto-alpha-bot",
    name: "autonomous-crypto-alpha-bot",
    tagline: "Real-Time CoinGecko Momentum & Telegram Alerts",
    description:
      "Autonomous crypto market scanner computing 24h momentum and liquidity alpha scores with automated alerting.",
    repoUrl: "https://github.com/Darkshanu/autonomous-crypto-alpha-bot",
    badge: "Crypto Alpha",
    stack: ["Python", "CoinGecko", "Alerts"],
  },
  {
    id: "decentralized-ai-inference-node",
    name: "decentralized-ai-inference-node",
    tagline: "24/7 Injective Mainnet Heartbeat via GitHub Actions",
    description:
      "Automated light telemetry & validator node heartbeat runner querying live Injective Mainnet LCD state.",
    repoUrl: "https://github.com/Darkshanu/decentralized-ai-inference-node",
    badge: "Injective Node",
    stack: ["Python", "Injective", "Actions"],
  },
];
