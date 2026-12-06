import { buildOpenRouterMessages } from "../utils/openRouterMessages.js";

export const OPENROUTER_CONFIGURED = import.meta.env.OPENROUTER_CONFIGURED === true;
export const OPENROUTER_API_ENABLED = OPENROUTER_CONFIGURED || import.meta.env.PROD;

function getPublicError(status) {
  if (status === 401 || status === 403) return "OpenRouter rejected the API key. Check that the key is active and has permission to use this model.";
  if (status === 402) return "The OpenRouter account has insufficient credits for this request.";
  if (status === 400) return "OpenRouter rejected this request. The selected model may not support images; choose a vision-capable model and try again.";
  if (status === 404) return "The selected model was not found. Try another model.";
  if (status === 413) return "This message is too large to send.";
  if (status === 429) return "OpenRouter rate limit reached. Wait a moment and try again.";
  if (status === 502 || status === 503) return "OpenRouter is unavailable. Check your .env configuration and connection.";
  return `OpenRouter returned an error (HTTP ${status}).`;
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`/api/openrouter${path}`, options);
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("Could not reach the local OpenRouter proxy. Restart the Vite dev server and try again.");
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error(`OpenRouter returned an unreadable response (HTTP ${response.status}).`);
  }

  if (!response.ok) {
    const error = new Error(getPublicError(response.status));
    error.status = response.status;
    throw error;
  }
  return result;
}

export async function checkOpenRouterConnection() {
  const result = await request("/key");
  if (result.valid !== true) {
    throw new Error("OpenRouter did not confirm this API key.");
  }
  return true;
}

export async function createOpenRouterResponse(model, messages, signal) {
  const formattedMessages = buildOpenRouterMessages(model, messages);
  const result = await request("/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: model.apiId,
      messages: formattedMessages,
      stream: false,
      temperature: 0.6,
      max_tokens: 1200,
    }),
    signal,
  });

  const content = result.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new Error("OpenRouter returned an empty response. Try again or choose a different model.");
  }
  return content;
}
