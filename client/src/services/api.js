// API service layer for Homes Eleven.
// Uses import.meta.env.VITE_API_BASE_URL to communicate with /server.

const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');
export const isApiConfigured = Boolean(API_BASE_URL);

function toSlug(text = '') {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Normalizes a MongoDB Property document into the shape used by existing UI components.
export function normalizeProperty(doc) {
  if (!doc) return null;

  const images = Array.isArray(doc.images) ? doc.images : [];
  const primaryImage = images[0] || null;
  const gallery = images.slice(1).map((img) => ({
    src: img.url || img.src || '',
    publicId: img.publicId || '',
    alt: img.alt || doc.title || doc.name || '',
    caption: img.caption || '',
  }));

  const name = doc.title || doc.name || '';
  const location = doc.sectorOrArea || doc.location || '';
  const shortLocation = String(doc.location || doc.shortLocation || '').toUpperCase();
  const category = doc.category || '';
  const categorySlug = doc.categorySlug || toSlug(category);

  const tag =
    doc.tag ||
    (doc.status === 'Sold'
      ? 'SOLD'
      : doc.status === 'Reserved'
        ? 'RESERVED'
        : category === 'Institutional Plots'
          ? 'INSTITUTIONAL'
          : 'FEATURED PROJECT');

  const summary = doc.summary || doc.description || '';

  return {
    id: doc._id || doc.id || null,
    slug: doc.slug,
    name,
    tag,
    featured: Boolean(doc.isFeatured ?? doc.featured),
    status: doc.status || 'Available',
    category,
    categorySlug,
    shortLocation,
    location,
    sizeSummary: doc.size || doc.sizeSummary || '',
    priceSummary: doc.priceLabel || doc.priceSummary || '',
    cardSummary: doc.cardSummary || summary.slice(0, 150) + (summary.length > 150 ? '…' : ''),
    directorySummary:
      doc.directorySummary || summary.slice(0, 170) + (summary.length > 170 ? '…' : ''),
    description: summary,
    locationDescription: doc.locationDescription || location,
    mapQuery: doc.mapQuery || `${location} ${doc.location || ''}`.trim(),
    mapUrl: doc.googleMapUrl || doc.mapUrl || '',
    mapEmbedUrl: doc.googleMapEmbedUrl || '',
    reraId: doc.reraId || '',
    coverImage: primaryImage?.url || doc.coverImage || '',
    coverAlt: primaryImage?.alt || doc.coverAlt || name,
    facts: Array.isArray(doc.keyFacts) ? doc.keyFacts : doc.facts || [],
    highlights: Array.isArray(doc.highlights) ? doc.highlights : [],
    allotmentDetails: doc.allotmentDetails || null,
    farPotential: doc.farPotential || null,
    pricing: doc.pricingPlans || doc.pricing || null,
    permissibleUses: Array.isArray(doc.permissibleUses) ? doc.permissibleUses : [],
    gallery,
  };
}

async function request(path, options = {}) {
  if (!API_BASE_URL) {
    throw new Error('VITE_API_BASE_URL is not configured.');
  }

  const headers = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message = payload?.error || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.details = payload?.details;
    throw error;
  }

  return payload;
}

export async function fetchProperties(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value));
    }
  });
  const suffix = query.toString() ? `?${query.toString()}` : '';
  const data = await request(`/api/properties${suffix}`);
  return {
    ...data,
    items: Array.isArray(data.items) ? data.items.map(normalizeProperty) : [],
  };
}

export async function fetchPropertyBySlug(slug) {
  const data = await request(`/api/properties/${encodeURIComponent(slug)}`);
  return normalizeProperty(data?.property);
}

export function submitEnquiry(payload) {
  return request('/api/enquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function loginAdmin(credentials) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function logoutAdmin() {
  return request('/api/auth/logout', {
    method: 'POST',
  });
}

export function getAdminMe() {
  return request('/api/auth/me');
}

// --- Admin Properties ---
export function fetchAdminProperties(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value));
    }
  });
  const suffix = query.toString() ? `?${query.toString()}` : '';
  return request(`/api/admin/properties${suffix}`);
}

export function createAdminProperty(payload) {
  return request('/api/admin/properties', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateAdminProperty(id, payload) {
  return request(`/api/admin/properties/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteAdminProperty(id) {
  return request(`/api/admin/properties/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

// --- Admin Uploads ---
export function uploadAdminImages(fileList) {
  const formData = new FormData();
  Array.from(fileList).forEach((file) => {
    formData.append('images', file);
  });
  return request('/api/admin/uploads', {
    method: 'POST',
    body: formData,
  });
}

export function deleteAdminImage(publicId) {
  return request(`/api/admin/uploads/${encodeURIComponent(publicId)}`, {
    method: 'DELETE',
  });
}

// --- Admin Dashboard Stats ---
export function fetchAdminStats() {
  return request('/api/admin/stats');
}

// --- Admin Enquiries ---
export function fetchAdminEnquiries(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value));
    }
  });
  const suffix = query.toString() ? `?${query.toString()}` : '';
  return request(`/api/admin/enquiries${suffix}`);
}

export function updateAdminEnquiry(id, updates) {
  const body = typeof updates === 'string' ? { status: updates } : updates;
  return request(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function deleteAdminEnquiry(id) {
  return request(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
