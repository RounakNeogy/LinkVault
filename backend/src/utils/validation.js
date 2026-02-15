export function parseExpiry(expiresAtRaw, createdAt = new Date()) {
  const defaultMinutes = Number(process.env.DEFAULT_EXPIRY_MINUTES || 10);
  if (!expiresAtRaw) {
    return new Date(createdAt.getTime() + defaultMinutes * 60 * 1000);
  }
  const parsed = new Date(expiresAtRaw);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed;
}

export function isExpired(expiresAt) {
  return expiresAt.getTime() <= Date.now();
}
