# Martin

A responsive AI chat interface built with React, Vite, Tailwind CSS, and JavaScript. It uses OpenRouter in development when a local API key is configured; without a key, it falls back to local mock responses.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with `npm run build`.

Run the focused image and multimodal payload tests with `npm test`.

## OpenRouter (local development)

Set `OPENROUTER_API_KEY` in the project-root `.env` file. `.env.example` shows the expected variable name; do not add a `VITE_` prefix. Restart the Vite dev server after changing `.env`, then open **Settings → OpenRouter connection → Check connection**.

The Vite development server reads the secret and proxies supported API requests to OpenRouter. The key is not added to browser code or returned to the frontend. When a key is configured, chat messages are sent to OpenRouter using the selected model; otherwise, local mock responses remain available. Provider requests may incur usage charges.

The key-injecting proxy exists only in Vite development mode. **Do not deploy the Vite dev server as a production API proxy.** Production builds keep the multimodal client enabled and send requests to `/api/openrouter`; provide a secure backend implementing `GET /api/openrouter/key` and `POST /api/openrouter/chat/completions`. The backend must store the API key and forward the chat-completions request to OpenRouter.

Images must be at most 5 MB each, with up to 4 images and 12 MB total per message. Up to 8 images and 20 MB total are sent as conversation context. Image data is stored in IndexedDB; conversation text and image metadata remain in local storage.

## Features

- Searchable, grouped conversation history saved in browser local storage.
- Streaming-style replies, Markdown, syntax-highlighted code, copy, feedback, and regeneration controls.
- PNG, JPG/JPEG, and WEBP image previews, multi-image messages, validated uploads, and persistent image history in IndexedDB.
- OpenRouter multimodal `image_url` messages and image-aware follow-up questions for vision-capable models.
- Selectable OpenRouter model IDs for GPT, Claude, Gemini, and DeepSeek; unsupported vision models are identified before image requests.
- Responsive navigation drawer, appearance settings, and chat preferences.

## Structure

- `src/components/` — reusable sidebar, composer, message, model selector, and settings UI.
- `src/data/` — model and welcome prompt definitions.
- `src/hooks/` — persistent conversation state.
- `src/pages/` — application page and chat orchestration.
- `src/utils/` — date grouping and mock-response helpers.

The model selector and `src/services/openRouter.js` define the provider integration; `vite.config.js` supplies a development-only server-side proxy.
