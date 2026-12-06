import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { MODELS } from "./src/data/models.js";

const MAX_PROXY_BODY_BYTES = 32 * 1024 * 1024;
const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
const MAX_IMAGE_COUNT = 8;

function validateChatPayload(payload) {
  if (!payload || typeof payload !== "object" || typeof payload.model !== "string" || !Array.isArray(payload.messages)) {
    return "The chat request is missing a model or message history.";
  }

  let imageCount = 0;
  let imageBytes = 0;
  for (const message of payload.messages) {
    if (!message || !["user", "assistant"].includes(message.role)) {
      return "The chat history contains an invalid message.";
    }
    if (typeof message.content === "string") continue;
    if (!Array.isArray(message.content)) return "Message content must be text or multimodal content.";

    for (const part of message.content) {
      if (part?.type === "text" && typeof part.text === "string") continue;
      if (part?.type !== "image_url") return "The chat history contains an unsupported content block.";

      const imageUrl = part.image_url?.url;
      const match = /^data:image\/(?:png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(imageUrl ?? "");
      if (!match) return "An image is missing, invalid, or not PNG, JPG, JPEG, or WEBP.";
      imageCount += 1;
      imageBytes += Math.floor((match[1].length * 3) / 4) - (match[1].endsWith("==") ? 2 : match[1].endsWith("=") ? 1 : 0);
      if (imageCount > MAX_IMAGE_COUNT) return `A request can include up to ${MAX_IMAGE_COUNT} images.`;
      if (imageBytes > MAX_IMAGE_BYTES) return "Images in a request cannot exceed 20 MB in total.";
    }
  }

  if (imageCount > 0 && !MODELS.some((model) => model.apiId === payload.model && model.supportsVision)) {
    return "The selected model does not support image understanding. Choose a vision-capable model.";
  }
  return null;
}

function openRouterDevProxy(apiKey) {
  return {
    name: "openrouter-dev-proxy",
    configureServer(server) {
      server.middlewares.use("/api/openrouter", async (request, response) => {
        response.setHeader("Content-Type", "application/json; charset=utf-8");
        response.setHeader("Cache-Control", "no-store");

        if (!apiKey) {
          response.statusCode = 503;
          response.end(JSON.stringify({ error: "OPENROUTER_API_KEY is not configured in .env." }));
          return;
        }

        const path = request.url?.split("?")[0];
        const isKeyCheck = request.method === "GET" && path === "/key";
        const isChatRequest = request.method === "POST" && path === "/chat/completions";
        if (!isKeyCheck && !isChatRequest) {
          response.statusCode = 404;
          response.end(JSON.stringify({ error: "OpenRouter endpoint not found." }));
          return;
        }

        try {
          let body;
          if (isChatRequest) {
            const contentLength = Number(request.headers["content-length"]);
            if (Number.isFinite(contentLength) && contentLength > MAX_PROXY_BODY_BYTES) {
              response.statusCode = 413;
              response.end(JSON.stringify({ error: "The chat request is too large." }));
              return;
            }
            const chunks = [];
            let size = 0;
            for await (const chunk of request) {
              size += chunk.length;
              if (size > MAX_PROXY_BODY_BYTES) {
                response.statusCode = 413;
                response.end(JSON.stringify({ error: "The chat request is too large." }));
                return;
              }
              chunks.push(chunk);
            }
            body = Buffer.concat(chunks).toString("utf8");
            let payload;
            try {
              payload = JSON.parse(body);
            } catch {
              response.statusCode = 400;
              response.end(JSON.stringify({ error: "The chat request must contain valid JSON." }));
              return;
            }
            const validationError = validateChatPayload(payload);
            if (validationError) {
              response.statusCode = 400;
              response.end(JSON.stringify({ error: validationError }));
              return;
            }
          }

          const upstream = await fetch(`https://openrouter.ai/api/v1${path}`, {
            method: request.method,
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
              "HTTP-Referer": "http://localhost",
              "X-Title": "Martin",
            },
            body,
            signal: AbortSignal.timeout(90_000),
          });
          const result = await upstream.json();
          response.statusCode = upstream.status;
          if (isKeyCheck && upstream.ok) {
            response.end(JSON.stringify({ valid: Boolean(result.data) }));
          } else {
            response.end(JSON.stringify(result));
          }
        } catch (error) {
          console.error("OpenRouter request failed:", error.message);
          if (!response.headersSent) response.statusCode = 502;
          response.end(JSON.stringify({ error: "Could not reach OpenRouter. Check the connection and try again." }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiKey = env.OPENROUTER_API_KEY?.trim();
  return {
    plugins: [react(), openRouterDevProxy(apiKey)],
    define: {
      "import.meta.env.OPENROUTER_CONFIGURED": JSON.stringify(Boolean(apiKey) && mode !== "production"),
    },
  };
});
