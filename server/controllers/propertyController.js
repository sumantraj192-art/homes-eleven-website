import { generateId, readCollection, writeCollection } from '../config/localDb.js';
import { deleteManyLocalUploads } from '../middleware/uploadMiddleware.js';

const COLLECTION = 'properties';

function createSlug(text = '') {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parsePagination(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(query.limit, 10) || 12));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

function filterProperties(items, query, { includeDrafts = false } = {}) {
  const search = String(query.search || query.q || '').trim().toLowerCase();

  return items.filter((item) => {
    if (!includeDrafts && item.status === 'Draft') return false;
    if (includeDrafts && query.status && item.status !== query.status) return false;
    if (query.category && item.category !== query.category) return false;
    if (query.location && item.location !== query.location) return false;
    if (query.featured === 'true' && !item.isFeatured) return false;
    if (query.featured === 'false' && item.isFeatured) return false;

    if (search) {
      const haystack = [
        item.title,
        item.summary,
        item.sectorOrArea,
        item.reraId,
        item.location,
        item.category,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(search)) return false;
    }

    return true;
  });
}

function sortPublic(items) {
  return [...items].sort((a, b) => {
    if (Boolean(b.isFeatured) !== Boolean(a.isFeatured)) {
      return b.isFeatured ? 1 : -1;
    }
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });
}

export async function getProperties(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const all = await readCollection(COLLECTION);
    const filtered = sortPublic(
      filterProperties(all, req.query, { includeDrafts: false })
    );
    const total = filtered.length;
    const items = filtered.slice(skip, skip + limit);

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
    const all = await readCollection(COLLECTION);
    const property = all.find(
      (item) => item.slug === slug && item.status !== 'Draft'
    );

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
    const all = await readCollection(COLLECTION);
    const filtered = filterProperties(all, req.query, { includeDrafts: true }).sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
    const total = filtered.length;
    const items = filtered.slice(skip, skip + limit);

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

export async function createProperty(req, res, next) {
  try {
    const title = String(req.body?.title || '').trim();
    if (!title) {
      return res.status(400).json({ error: 'Property title is required.' });
    }

    const slug = createSlug(req.body?.slug || title);
    const all = await readCollection(COLLECTION);

    if (all.some((item) => item.slug === slug)) {
      return res.status(409).json({
        error: `A property with slug "${slug}" already exists.`,
      });
    }

    const now = new Date().toISOString();
    const property = {
      _id: generateId(),
      title,
      slug,
      category: req.body?.category || 'Residential Plots',
      location: req.body?.location || 'Noida',
      sectorOrArea: String(req.body?.sectorOrArea || '').trim(),
      size: String(req.body?.size || '').trim(),
      price: req.body?.price ?? null,
      priceLabel: String(req.body?.priceLabel || '').trim(),
      status: req.body?.status || 'Available',
      isFeatured: Boolean(req.body?.isFeatured),
      summary: String(req.body?.summary || '').trim(),
      highlights: Array.isArray(req.body?.highlights) ? req.body.highlights : [],
      images: Array.isArray(req.body?.images) ? req.body.images : [],
      googleMapUrl: String(req.body?.googleMapUrl || '').trim(),
      googleMapEmbedUrl: String(req.body?.googleMapEmbedUrl || '').trim(),
      reraId: String(req.body?.reraId || '').trim(),
      keyFacts: Array.isArray(req.body?.keyFacts) ? req.body.keyFacts : [],
      allotmentDetails: req.body?.allotmentDetails || null,
      farPotential: req.body?.farPotential || null,
      pricingPlans: req.body?.pricingPlans || null,
      permissibleUses: Array.isArray(req.body?.permissibleUses)
        ? req.body.permissibleUses
        : [],
      createdAt: now,
      updatedAt: now,
    };

    all.unshift(property);
    await writeCollection(COLLECTION, all);
    return res.status(201).json({ property });
  } catch (error) {
    return next(error);
  }
}

export async function updateProperty(req, res, next) {
  try {
    const { id } = req.params;
    const all = await readCollection(COLLECTION);
    const index = all.findIndex((item) => item._id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Property not found.' });
    }

    const existing = all[index];
    const updates = { ...req.body };

    if (updates.slug) {
      updates.slug = createSlug(updates.slug);
      if (all.some((item, i) => i !== index && item.slug === updates.slug)) {
        return res.status(409).json({
          error: `A property with slug "${updates.slug}" already exists.`,
        });
      }
    }

    // Track removed local images so we delete orphaned files from server/uploads/
    let removedPublicIds = [];
    if (Array.isArray(updates.images)) {
      const nextIds = new Set(
        updates.images.map((img) => img?.publicId).filter(Boolean)
      );
      removedPublicIds = (existing.images || [])
        .map((img) => img?.publicId)
        .filter((publicId) => publicId && !nextIds.has(publicId));
    }

    const updated = {
      ...existing,
      ...updates,
      _id: existing._id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    };

    all[index] = updated;
    await writeCollection(COLLECTION, all);

    if (removedPublicIds.length > 0) {
      await deleteManyLocalUploads(removedPublicIds);
    }

    return res.status(200).json({ property: updated });
  } catch (error) {
    return next(error);
  }
}

export async function deleteProperty(req, res, next) {
  try {
    const { id } = req.params;
    const all = await readCollection(COLLECTION);
    const index = all.findIndex((item) => item._id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Property not found.' });
    }

    const [removed] = all.splice(index, 1);
    await writeCollection(COLLECTION, all);

    const publicIds = (removed.images || [])
      .map((img) => img?.publicId)
      .filter(Boolean);

    if (publicIds.length > 0) {
      await deleteManyLocalUploads(publicIds);
    }

    return res.status(200).json({ deleted: true, id: removed._id });
  } catch (error) {
    return next(error);
  }
}
