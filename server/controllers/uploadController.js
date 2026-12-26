import { deleteLocalUpload } from '../middleware/uploadMiddleware.js';

export async function uploadImages(req, res, next) {
  try {
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({ error: 'Please attach at least one image file.' });
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const uploaded = files.map((file) => ({
      url: `${baseUrl}/uploads/${file.filename}`,
      publicId: file.filename,
    }));

    return res.status(201).json({ files: uploaded });
  } catch (error) {
    return next(error);
  }
}

export async function deleteImage(req, res, next) {
  try {
    const publicId = decodeURIComponent(req.params.publicId || '').trim();
    if (!publicId) {
      return res.status(400).json({ error: 'Image filename/publicId is required.' });
    }

    await deleteLocalUpload(publicId);
    return res.status(200).json({ deleted: true, publicId });
  } catch (error) {
    return next(error);
  }
}
