export interface UtilityTool {
  id: string;
  name: string;
  category:
    | "Web3 & Motion"
    | "Image Tools"
    | "PDF Tools"
    | "Text Tools"
    | "Developer Tools"
    | "Calculators"
    | "SEO Tools"
    | "Converters";
  description: string;
  icon: string;
  slug: string; // The URL slug
  categorySlug: string; // The URL category slug
}

export const onlineUtilities: UtilityTool[] = [
  // Web3 & Motion Tools (Powered by @Darkshanu Open-Source Repos)
  {
    id: "ai-video-studio",
    name: "Hybrid AI Video & Motion Studio",
    category: "Web3 & Motion",
    description: "Seedance-style multi-shot timeline, reference images, camera keyframes, BPM beat sync & .webm export + Wan/LTX AI bridge.",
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

  // Developer Tools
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
    id: "ai-chat",
    name: "AI Chat Assistant",
    category: "Developer Tools",
    description: "Interactive AI Chat assistant powered by Groq API. Secure client-side execution, no data leaves your browser.",
    icon: "Braces",
    slug: "ai-chat",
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
  {
    id: "password-strength",
    name: "Password Strength Checker",
    category: "Developer Tools",
    description: "Evaluate password complexity, check entropy bits, and review strength classification metrics.",
    icon: "ShieldAlert",
    slug: "password-strength",
    categorySlug: "developer"
  },
  {
    id: "pin-generator",
    name: "PIN Generator",
    category: "Developer Tools",
    description: "Generate secure random numeric PIN codes of custom lengths locally.",
    icon: "Key",
    slug: "pin-generator",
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

  // Text Tools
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
    id: "case-converter",
    name: "Case Converter Utility",
    category: "Text Tools",
    description: "Convert textual case formats between UPPERCASE, lowercase, Title Case, and camelCase.",
    icon: "Type",
    slug: "case-converter",
    categorySlug: "text"
  },
  {
    id: "lorem-ipsum",
    name: "Lorem Ipsum Generator",
    category: "Text Tools",
    description: "Generate custom paragraphs of standard dummy Lorem Ipsum text for layouts.",
    icon: "FileText",
    slug: "lorem-ipsum",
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
    id: "text-reverser",
    name: "Text Reverser",
    category: "Text Tools",
    description: "Reverse your string characters or word sequences instantly.",
    icon: "Type",
    slug: "text-reverser",
    categorySlug: "text"
  },
  {
    id: "remove-spaces",
    name: "Remove Extra Spaces",
    category: "Text Tools",
    description: "Clean spacing: trim edges, collapse spaces, or remove all whitespaces.",
    icon: "Type",
    slug: "remove-spaces",
    categorySlug: "text"
  },
  {
    id: "duplicate-remover",
    name: "Duplicate Line Remover",
    category: "Text Tools",
    description: "Clean list data by filtering and purging duplicate rows client-side.",
    icon: "FileText",
    slug: "duplicate-remover",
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

  // Image Tools
  {
    id: "color-gradient",
    name: "Gradient & Color Designer",
    category: "Image Tools",
    description: "Create linear gradients, pick matching colors, and grab raw CSS copy codes.",
    icon: "Palette",
    slug: "color-gradient",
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
    id: "image-transform",
    name: "Image Rotate & Flip",
    category: "Image Tools",
    description: "Rotate and flip images horizontally or vertically client-side using canvas.",
    icon: "Palette",
    slug: "image-transform",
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

  // PDF Tools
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
  {
    id: "pdf-merge-split",
    name: "PDF Merge & Split",
    category: "PDF Tools",
    description: "Combine multiple PDF files, or split custom ranges locally inside the browser.",
    icon: "FileText",
    slug: "pdf-merge-split",
    categorySlug: "pdf"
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
  },

  // Calculators
  {
    id: "bmi-calculator",
    name: "BMI Calculator",
    category: "Calculators",
    description: "Calculate your Body Mass Index (BMI) using metric/imperial ratios and check classification.",
    icon: "Calculator",
    slug: "bmi-calculator",
    categorySlug: "calculator"
  },
  {
    id: "emi-calculator",
    name: "EMI Loan Calculator",
    category: "Calculators",
    description: "Compute Monthly Installments (EMI) and total interest payable on loans.",
    icon: "Calculator",
    slug: "emi-calculator",
    categorySlug: "calculator"
  },
  {
    id: "gst-calculator",
    name: "GST & Tax Calculator",
    category: "Calculators",
    description: "Compute net price, gross invoices, and tax values by adding or removing GST.",
    icon: "Calculator",
    slug: "gst-calculator",
    categorySlug: "calculator"
  },
  {
    id: "age-calculator",
    name: "Age Calculator",
    category: "Calculators",
    description: "Determine your exact age in years, months, and days from date of birth.",
    icon: "Calculator",
    slug: "age-calculator",
    categorySlug: "calculator"
  },
  {
    id: "percentage-calculator",
    name: "Percentage Calculator",
    category: "Calculators",
    description: "Find what amount corresponds to X% of Y, or calculate percentage fractions.",
    icon: "Calculator",
    slug: "percentage-calculator",
    categorySlug: "calculator"
  },
  {
    id: "discount-calculator",
    name: "Discount Calculator",
    category: "Calculators",
    description: "Determine total savings, price after discounts, and final sales tax values.",
    icon: "Calculator",
    slug: "discount-calculator",
    categorySlug: "calculator"
  },
  {
    id: "sip-calculator",
    name: "SIP Compounding Calculator",
    category: "Calculators",
    description: "Compute future maturity values and total capital interest gains on investments.",
    icon: "Calculator",
    slug: "sip-calculator",
    categorySlug: "calculator"
  },

  // Converters
  {
    id: "unit-converter",
    name: "Unit Metric Converter",
    category: "Converters",
    description: "Convert length, weight, speed, and temperature dimensions client-side instantly.",
    icon: "RefreshCw",
    slug: "unit-converter",
    categorySlug: "converter"
  },
  {
    id: "currency-converter",
    name: "Currency Simulator",
    category: "Converters",
    description: "Simulate global currency conversions locally using static exchange rates.",
    icon: "RefreshCw",
    slug: "currency-converter",
    categorySlug: "converter"
  }
];

export const utilityCategories = [
  "Web3 & Motion",
  "Developer Tools",
  "Text Tools",
  "Image Tools",
  "PDF Tools",
  "SEO Tools",
  "Calculators",
  "Converters"
];
