import multer from 'multer';
import { cloudinary } from '../config/cloudinary.js';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_FILES_PER_REQUEST = 10;

const storage = multer.memoryStorage();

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

export function uploadBufferToCloudinary(buffer, folder = 'homes-eleven/properties') {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(buffer);
  });
}

export async function deleteFromCloudinary(publicId) {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch (error) {
    console.error(`[cloudinary] Failed to delete ${publicId}:`, error.message);
  }
}

export async function deleteManyFromCloudinary(publicIds = []) {
  const uniqueIds = [...new Set(publicIds.filter(Boolean))];
  if (uniqueIds.length === 0) return;
  await Promise.allSettled(uniqueIds.map((id) => deleteFromCloudinary(id)));
}
