import path from "path";
import fs from "fs";

export const PORT = parseInt(process.env.PORT || "3000", 10);
export const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.resolve(process.cwd(), "data");
export const DB_PATH = path.join(DATA_DIR, "nav.db");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads", "icons");
export const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
