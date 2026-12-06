import { getImageDataUrlSize, MAX_IMAGE_BYTES_PER_REQUEST, MAX_IMAGES_PER_REQUEST } from "./imageValidation.js";

export function buildOpenRouterMessages(model, messages) {
  const imageMessages = messages.map((message) => {
    const images = (message.attachments ?? []).filter((attachment) => attachment.kind === "image");
    return { message, images };
  });
  const imageCount = imageMessages.reduce((count, item) => count + item.images.length, 0);

  if (imageCount > 0 && !model.supportsVision) {
    throw new Error(`${model.name} does not support image understanding. Select GPT-4o, Claude 3.7, or Gemini 2.0 to send images.`);
  }
  if (imageCount > MAX_IMAGES_PER_REQUEST) {
    throw new Error(`This request contains ${imageCount} images. Start a new conversation after sending up to ${MAX_IMAGES_PER_REQUEST} images.`);
  }

  let totalImageBytes = 0;
  return imageMessages.map(({ message, images }) => {
    if (images.length === 0) return { role: message.role, content: message.content ?? "" };

    const content = [];
    if (message.content?.trim()) content.push({ type: "text", text: message.content });

    images.forEach((image) => {
      const size = getImageDataUrlSize(image.dataUrl);
      if (size === null) {
        throw new Error(`Image data for "${image.name}" is missing or invalid. Remove it and attach the image again.`);
      }
      if (image.type !== image.dataUrl.slice(5, image.dataUrl.indexOf(";"))) {
        throw new Error(`Image type for "${image.name}" does not match its image data.`);
      }
      totalImageBytes += size;
      if (totalImageBytes > MAX_IMAGE_BYTES_PER_REQUEST) {
        throw new Error("Images in this conversation exceed the 20 MB limit. Start a new chat with fewer or smaller images.");
      }

      content.push({
        type: "image_url",
        image_url: { url: image.dataUrl },
      });
    });

    return { role: message.role, content };
  });
}
