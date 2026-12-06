export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGES_PER_MESSAGE = 4;
export const MAX_IMAGE_BYTES_PER_MESSAGE = 12 * 1024 * 1024;
export const MAX_IMAGES_PER_REQUEST = 8;
export const MAX_IMAGE_BYTES_PER_REQUEST = 20 * 1024 * 1024;

const EXTENSION_TYPES = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

function getExtension(name) {
  return name.slice(name.lastIndexOf(".")).toLowerCase();
}

function detectImageType(bytes) {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) return "image/png";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) return "image/webp";
  return null;
}

function toBase64(bytes) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

export async function prepareImageFile(file) {
  const expectedType = EXTENSION_TYPES[getExtension(file.name)];
  if (!expectedType) {
    throw new Error(`${file.name}: upload a PNG, JPG, JPEG, or WEBP image.`);
  }
  if (file.size === 0) {
    throw new Error(`${file.name}: the image is empty.`);
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error(`${file.name}: images must be 5 MB or smaller.`);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = detectImageType(bytes);
  if (!type || type !== expectedType) {
    throw new Error(`${file.name}: the file extension does not match a valid PNG, JPG, or WEBP image.`);
  }
  if (file.type && file.type !== type) {
    throw new Error(`${file.name}: the declared image type does not match the file contents.`);
  }

  return {
    id: crypto.randomUUID(),
    kind: "image",
    name: file.name,
    type,
    size: file.size,
    dataUrl: `data:${type};base64,${toBase64(bytes)}`,
  };
}

export function getImageDataUrlSize(dataUrl) {
  const match = /^data:image\/(?:png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl ?? "");
  if (!match) return null;
  const encoded = match[1];
  const padding = encoded.endsWith("==") ? 2 : encoded.endsWith("=") ? 1 : 0;
  return Math.floor((encoded.length * 3) / 4) - padding;
}
