export const MODELS = [
  { id: "gpt", apiId: "openai/gpt-4o", name: "GPT-4o", provider: "OpenAI", mark: "O", color: "model-openai", supportsVision: true },
  { id: "claude", apiId: "anthropic/claude-3.7-sonnet", name: "Claude 3.7", provider: "Anthropic", mark: "✳", color: "model-claude", supportsVision: true },
  { id: "gemini", apiId: "google/gemini-2.0-flash-001", name: "Gemini 2.0", provider: "Google", mark: "✦", color: "model-gemini", supportsVision: true },
  { id: "deepseek", apiId: "deepseek/deepseek-r1", name: "DeepSeek R1", provider: "DeepSeek", mark: "◈", color: "model-deepseek", supportsVision: false },
];

export const DEFAULT_MODEL = "gpt";
