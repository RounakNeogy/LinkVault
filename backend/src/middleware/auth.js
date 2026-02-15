import { verifyToken } from "../utils/token.js";

export function attachAuthIfPresent(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme === "Bearer" && token) {
    const payload = verifyToken(token);
    if (payload?.userId) {
      req.user = { id: payload.userId, email: payload.email };
    }
  }
  next();
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const payload = verifyToken(token);
  if (!payload?.userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  req.user = { id: payload.userId, email: payload.email };
  next();
}
