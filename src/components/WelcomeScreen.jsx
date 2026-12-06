import { Snowflake } from "lucide-react";
import { SUGGESTED_PROMPTS } from "../data/prompts.js";
import PromptCard from "./PromptCard.jsx";

export default function WelcomeScreen({ onPrompt }) {
  return (
    <section className="welcome-screen">
      <div className="welcome-content">
        <h1>What can I help you<br className="welcome-break" /> with <span>today?</span></h1>
        <p className="holiday-greeting"><Snowflake size={13} aria-hidden="true" /> A little winter wonder for your next big idea.<br className="welcome-sub-break" /> You can start anywhere.</p>
        <div className="prompt-grid">
          {SUGGESTED_PROMPTS.map((prompt) => <PromptCard key={prompt.title} prompt={prompt} onClick={onPrompt} />)}
        </div>
        <div className="welcome-footnote"><span className="footnote-line" /> A good place to begin. <span className="footnote-line" /></div>
      </div>
    </section>
  );
}
