import fs from "fs/promises";
import { Content } from "../models/Content.js";
import { enqueue } from "./queue.js";
import { buildSafeFilePath } from "../utils/paths.js";

export function enqueueCleanup(payload) {
  enqueue({ type: "CONTENT_EXPIRED", payload, handler: handleCleanup });
}

export function startCleanupWorker() {
  console.log("Cleanup worker ready");
}

async function handleCleanup(payload) {
  const { contentId } = payload;
  const content = await Content.findById(contentId);
  if (!content) return;

  if (content.filePath) {
    const filePath = buildSafeFilePath(content.filePath);
    try {
      await fs.unlink(filePath);
    } catch (err) {
      if (err.code !== "ENOENT") {
        console.error("Failed to delete file", err);
      }
    }
  }

  await Content.deleteOne({ _id: contentId });
}
