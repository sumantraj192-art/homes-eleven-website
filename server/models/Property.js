import mongoose from 'mongoose';

export const PROPERTY_CATEGORIES = [
  'Authority Plots',
  'Kisan Quota Plots',
  'Residential Plots',
  'Residential Apartments',
  'Industrial Plots',
  'Institutional Plots',
  'Agricultural Land',
  'Farmhouse Land',
  'Construction & Interiors',
];

export const PROPERTY_LOCATIONS = [
  'Noida',
  'Greater Noida',
  'Yamuna Expressway',
  'Hapur',
  'Garh Mukteshwar',
];

export const PROPERTY_STATUSES = ['Available', 'Reserved', 'Sold', 'Draft'];

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, default: '', trim: true },
    alt: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const keyFactSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Property title is required.'],
      trim: true,
      maxlength: 180,
    },
    slug: {
      type: String,
      required: [true, 'Property slug is required.'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Property category is required.'],
      enum: {
        values: PROPERTY_CATEGORIES,
        message: '{VALUE} is not a supported property category.',
      },
    },
    location: {
      type: String,
      required: [true, 'Property location is required.'],
      enum: {
        values: PROPERTY_LOCATIONS,
        message: '{VALUE} is not a supported location.',
      },
    },
    sectorOrArea: {
      type: String,
      default: '',
      trim: true,
    },
    size: {
      type: String,
      default: '',
      trim: true,
    },
    price: {
      type: Number,
      default: null,
      min: 0,
    },
    priceLabel: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: PROPERTY_STATUSES,
        message: '{VALUE} is not a valid property status.',
      },
      default: 'Available',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    summary: {
      type: String,
      default: '',
      trim: true,
    },
    highlights: {
      type: [String],
      default: [],
    },
    images: {
      type: [imageSchema],
      default: [],
    },
    googleMapUrl: {
      type: String,
      default: '',
      trim: true,
    },
    googleMapEmbedUrl: {
      type: String,
      default: '',
      trim: true,
    },
    reraId: {
      type: String,
      default: '',
      trim: true,
    },
    keyFacts: {
      type: [keyFactSchema],
      default: [],
    },
    allotmentDetails: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    farPotential: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    pricingPlans: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    permissibleUses: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for fast category + location + availability filtering
propertySchema.index({ category: 1, location: 1, status: 1 });

// Text index for keyword search across listings
propertySchema.index({
  title: 'text',
  summary: 'text',
  sectorOrArea: 'text',
  reraId: 'text',
  highlights: 'text',
});

export const Property = mongoose.model('Property', propertySchema);
export default Property;
