import express from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { createToken } from "../utils/token.js";

const router = express.Router();

function normalizeEmail(raw) {
  return typeof raw === "string" ? raw.trim().toLowerCase() : "";
}

function validatePassword(raw) {
  return typeof raw === "string" && raw.length >= 8;
}

function responseForUser(user) {
  return { id: user._id.toString(), email: user.email };
}

router.post("/register", async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password;

    if (!email || !validatePassword(password)) {
      return res.status(400).json({ error: "Email and password (min 8 chars) are required" });
    }

    const exists = await User.findOne({ email }).select("_id");
    if (exists) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, passwordHash });
    const token = createToken({ userId: user._id.toString(), email: user.email });

    res.status(201).json({ token, user: responseForUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password;

    if (!email || typeof password !== "string") {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = createToken({ userId: user._id.toString(), email: user.email });
    res.json({ token, user: responseForUser(user) });
  } catch (err) {
    next(err);
  }
});

export default router;
