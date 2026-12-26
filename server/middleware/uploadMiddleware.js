import crypto from 'node:crypto';
import fs from 'node:fs';
import fsPromises from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const UPLOADS_DIR = path.resolve(__dirname, '../uploads');

// Ensure local uploads directory exists at startup
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const EXT_BY_MIME = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_FILES_PER_REQUEST = 10;

const storage = multer.diskStorage({
  destination(req, file, cb) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    cb(null, UPLOADS_DIR);
  },
  filename(req, file, cb) {
    const ext = EXT_BY_MIME[file.mimetype] || path.extname(file.originalname).toLowerCase() || '.jpg';
    const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    cb(null, unique);
  },
});

function fileFilter(req, file, cb) {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    const error = new Error(
      `Unsupported file type (${file.mimetype}). Only JPEG, PNG, and WebP images are allowed.`
    );
    error.statusCode = 400;
    return cb(error, false);
  }
  return cb(null, true);
}

export const uploadImagesMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: MAX_FILES_PER_REQUEST,
  },
}).array('images', MAX_FILES_PER_REQUEST);

export async function deleteLocalUpload(publicId) {
  if (!publicId) return;
  const safeName = path.basename(String(publicId));
  if (!safeName || safeName === '.' || safeName === '..') return;
  const target = path.join(UPLOADS_DIR, safeName);
  try {
    await fsPromises.unlink(target);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.error(`[uploads] Failed to delete ${safeName}:`, error.message);
    }
  }
}

export async function deleteManyLocalUploads(publicIds = []) {
  const uniqueIds = [...new Set(publicIds.filter(Boolean))];
  if (uniqueIds.length === 0) return;
  await Promise.allSettled(uniqueIds.map((id) => deleteLocalUpload(id)));
}
