import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function getStorageDir() {
  const root = path.resolve(__dirname, "..", "..");
  const dir = process.env.STORAGE_DIR || "storage";
  const storageDir = path.resolve(root, dir);
  if (!fs.existsSync(storageDir)) {
    fs.mkdirSync(storageDir, { recursive: true });
  }
  return storageDir;
}

export function buildSafeFilePath(fileName) {
  const storageDir = getStorageDir();
  const resolved = path.resolve(storageDir, fileName);
  if (!resolved.startsWith(storageDir + path.sep)) {
    const err = new Error("Invalid file path");
    err.code = "INVALID_PATH";
    throw err;
  }
  return resolved;
}
