import fs from "fs/promises";
import path from "path";
import { Content } from "../models/Content.js";
import { enqueue } from "./queue.js";
import { buildSafeFilePath } from "../utils/paths.js";

export function enqueueUpload(payload) {
  enqueue({ type: "CONTENT_UPLOADED", payload, handler: handleUpload });
}

export function startUploadWorker() {
  console.log("Upload worker ready");
}

function safeExtension(originalName) {
  const ext = path.extname(originalName || "").slice(0, 10);
  return ext.replace(/[^a-zA-Z0-9.]/g, "");
}

async function handleUpload(payload) {
  const { contentId, fileBuffer, originalName, mimeType, size } = payload;
  const content = await Content.findById(contentId);
  if (!content) return;

  if (content.type === "text") {
    content.status = "ACTIVE";
    await content.save();
    return;
  }

  const ext = safeExtension(originalName);
  const safeFileName = `${content.publicId}${ext}`;
  const filePath = buildSafeFilePath(safeFileName);

  await fs.writeFile(filePath, fileBuffer);

  content.filePath = safeFileName;
  content.fileName = originalName;
  content.mimeType = mimeType;
  content.size = size;
  content.status = "ACTIVE";
  await content.save();
}
