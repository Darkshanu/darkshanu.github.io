export interface CourseItem {
  id: string;
  title: string;
  category: "AI Tutorials" | "Prompt Engineering" | "Python" | "Machine Learning" | "SEO Guides";
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  readTime: string;
  description: string;
  steps: string[];
}

export const learningData: CourseItem[] = [
  {
    id: "prompt-eng-101",
    title: "Vetted Prompt Construction & Few-Shot Layouts",
    category: "Prompt Engineering",
    difficulty: "Beginner",
    readTime: "8 min read",
    description: "Learn how to structure instructions, establish correct roles, inject contextual references, and implement few-shot variables to secure consistent LLM outputs.",
    steps: [
      "Define System Identity (e.g., 'Act as a Senior QA Analyst')",
      "Establish Input Parameters & Schema scopes",
      "Inject multi-shot structured examples",
      "Draft precision output bounds (e.g., minifying, strict JSON)"
    ]
  },
  {
    id: "pytorch-intro",
    title: "Neural Architecture Modeling in PyTorch",
    category: "Machine Learning",
    difficulty: "Advanced",
    readTime: "15 min read",
    description: "Build a multi-layer perceptron neural network from scratch using PyTorch. Understand forward activation functions, backward propagation, learning curves, and loss parameters.",
    steps: [
      "Instantiate tensor dataset loaders",
      "Build model architecture subclass inheriting nn.Module",
      "Configure loss evaluation parameters & Adam optimizer",
      "Implement training loops and visualize validation loss"
    ]
  },
  {
    id: "python-automation",
    title: "Scripting Local Text Parsers and Automation Engines",
    category: "Python",
    difficulty: "Intermediate",
    readTime: "10 min read",
    description: "Automate system document scanning, log formatting, and custom metadata injection workflows using Python file operations.",
    steps: [
      "Configure arguments parser with argparse",
      "Implement recursively scanner using pathlibs",
      "Parse unstructured text values with Regular Expressions (re)",
      "Log formatted structures in JSON records"
    ]
  }
];
