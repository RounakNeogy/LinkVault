import express from "express";
import multer from "multer";
import { nanoid } from "nanoid";
import bcrypt from "bcryptjs";
import { Content } from "../models/Content.js";
import { parseExpiry, isExpired } from "../utils/validation.js";
import { enqueueUpload } from "../workers/uploadWorker.js";
import { enqueueCleanup } from "../workers/cleanupWorker.js";
import { attachAuthIfPresent, requireAuth } from "../middleware/auth.js";

const router = express.Router();

const maxFileMb = Number(process.env.MAX_FILE_MB || 10);
const maxTextChars = Number(process.env.MAX_TEXT_CHARS || 50000);
const allowedMimeTypes = new Set(
  (process.env.ALLOWED_FILE_TYPES ||
    "text/plain,image/png,image/jpeg,image/gif,application/pdf")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)
);
const allowedExtensions = new Set(
  (process.env.ALLOWED_FILE_EXTENSIONS || ".txt,.png,.jpg,.jpeg,.gif,.pdf")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean)
);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxFileMb * 1024 * 1024 }
});

function multipartOrJson(req, res, next) {
  const contentType = req.headers["content-type"] || "";
  if (contentType.includes("multipart/form-data")) {
    return upload.single("file")(req, res, next);
  }
  return express.json({ limit: "1mb" })(req, res, next);
}

function getFileExtension(fileName) {
  const index = (fileName || "").lastIndexOf(".");
  if (index <= 0) return "";
  return fileName.slice(index).toLowerCase();
}

router.get("/mine", requireAuth, async (req, res, next) => {
  try {
    const docs = await Content.find({ ownerId: req.user.id })
      .sort({ createdAt: -1 })
      .select("publicId type fileName status expiresAt views createdAt");
    res.json({
      items: docs.map((doc) => ({
        publicId: doc.publicId,
        type: doc.type,
        fileName: doc.fileName,
        status: doc.status,
        expiresAt: doc.expiresAt,
        views: doc.views,
        createdAt: doc.createdAt
      }))
    });
  } catch (err) {
    next(err);
  }
});

router.post("/", attachAuthIfPresent, multipartOrJson, async (req, res, next) => {
  try {
    const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
    const file = req.file;

    if ((text && file) || (!text && !file)) {
      return res.status(400).json({ error: "Provide either text or a file" });
    }
    if (text && text.length > maxTextChars) {
      return res.status(400).json({ error: `Text exceeds ${maxTextChars} characters` });
    }
    if (file) {
      const ext = getFileExtension(file.originalname);
      if (!allowedMimeTypes.has(file.mimetype) || !allowedExtensions.has(ext)) {
        return res
          .status(400)
          .json({ error: "File type not allowed" });
      }
    }

    const expiresAt = parseExpiry(req.body?.expiresAt);
    if (!expiresAt) {
      return res.status(400).json({ error: "Invalid expiresAt" });
    }
    if (isExpired(expiresAt)) {
      return res.status(400).json({ error: "Expiry must be in the future" });
    }

    const passwordRaw = typeof req.body?.password === "string" ? req.body.password : "";
    const passwordHash = passwordRaw ? await bcrypt.hash(passwordRaw, 10) : undefined;
    const oneTime = req.body?.oneTime === "true" || req.body?.oneTime === true;
    const maxViewsRaw = req.body?.maxViews;
    const maxViews = maxViewsRaw ? Number(maxViewsRaw) : undefined;
    if (maxViews !== undefined && (!Number.isInteger(maxViews) || maxViews <= 0)) {
      return res.status(400).json({ error: "maxViews must be a positive integer" });
    }

    const publicId = nanoid(12);
    const content = await Content.create({
      publicId,
      ownerId: req.user?.id,
      type: file ? "file" : "text",
      text: file ? undefined : text,
      status: "PENDING",
      expiresAt,
      passwordHash,
      oneTime,
      maxViews
    });

    enqueueUpload({
      contentId: content._id.toString(),
      fileBuffer: file ? file.buffer : null,
      originalName: file ? file.originalname : null,
      mimeType: file ? file.mimetype : null,
      size: file ? file.size : null
    });

    const baseUrl = process.env.PUBLIC_BASE_URL || "http://localhost:5173";
    return res.status(201).json({
      publicId,
      link: `${baseUrl}/v/${publicId}`,
      expiresAt
    });
  } catch (err) {
    next(err);
  }
});

router.delete("/:publicId", requireAuth, async (req, res, next) => {
  try {
    const { publicId } = req.params;
    const content = await Content.findOne({ publicId, ownerId: req.user.id }).select("_id");
    if (!content) {
      return res.status(404).json({ error: "Content not found" });
    }

    enqueueCleanup({ contentId: content._id.toString(), reason: "MANUAL_DELETE" });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
