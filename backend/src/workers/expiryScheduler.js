import { Content } from "../models/Content.js";
import { enqueueCleanup } from "./cleanupWorker.js";

const intervalMs = 60 * 1000;

export function startExpiryScheduler() {
  console.log("Expiry scheduler started");
  setInterval(sweepExpired, intervalMs);
  sweepExpired();
}

async function sweepExpired() {
  const now = new Date();
  const expired = await Content.find({
    status: { $in: ["PENDING", "ACTIVE"] },
    expiresAt: { $lte: now }
  }).select("_id");

  for (const doc of expired) {
    const claimed = await Content.findOneAndUpdate(
      { _id: doc._id, status: { $in: ["PENDING", "ACTIVE"] } },
      { $set: { status: "EXPIRED" } },
      { new: false }
    ).select("_id");
    if (claimed) {
      enqueueCleanup({ contentId: doc._id.toString(), reason: "AUTO_EXPIRED" });
    }
  }
}
