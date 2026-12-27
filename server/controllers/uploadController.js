import {
  deleteFromCloudinary,
  uploadBufferToCloudinary,
} from '../middleware/uploadMiddleware.js';

export async function uploadImages(req, res, next) {
  const uploaded = [];
  try {
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({ error: 'Please attach at least one image file.' });
    }

    if (
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !process.env.CLOUDINARY_API_KEY ||
      !process.env.CLOUDINARY_API_SECRET
    ) {
      return res.status(503).json({
        error: 'Cloudinary is not configured on this server.',
      });
    }

    for (const file of files) {
      const result = await uploadBufferToCloudinary(
        file.buffer,
        'homes-eleven/properties'
      );
      uploaded.push(result);
    }

    return res.status(201).json({ files: uploaded });
  } catch (error) {
    await Promise.allSettled(
      uploaded.map((item) => deleteFromCloudinary(item.publicId))
    );
    return next(error);
  }
}

export async function deleteImage(req, res, next) {
  try {
    const publicId = decodeURIComponent(req.params.publicId || '').trim();
    if (!publicId) {
      return res.status(400).json({ error: 'Image publicId is required.' });
    }

    await deleteFromCloudinary(publicId);
    return res.status(200).json({ deleted: true, publicId });
  } catch (error) {
    return next(error);
  }
}
