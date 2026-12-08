export interface PromptItem {
  id: string;
  title: string;
  category: "ChatGPT" | "Midjourney" | "Claude" | "Gemini" | "Cursor AI" | "Coding" | "Marketing" | "Business";
  content: string;
  author: string;
  rating: number;
}

export const promptsData: PromptItem[] = [
  {
    id: "midjourney-cyberpunk",
    title: "Cinematic Cyberpunk Streetscape",
    category: "Midjourney",
    content: "A detailed cinematic street level view of a cyberpunk metropolis, neon lights glowing in rain puddles, high technological skyscrapers, ultra detailed, photorealistic, shot on 35mm lens, depth of field, Ray tracing, unreal engine 5 --ar 16:9 --style raw --v 6.0",
    author: "ConceptArtist99",
    rating: 4.9,
  },
  {
    id: "gpt-refactor",
    title: "TypeScript Performance Code Refactoring",
    category: "Coding",
    content: "Analyze the following TypeScript file for performance bottlenecks, memory leaks, and redundant loop cycles. Propose a refactored version adhering to strict DRY principles, optimizing recursive methods, and detail performance gains.",
    author: "DevArchitect",
    rating: 4.95,
  },
  {
    id: "claude-reasoning",
    title: "Step-by-Step Strategic Business Plan Analysis",
    category: "Claude",
    content: "Read this business plan outline. Conduct a comprehensive SWOT analysis, calculate estimated customer acquisition cost offsets, forecast potential churn metrics based on active pricing options, and detail critical failure modes. Think step-by-step.",
    author: "StartupConsultant",
    rating: 4.88,
  },
  {
    id: "marketing-copy",
    title: "Viral Hook Social Media Post Generator",
    category: "Marketing",
    content: "Draft a viral social media post hook for a newly launched B2B SaaS tool. Use emotional triggers, active verbs, address a major workflow bottleneck, keep it under 280 characters, and propose three variations.",
    author: "GrowthMarketer",
    rating: 4.75,
  },
  {
    id: "cursor-context",
    title: "Automate Integration Testing Prompts",
    category: "Cursor AI",
    content: "Inspect the context variables and active repository modules. Write an integration testing script for the server endpoint using Jest. Ensure all mock parameters cover border cases, validation failures, and authorization scopes.",
    author: "QA_Wizard",
    rating: 4.9,
  }
];
