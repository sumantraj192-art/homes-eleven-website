import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { uploadImagesMiddleware } from '../middleware/uploadMiddleware.js';
import { deleteImage, uploadImages } from '../controllers/uploadController.js';
import {
  createProperty,
  deleteProperty,
  getAdminProperties,
  updateProperty,
} from '../controllers/propertyController.js';
import {
  deleteEnquiry,
  getEnquiries,
  updateEnquiry,
} from '../controllers/enquiryController.js';
import { getAdminStats } from '../controllers/adminStatsController.js';

const router = Router();

// Every admin endpoint requires a valid authenticated admin session
router.use(protect);

// Dashboard overview stats
router.get('/stats', getAdminStats);

// Uploads
router.post('/uploads', uploadImagesMiddleware, uploadImages);
router.delete('/uploads/:publicId(*)', deleteImage);

// Properties CRUD
router.get('/properties', getAdminProperties);
router.post('/properties', createProperty);
router.patch('/properties/:id', updateProperty);
router.delete('/properties/:id', deleteProperty);

// Enquiries management
router.get('/enquiries', getEnquiries);
router.patch('/enquiries/:id', updateEnquiry);
router.delete('/enquiries/:id', deleteEnquiry);

export default router;
