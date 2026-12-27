import { Property } from '../models/Property.js';
import { deleteManyFromCloudinary } from '../middleware/uploadMiddleware.js';

function createSlug(text = '') {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parsePagination(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(query.limit, 10) || 12));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

function buildPropertyFilter(query, { includeDrafts = false } = {}) {
  const filter = {};

  if (!includeDrafts) {
    filter.status = { $ne: 'Draft' };
  } else if (query.status) {
    filter.status = String(query.status);
  }

  if (query.category) {
    filter.category = String(query.category);
  }

  if (query.location) {
    filter.location = String(query.location);
  }

  if (query.featured === 'true') {
    filter.isFeatured = true;
  } else if (query.featured === 'false') {
    filter.isFeatured = false;
  }

  const search = String(query.search || query.q || '').trim();
  if (search) {
    const safePattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { title: safePattern },
      { summary: safePattern },
      { sectorOrArea: safePattern },
      { reraId: safePattern },
      { location: safePattern },
    ];
  }

  return filter;
}

export async function getProperties(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = buildPropertyFilter(req.query, { includeDrafts: false });

    const [items, total] = await Promise.all([
      Property.find(filter)
        .sort({ isFeatured: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Property.countDocuments(filter),
    ]);

    return res.status(200).json({
      items,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getPropertyBySlug(req, res, next) {
  try {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const property = await Property.findOne({
      slug,
      status: { $ne: 'Draft' },
    });

    if (!property) {
      return res.status(404).json({ error: 'Property not found.' });
    }

    return res.status(200).json({ property });
  } catch (error) {
    return next(error);
  }
}

export async function getAdminProperties(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = buildPropertyFilter(req.query, { includeDrafts: true });

    const [items, total] = await Promise.all([
      Property.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Property.countDocuments(filter),
    ]);

    return res.status(200).json({
      items,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    });
  } catch (error) {
    return next(error);
  }
}

const ALLOWED_PROPERTY_FIELDS = [
  'title',
  'slug',
  'category',
  'location',
  'sectorOrArea',
  'size',
  'price',
  'priceLabel',
  'status',
  'isFeatured',
  'summary',
  'highlights',
  'images',
  'googleMapUrl',
  'googleMapEmbedUrl',
  'reraId',
  'keyFacts',
  'allotmentDetails',
  'farPotential',
  'pricingPlans',
  'permissibleUses',
];

function pickAllowedPropertyFields(body = {}) {
  const clean = {};
  for (const field of ALLOWED_PROPERTY_FIELDS) {
    if (body[field] !== undefined) {
      clean[field] = body[field];
    }
  }
  return clean;
}

export async function createProperty(req, res, next) {
  try {
    const body = pickAllowedPropertyFields(req.body);
    if (!body.slug && body.title) {
      body.slug = createSlug(body.title);
    }

    const property = await Property.create(body);
    return res.status(201).json({ property });
  } catch (error) {
    return next(error);
  }
}

export async function updateProperty(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await Property.findById(id);

    if (!existing) {
      return res.status(404).json({ error: 'Property not found.' });
    }

    const updates = pickAllowedPropertyFields(req.body);
    if (updates.slug) {
      updates.slug = createSlug(updates.slug);
    }

    let removedPublicIds = [];
    if (Array.isArray(updates.images)) {
      const nextIds = new Set(
        updates.images.map((img) => img?.publicId).filter(Boolean)
      );
      removedPublicIds = existing.images
        .map((img) => img?.publicId)
        .filter((publicId) => publicId && !nextIds.has(publicId));
    }

    const property = await Property.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (removedPublicIds.length > 0) {
      await deleteManyFromCloudinary(removedPublicIds);
    }

    return res.status(200).json({ property });
  } catch (error) {
    return next(error);
  }
}

export async function deleteProperty(req, res, next) {
  try {
    const { id } = req.params;
    const property = await Property.findByIdAndDelete(id);

    if (!property) {
      return res.status(404).json({ error: 'Property not found.' });
    }

    const publicIds = (property.images || [])
      .map((img) => img?.publicId)
      .filter(Boolean);

    if (publicIds.length > 0) {
      await deleteManyFromCloudinary(publicIds);
    }

    return res.status(200).json({ deleted: true, id: property._id });
  } catch (error) {
    return next(error);
  }
}
