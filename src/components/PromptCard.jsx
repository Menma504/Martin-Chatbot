import { ArrowUpRight } from "lucide-react";

export default function PromptCard({ prompt, onClick }) {
  const Icon = prompt.icon;
  return (
    <button className="prompt-card" onClick={() => onClick(prompt.title)}>
      <span className="prompt-icon"><Icon size={17} strokeWidth={1.7} /></span>
      <span className="prompt-copy"><strong>{prompt.title}</strong><small>{prompt.description}</small></span>
      <ArrowUpRight className="prompt-arrow" size={15} />
    </button>
  );
}
