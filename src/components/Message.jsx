import { useState } from "react";
import { Check, Copy, RotateCw, ThumbsDown, ThumbsUp } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { formatTime } from "../utils/formatDate.js";
import TypingIndicator from "./TypingIndicator.jsx";

async function copyText(text) {
  await navigator.clipboard.writeText(text);
}

function CodeBlock({ language, children }) {
  const [copied, setCopied] = useState(false);
  const code = String(children).replace(/\n$/, "");
  const handleCopy = async () => {
    try {
      await copyText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      console.error("Could not copy code:", error);
    }
  };

  return (
    <div className="code-block">
      <div className="code-block-header"><span>{language || "CODE"}</span><button onClick={handleCopy} aria-label="Copy code">{copied ? <Check size={13} /> : <Copy size={13} />}{copied ? "Copied" : "Copy"}</button></div>
      <SyntaxHighlighter language={language || "text"} style={vscDarkPlus} PreTag="div" customStyle={{ margin: 0, padding: "17px 19px", background: "transparent", fontSize: "13px", lineHeight: "1.72" }}>
        {code}
      </SyntaxHighlighter>
    </div>
  );
}

export default function Message({ message, isLastAssistant, onRegenerate, onFeedback }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";
  const handleCopy = async () => {
    try {
      await copyText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      console.error("Could not copy message:", error);
    }
  };

  return (
    <article className={`message-row ${isUser ? "user-message" : "assistant-message"}`}>
      {!isUser && <div className="assistant-avatar"><span>M</span></div>}
      <div className="message-column">
        <div className="message-meta">
          <span>{isUser ? "You" : "Martin"}</span>
          <time dateTime={message.createdAt}>{formatTime(message.createdAt)}</time>
        </div>
        {isUser ? (
          <div className="user-bubble">
            {message.content && <p>{message.content}</p>}
            {message.attachments?.some((file) => file.kind === "image") && (
              <div className="message-image-grid">
                {message.attachments.filter((file) => file.kind === "image").map((file) => (
                  <figure className="message-image" key={file.id}>
                    {file.dataUrl
                      ? <img src={file.dataUrl} alt={file.name} loading="lazy" />
                      : <div className="missing-image-preview">Image unavailable</div>}
                    <figcaption>{file.name}</figcaption>
                  </figure>
                ))}
              </div>
            )}
            {message.attachments?.some((file) => file.kind !== "image") && (
              <div className="message-attachments">
                {message.attachments.filter((file) => file.kind !== "image").map((file, index) => (
                  <span className="message-attachment" key={`${file.name}-${index}`}>{file.name}</span>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="assistant-content">
            {message.content ? (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || "");
                    return match ? <CodeBlock language={match[1]}>{children}</CodeBlock> : <code className={className} {...props}>{children}</code>;
                  },
                  a({ href, children }) { return <a href={href} target="_blank" rel="noreferrer">{children}</a>; },
                }}
              >
                {message.content}
              </ReactMarkdown>
            ) : message.isStreaming ? <TypingIndicator /> : <p className="stopped-message">Generation stopped.</p>}
            {message.isStreaming && message.content && <span className="streaming-cursor" aria-label="Generating" />}
          </div>
        )}
        {isUser ? (
          <div className="message-actions user-message-actions">
            <button className={copied ? "action-copied" : ""} onClick={handleCopy} title={copied ? "Copied" : "Copy message"} aria-label={copied ? "Copied" : "Copy message"}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </button>
          </div>
        ) : (
          <div className="message-actions">
            <button className={copied ? "action-copied" : ""} onClick={handleCopy} title={copied ? "Copied" : "Copy response"} aria-label={copied ? "Copied" : "Copy response"}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </button>
            <button className={message.feedback === "up" ? "feedback-active" : ""} onClick={() => onFeedback(message.id, message.feedback === "up" ? null : "up")} title="Helpful" aria-label="Helpful"><ThumbsUp size={14} /></button>
            <button className={message.feedback === "down" ? "feedback-active" : ""} onClick={() => onFeedback(message.id, message.feedback === "down" ? null : "down")} title="Not helpful" aria-label="Not helpful"><ThumbsDown size={14} /></button>
            {isLastAssistant && <button onClick={() => onRegenerate(message.id)} title="Regenerate response" aria-label="Regenerate response"><RotateCw size={14} /></button>}
          </div>
        )}
      </div>
    </article>
  );
}
