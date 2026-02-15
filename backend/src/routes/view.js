import express from "express";
import fs from "fs";
import bcrypt from "bcryptjs";
import { Content } from "../models/Content.js";
import { isExpired } from "../utils/validation.js";
import { buildSafeFilePath } from "../utils/paths.js";

const router = express.Router();

router.get("/:publicId", async (req, res, next) => {
  try {
    const { publicId } = req.params;
    const content = await Content.findOne({ publicId });

    if (!content) {
      return res.status(403).json({ error: "Forbidden" });
    }

    if (isExpired(content.expiresAt)) {
      return res.status(403).json({ error: "Expired" });
    }

    if (content.status === "PENDING") {
      return res.status(202).json({ status: "PENDING", message: "Content is being processed" });
    }

    if (!canConsumeView(content)) {
      return res.status(403).json({ error: "View limit reached" });
    }

    const password = req.header("x-linkvault-password") || req.query.password || "";
    if (content.passwordHash) {
      if (!password) {
        return res.status(403).json({ error: "Password required" });
      }
      const ok = await bcrypt.compare(password, content.passwordHash);
      if (!ok) {
        return res.status(403).json({ error: "Invalid password" });
      }
    }

    if (content.type === "text") {
      const consumed = await consumeView(content);
      if (!consumed) {
        return res.status(403).json({ error: "View limit reached" });
      }
      return res.json({ type: "text", text: content.text, expiresAt: content.expiresAt });
    }

    return res.json({
      type: "file",
      fileName: content.fileName,
      mimeType: content.mimeType,
      size: content.size,
      downloadUrl: `/v/${publicId}/download`
    });
  } catch (err) {
    next(err);
  }
});

router.get("/:publicId/download", async (req, res, next) => {
  try {
    const { publicId } = req.params;
    const content = await Content.findOne({ publicId });

    if (!content) {
      return res.status(403).json({ error: "Forbidden" });
    }

    if (isExpired(content.expiresAt)) {
      return res.status(403).json({ error: "Expired" });
    }

    if (content.status !== "ACTIVE") {
      return res.status(202).json({ status: "PENDING", message: "Content is being processed" });
    }

    if (!canConsumeView(content)) {
      return res.status(403).json({ error: "View limit reached" });
    }

    const password = req.header("x-linkvault-password") || req.query.password || "";
    if (content.passwordHash) {
      if (!password) {
        return res.status(403).json({ error: "Password required" });
      }
      const ok = await bcrypt.compare(password, content.passwordHash);
      if (!ok) {
        return res.status(403).json({ error: "Invalid password" });
      }
    }

    if (content.type !== "file" || !content.filePath) {
      return res.status(400).json({ error: "Not a file" });
    }

    const consumed = await consumeView(content);
    if (!consumed) {
      return res.status(403).json({ error: "View limit reached" });
    }

    const filePath = buildSafeFilePath(content.filePath);
    if (!fs.existsSync(filePath)) {
      return res.status(403).json({ error: "Forbidden" });
    }

    res.setHeader("Content-Type", content.mimeType || "application/octet-stream");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=\"${content.fileName || content.publicId}\"`
    );

    const stream = fs.createReadStream(filePath);
    stream.on("error", next);
    stream.pipe(res);
  } catch (err) {
    next(err);
  }
});

async function consumeView(content) {
  if (!canConsumeView(content)) {
    return false;
  }

  const query = { _id: content._id };
  if (content.oneTime) {
    query.views = 0;
  }
  if (content.maxViews) {
    query.views = { $lt: content.maxViews };
  }

  const updated = await Content.findOneAndUpdate(query, { $inc: { views: 1 } });
  return !!updated;
}

function canConsumeView(content) {
  if (content.oneTime && content.views > 0) return false;
  if (content.maxViews && content.views >= content.maxViews) return false;
  return true;
}

export default router;
