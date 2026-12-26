import { v2 as cloudinary } from 'cloudinary';

export function configureCloudinary() {
  const {
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET,
  } = process.env;

  const isConfigured = Boolean(
    CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET
  );

  if (isConfigured) {
    cloudinary.config({
      cloud_name: CLOUDINARY_CLOUD_NAME,
      api_key: CLOUDINARY_API_KEY,
      api_secret: CLOUDINARY_API_SECRET,
      secure: true,
    });
  } else {
    console.warn(
      '[cloudinary] Missing credentials — image upload endpoints will remain unavailable until configured.'
    );
  }

  return isConfigured;
}

export { cloudinary };
