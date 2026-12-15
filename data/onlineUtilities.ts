export interface UtilityTool {
  id: string;
  name: string;
  category:
    | "Web3 & Motion"
    | "Developer Tools"
    | "Image Tools"
    | "PDF Tools"
    | "Text Tools"
    | "SEO Tools";
  description: string;
  icon: string;
  slug: string;
  categorySlug: string;
}

export const onlineUtilities: UtilityTool[] = [
  // Web3 & Motion Tools (Powered by @Darkshanu Open-Source Repos)
  {
    id: "ai-video-studio",
    name: "Auto AI Video Agent & Cinema Studio",
    category: "Web3 & Motion",
    description: "1-prompt free Seedance-style AI video & Reels generator with auto storyboard, AI scene visuals, karaoke captions, SRT & WebM export.",
    icon: "Sparkles",
    slug: "ai-video-studio",
    categorySlug: "web3-motion"
  },
  {
    id: "spring-physics-studio",
    name: "RK4 Spring Physics & CSS linear() Studio",
    category: "Web3 & Motion",
    description: "Solve exact damped spring physics in-browser and export CSS linear(), Framer Motion, and GSAP curves.",
    icon: "Sparkles",
    slug: "spring-physics-studio",
    categorySlug: "web3-motion"
  },
  {
    id: "kinetic-svg-generator",
    name: "Kinetic Typography SVG Generator",
    category: "Web3 & Motion",
    description: "Compile beat-synced 60fps CSS-animated kinetic title SVGs with themes and prefers-reduced-motion safety.",
    icon: "Sparkles",
    slug: "kinetic-svg-generator",
    categorySlug: "web3-motion"
  },
  {
    id: "shader-backdrop-lab",
    name: "GLSL Shader & WebGL2 Backdrop Lab",
    category: "Web3 & Motion",
    description: "Preview real-time GPU aurora, cyber-grid, liquid-chrome, and noir-grain fragment shaders and export GLSL.",
    icon: "Palette",
    slug: "shader-backdrop-lab",
    categorySlug: "web3-motion"
  },
  {
    id: "evm-wallet-auditor",
    name: "EVM & Injective Wallet / Proxy Auditor",
    category: "Web3 & Motion",
    description: "Run read-only JSON-RPC audits across Ethereum, Base, Arbitrum, Optimism, Polygon, and Injective EVM.",
    icon: "ShieldAlert",
    slug: "evm-wallet-auditor",
    categorySlug: "web3-motion"
  },

  // Developer & AI Tools
  {
    id: "deepseek-reasoner",
    name: "DeepSeek R1 & Qwen Coder Studio",
    category: "Developer Tools",
    description: "100% free zero-login DeepSeek R1 chain-of-thought reasoning, Qwen 2.5 Coder architect, Math/DSA solver & Hinglish explainer.",
    icon: "Sparkles",
    slug: "deepseek-reasoner",
    categorySlug: "developer"
  },
  {
    id: "ai-chat",
    name: "Free AI Chat Assistant (DeepSeek & Qwen)",
    category: "Developer Tools",
    description: "100% free zero-login DeepSeek R1/V3 & Qwen 2.5 Coder assistant in your browser — chat, write scripts, and debug without any API key.",
    icon: "Braces",
    slug: "ai-chat",
    categorySlug: "developer"
  },
  {
    id: "prompt-token-estimator",
    name: "AI Prompt & Token Cost Estimator",
    category: "Developer Tools",
    description: "Estimate LLM input tokens, daily/monthly API spend across Gemini, Claude, GPT-4o, and Llama models locally.",
    icon: "Braces",
    slug: "prompt-token-estimator",
    categorySlug: "developer"
  },
  {
    id: "rag-chunker",
    name: "AI RAG Chunker & Search Lab",
    category: "Developer Tools",
    description: "Split knowledge base text into overlapping chunks and test lexical retrieval scores client-side.",
    icon: "Braces",
    slug: "rag-chunker",
    categorySlug: "developer"
  },
  {
    id: "json-formatter",
    name: "JSON Formatter & Validator",
    category: "Developer Tools",
    description: "Validate, beautify, and minify raw JSON string inputs with inline error messaging.",
    icon: "Braces",
    slug: "json-formatter",
    categorySlug: "developer"
  },
  {
    id: "base64-converter",
    name: "Base64 Encoder/Decoder",
    category: "Developer Tools",
    description: "Convert normal string messages into Base64 format or decode encoded inputs easily.",
    icon: "Key",
    slug: "base64-converter",
    categorySlug: "developer"
  },
  {
    id: "hash-generator",
    name: "Hash Checksum Generator",
    category: "Developer Tools",
    description: "Compute SHA-256, SHA-1, and MD5 cryptographic checksum hashes of string inputs locally.",
    icon: "Key",
    slug: "hash-generator",
    categorySlug: "developer"
  },
  {
    id: "url-encoder-decoder",
    name: "URL Encoder / Decoder",
    category: "Developer Tools",
    description: "Encode or decode query string characters to construct compliant web URL parameters.",
    icon: "Key",
    slug: "url-encoder-decoder",
    categorySlug: "developer"
  },
  {
    id: "html-encoder-decoder",
    name: "HTML Entity Encoder/Decoder",
    category: "Developer Tools",
    description: "Translate raw HTML code structures into secure entities, or decode them back into markup.",
    icon: "Braces",
    slug: "html-encoder-decoder",
    categorySlug: "developer"
  },
  {
    id: "uuid-generator",
    name: "UUID v4 Generator",
    category: "Developer Tools",
    description: "Generate RFC4122 v4 UUID identifiers locally in single or batch modes.",
    icon: "Braces",
    slug: "uuid-generator",
    categorySlug: "developer"
  },
  {
    id: "password-generator",
    name: "Password Generator",
    category: "Developer Tools",
    description: "Generate highly secure cryptographically random passwords with customizable parameters.",
    icon: "ShieldAlert",
    slug: "password-generator",
    categorySlug: "developer"
  },

  // Image Tools
  {
    id: "ai-image-studio",
    name: "AI Image & Poster Studio (No Watermark)",
    category: "Image Tools",
    description: "Free zero-login AI image generator with Flux Photoreal, Seedream Cinema, Donghua 3D, Cyberpunk 2099 presets & PNG download.",
    icon: "Palette",
    slug: "ai-image-studio",
    categorySlug: "image"
  },
  {
    id: "image-compressor",
    name: "Client Image Compressor",
    category: "Image Tools",
    description: "Compress and resize JPG, PNG, and WebP images locally inside your browser.",
    icon: "Palette",
    slug: "image-compressor",
    categorySlug: "image"
  },
  {
    id: "image-format",
    name: "Image Format Converter",
    category: "Image Tools",
    description: "Convert images between PNG, JPEG, and WebP formats instantly without uploads.",
    icon: "Palette",
    slug: "image-format",
    categorySlug: "image"
  },
  {
    id: "color-gradient",
    name: "Gradient & Color Designer",
    category: "Image Tools",
    description: "Create linear gradients, pick matching colors, and grab raw CSS copy codes.",
    icon: "Palette",
    slug: "color-gradient",
    categorySlug: "image"
  },

  // PDF Tools
  {
    id: "pdf-merge-split",
    name: "PDF Merge & Split",
    category: "PDF Tools",
    description: "Combine multiple PDF files, or split custom ranges locally inside the browser.",
    icon: "FileText",
    slug: "pdf-merge-split",
    categorySlug: "pdf"
  },
  {
    id: "pdf-metadata",
    name: "PDF Metadata Viewer",
    category: "PDF Tools",
    description: "Analyze PDF file structures, view embedded metadata properties, and count pages.",
    icon: "FileText",
    slug: "pdf-metadata",
    categorySlug: "pdf"
  },
  {
    id: "text-to-pdf",
    name: "Text to PDF Compiler",
    category: "PDF Tools",
    description: "Write or paste plain text messages and compile them into downloadable PDF files locally.",
    icon: "FileText",
    slug: "text-to-pdf",
    categorySlug: "pdf"
  },

  // Text Tools
  {
    id: "ai-translator-writer",
    name: "AI Hinglish & Multilingual Writer",
    category: "Text Tools",
    description: "Free DeepSeek V3 translator & AI writer for Hinglish to English, Hindi Devanagari, Reels scripts & email polishing without login.",
    icon: "FileText",
    slug: "ai-translator-writer",
    categorySlug: "text"
  },
  {
    id: "word-counter",
    name: "Word & Character Counter",
    category: "Text Tools",
    description: "Count words, characters, sentences, paragraphs, and reading time in real-time.",
    icon: "FileText",
    slug: "word-counter",
    categorySlug: "text"
  },
  {
    id: "diff-checker",
    name: "Text Diff Checker",
    category: "Text Tools",
    description: "Compare two text inputs side-by-side to detect character discrepancies and lengths.",
    icon: "Type",
    slug: "diff-checker",
    categorySlug: "text"
  },
  {
    id: "case-converter",
    name: "Case Converter Utility",
    category: "Text Tools",
    description: "Convert textual case formats between UPPERCASE, lowercase, Title Case, and camelCase.",
    icon: "Type",
    slug: "case-converter",
    categorySlug: "text"
  },
  {
    id: "slug-generator",
    name: "SEO Slug Generator",
    category: "Text Tools",
    description: "Transform headlines or article titles into URL-compliant lowercase hyphenated paths.",
    icon: "Type",
    slug: "slug-generator",
    categorySlug: "text"
  },

  // SEO Tools
  {
    id: "meta-generator",
    name: "SEO Meta Tag Generator",
    category: "SEO Tools",
    description: "Generate indexable HTML head metadata and view live Google search previews.",
    icon: "Type",
    slug: "meta-generator",
    categorySlug: "seo"
  },
  {
    id: "robots-generator",
    name: "Robots.txt Generator",
    category: "SEO Tools",
    description: "Control search crawler access to your site paths and define sitemap references.",
    icon: "Type",
    slug: "robots-generator",
    categorySlug: "seo"
  }
];

export const utilityCategories = [
  "Web3 & Motion",
  "Developer Tools",
  "Image Tools",
  "PDF Tools",
  "Text Tools",
  "SEO Tools"
];
