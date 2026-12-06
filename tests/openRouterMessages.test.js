import assert from "node:assert/strict";
import test from "node:test";
import { MODELS } from "../src/data/models.js";
import { buildOpenRouterMessages } from "../src/utils/openRouterMessages.js";

const gpt = MODELS.find((model) => model.id === "gpt");
const deepseek = MODELS.find((model) => model.id === "deepseek");

test("keeps text-only conversation messages in the standard OpenRouter format", () => {
  const messages = [{ role: "user", content: "Explain this idea." }];

  assert.deepEqual(buildOpenRouterMessages(gpt, messages), messages);
});

test("sends multiple images as MIME-correct image_url blocks with their message text", () => {
  const firstImage = {
    kind: "image",
    name: "first.png",
    type: "image/png",
    dataUrl: "data:image/png;base64,iVBORw0KGgo=",
  };
  const secondImage = {
    kind: "image",
    name: "second.webp",
    type: "image/webp",
    dataUrl: "data:image/webp;base64,UklGRg==",
  };
  const conversation = [
    { role: "user", content: "Compare these images.", attachments: [firstImage, secondImage] },
    { role: "assistant", content: "The images show different scenes." },
  ];

  assert.deepEqual(buildOpenRouterMessages(gpt, conversation), [
    {
      role: "user",
      content: [
        { type: "text", text: "Compare these images." },
        { type: "image_url", image_url: { url: firstImage.dataUrl } },
        { type: "image_url", image_url: { url: secondImage.dataUrl } },
      ],
    },
    { role: "assistant", content: "The images show different scenes." },
  ]);
});

test("rejects images for a text-only model and missing image data", () => {
  const message = {
    role: "user",
    content: "What is in this picture?",
    attachments: [{ kind: "image", name: "picture.png", type: "image/png" }],
  };

  assert.throws(() => buildOpenRouterMessages(deepseek, [message]), /does not support image understanding/);
  assert.throws(() => buildOpenRouterMessages(gpt, [message]), /missing or invalid/);
});
