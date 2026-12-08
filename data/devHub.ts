export interface DevResource {
  id: string;
  name: string;
  category: "APIs" | "Open Source" | "VS Code Extensions" | "Developer Blogs";
  description: string;
  link: string;
  badge: string;
}

export const devResourcesData: DevResource[] = [
  {
    id: "public-apis",
    name: "Public APIs Directory",
    category: "APIs",
    description: "A collective index of free, open-source APIs covering weather, finance, mock data, and sports. No keys required.",
    link: "https://github.com/public-apis/public-apis",
    badge: "100% Free & Open",
  },
  {
    id: "ollama",
    name: "Ollama Local LLM System",
    category: "Open Source",
    description: "Run Llama 3, Mistral, and other large language models locally on macOS, Linux, and Windows.",
    link: "https://ollama.com",
    badge: "Self-Hosted",
  },
  {
    id: "cursor-editor",
    name: "Cursor AI Code Editor",
    category: "VS Code Extensions",
    description: "Fork of VS Code built with advanced chat modules, file index referencing, and inline code builders.",
    link: "https://cursor.sh",
    badge: "Highly Recommended",
  },
  {
    id: "langchain",
    name: "LangChain Node Orchestrator",
    category: "Open Source",
    description: "Framework to assemble agents, memory indices, and chains combining LLMs with external data arrays.",
    link: "https://langchain.com",
    badge: "TypeScript & Python",
  }
];
