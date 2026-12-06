import assert from "node:assert/strict";
import { File } from "node:buffer";
import test from "node:test";
import { MAX_IMAGE_SIZE_BYTES, prepareImageFile } from "../src/utils/imageValidation.js";

const PNG_SIGNATURE = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

test("prepares supported images as MIME-correct base64 data URLs", async () => {
  const image = await prepareImageFile(new File([PNG_SIGNATURE], "diagram.png", { type: "image/png" }));

  assert.equal(image.kind, "image");
  assert.equal(image.type, "image/png");
  assert.match(image.dataUrl, /^data:image\/png;base64,/);
  assert.equal(image.size, PNG_SIGNATURE.length);
});

test("accepts JPEG and WEBP signatures with their correct MIME types", async () => {
  const jpeg = await prepareImageFile(new File([new Uint8Array([0xff, 0xd8, 0xff])], "photo.JPG", { type: "image/jpeg" }));
  const webp = await prepareImageFile(new File([new TextEncoder().encode("RIFFxxxxWEBP")], "photo.webp", { type: "image/webp" }));

  assert.match(jpeg.dataUrl, /^data:image\/jpeg;base64,/);
  assert.match(webp.dataUrl, /^data:image\/webp;base64,/);
});

test("rejects a file with an unsupported extension", async () => {
  await assert.rejects(
    prepareImageFile(new File([PNG_SIGNATURE], "diagram.gif", { type: "image/gif" })),
    /PNG, JPG, JPEG, or WEBP/,
  );
});

test("rejects an image whose extension does not match its bytes", async () => {
  await assert.rejects(
    prepareImageFile(new File([PNG_SIGNATURE], "renamed.jpg", { type: "image/jpeg" })),
    /extension does not match/,
  );
});

test("rejects images that exceed the per-image size limit", async () => {
  const oversized = new File([new Uint8Array(MAX_IMAGE_SIZE_BYTES + 1)], "large.png", { type: "image/png" });

  await assert.rejects(prepareImageFile(oversized), /5 MB or smaller/);
});
