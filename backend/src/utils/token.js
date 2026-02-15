import crypto from "crypto";

function base64url(input) {
  return Buffer.from(input).toString("base64url");
}

function fromBase64url(value) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function getAuthSecret() {
  const secret = process.env.AUTH_SECRET || "dev-only-secret-change-me";
  if (
    process.env.NODE_ENV === "production" &&
    (!process.env.AUTH_SECRET || secret === "dev-only-secret-change-me")
  ) {
    throw new Error("AUTH_SECRET must be set in production");
  }
  return secret;
}

function sign(unsignedToken) {
  return crypto.createHmac("sha256", getAuthSecret()).update(unsignedToken).digest("base64url");
}

export function createToken(payload) {
  const ttlHours = Number(process.env.AUTH_TOKEN_TTL_HOURS || 24);
  const now = Math.floor(Date.now() / 1000);
  const fullPayload = {
    ...payload,
    iat: now,
    exp: now + ttlHours * 60 * 60
  };

  const header = { alg: "HS256", typ: "JWT" };
  const encodedHeader = base64url(JSON.stringify(header));
  const encodedPayload = base64url(JSON.stringify(fullPayload));
  const unsigned = `${encodedHeader}.${encodedPayload}`;
  const signature = sign(unsigned);
  return `${unsigned}.${signature}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [encodedHeader, encodedPayload, signature] = parts;
  const unsigned = `${encodedHeader}.${encodedPayload}`;
  const expected = sign(unsigned);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const header = JSON.parse(fromBase64url(encodedHeader));
    if (header.alg !== "HS256") return null;
    const payload = JSON.parse(fromBase64url(encodedPayload));
    const now = Math.floor(Date.now() / 1000);
    if (!payload.exp || payload.exp <= now) return null;
    return payload;
  } catch {
    return null;
  }
}
