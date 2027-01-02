import mongoose from 'mongoose';
import { PROPERTY_CATEGORIES, PROPERTY_LOCATIONS } from './Property.js';

export const ENQUIRY_STATUSES = ['New', 'Contacted', 'Qualified', 'Closed'];

export const ENQUIRY_CATEGORIES = [
  ...PROPERTY_CATEGORIES,
  'Construction & Interiors',
  'Property Selling Assistance',
  'Investment Consultancy',
];

const enquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters.'],
      maxlength: [100, 'Name cannot exceed 100 characters.'],
    },
    phone: {
      type: String,
      required: [true, 'Mobile number is required.'],
      trim: true,
      match: [/^\+?\d[\d\s\-()]{8,16}\d$/, 'Please provide a valid phone number.'],
    },
    email: {
      type: String,
      default: '',
      lowercase: true,
      trim: true,
      maxlength: 160,
    },
    preferredLocation: {
      type: String,
      default: '',
      enum: {
        values: ['', ...PROPERTY_LOCATIONS, 'Open to suggestions'],
        message: '{VALUE} is not a valid preferred location.',
      },
    },
    propertyCategory: {
      type: String,
      required: [true, 'Property category is required.'],
      enum: {
        values: ENQUIRY_CATEGORIES,
        message: '{VALUE} is not a valid property category.',
      },
    },
    budget: {
      type: String,
      default: '',
      trim: true,
      maxlength: 80,
    },
    message: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1000,
    },
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      default: null,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: {
        values: ENQUIRY_STATUSES,
        message: '{VALUE} is not a valid enquiry status.',
      },
      default: 'New',
    },
  },
  {
    timestamps: true,
  }
);

enquirySchema.index({ status: 1, createdAt: -1 });
enquirySchema.index({ propertyId: 1 });

export const Enquiry = mongoose.model('Enquiry', enquirySchema);
export default Enquiry;
