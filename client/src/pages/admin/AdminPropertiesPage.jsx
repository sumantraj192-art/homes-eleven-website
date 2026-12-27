import { useCallback, useEffect, useState } from 'react';
import { AdminLayout } from './AdminLayout.jsx';
import { LOCATIONS, PROPERTY_CATEGORIES } from '../../data/properties.js';
import {
  createAdminProperty,
  deleteAdminProperty,
  fetchAdminProperties,
  fetchAdminStats,
  updateAdminProperty,
  uploadAdminImages,
} from '../../services/api.js';

const CATEGORY_TITLES = PROPERTY_CATEGORIES.map((c) => c.title);
const LOCATION_NAMES = LOCATIONS.map((l) => l.name);
const STATUS_OPTIONS = ['Available', 'Reserved', 'Sold', 'Draft'];

const EMPTY_FORM = {
  title: '',
  slug: '',
  category: CATEGORY_TITLES[0],
  location: LOCATION_NAMES[0],
  sectorOrArea: '',
  size: '',
  priceLabel: '',
  status: 'Available',
  isFeatured: false,
  summary: '',
  googleMapUrl: '',
  reraId: '',
  highlightsText: '',
  permissibleUsesText: '',
  keyFacts: [{ label: '', value: '' }],
  images: [],
  allotmentJson: '',
  farJson: '',
  pricingJson: '',
};

function propertyToForm(doc) {
  return {
    title: doc.title || '',
    slug: doc.slug || '',
    category: doc.category || CATEGORY_TITLES[0],
    location: doc.location || LOCATION_NAMES[0],
    sectorOrArea: doc.sectorOrArea || '',
    size: doc.size || '',
    priceLabel: doc.priceLabel || '',
    status: doc.status || 'Available',
    isFeatured: Boolean(doc.isFeatured),
    summary: doc.summary || '',
    googleMapUrl: doc.googleMapUrl || '',
    reraId: doc.reraId || '',
    highlightsText: Array.isArray(doc.highlights) ? doc.highlights.join('\n') : '',
    permissibleUsesText: Array.isArray(doc.permissibleUses)
      ? doc.permissibleUses.join(', ')
      : '',
    keyFacts:
      Array.isArray(doc.keyFacts) && doc.keyFacts.length > 0
        ? doc.keyFacts.map((f) => ({ label: f.label || '', value: f.value || '' }))
        : [{ label: '', value: '' }],
    images: Array.isArray(doc.images) ? doc.images : [],
    allotmentJson: doc.allotmentDetails
      ? JSON.stringify(doc.allotmentDetails, null, 2)
      : '',
    farJson: doc.farPotential ? JSON.stringify(doc.farPotential, null, 2) : '',
    pricingJson: doc.pricingPlans ? JSON.stringify(doc.pricingPlans, null, 2) : '',
  };
}

function parseOptionalJson(raw, fieldName) {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    throw new Error(`${fieldName} must be valid JSON.`);
  }
}

export function AdminPropertiesPage() {
  const [items, setItems] = useState([]);
  const [newLeadsCount, setNewLeadsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [search, setSearch] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProperties = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [data, stats] = await Promise.all([
        fetchAdminProperties({
          status: statusFilter || undefined,
          category: categoryFilter || undefined,
          search: search.trim() || undefined,
          limit: 50,
        }),
        fetchAdminStats().catch(() => null),
      ]);
      setItems(data.items || []);
      if (stats?.enquiries?.newCount !== undefined) {
        setNewLeadsCount(stats.enquiries.newCount);
      }
    } catch (err) {
      setError(err.message || 'Failed to load properties.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, search]);

  useEffect(() => {
    document.title = 'Manage Properties | Homes Eleven Admin';
    loadProperties();
  }, [loadProperties]);

  const openAddForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEditForm = (doc) => {
    setEditingId(doc._id);
    setForm(propertyToForm(doc));
    setFormError('');
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
  };

  const handleFieldChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleFactChange = (index, key, value) => {
    setForm((prev) => {
      const next = [...prev.keyFacts];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, keyFacts: next };
    });
  };

  const addFactRow = () => {
    setForm((prev) => ({
      ...prev,
      keyFacts: [...prev.keyFacts, { label: '', value: '' }],
    }));
  };

  const removeFactRow = (index) => {
    setForm((prev) => ({
      ...prev,
      keyFacts:
        prev.keyFacts.length > 1
          ? prev.keyFacts.filter((_, i) => i !== index)
          : [{ label: '', value: '' }],
    }));
  };

  const handleImageUpload = async (event) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setFormError('');
    try {
      const data = await uploadAdminImages(files);
      const uploaded = (data.files || []).map((f) => ({
        url: f.url,
        publicId: f.publicId,
        alt: form.title || 'Property photo',
      }));
      setForm((prev) => ({ ...prev, images: [...prev.images, ...uploaded] }));
    } catch (err) {
      setFormError(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const moveImage = (index, direction) => {
    setForm((prev) => {
      const next = [...prev.images];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, images: next };
    });
  };

  const removeImageFromForm = (index) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setFormError('');
    setFeedback('');

    if (!form.title.trim()) {
      setFormError('Property title is required.');
      return;
    }

    let payload;
    try {
      payload = {
        title: form.title.trim(),
        slug: form.slug.trim() || undefined,
        category: form.category,
        location: form.location,
        sectorOrArea: form.sectorOrArea.trim(),
        size: form.size.trim(),
        priceLabel: form.priceLabel.trim(),
        status: form.status,
        isFeatured: form.isFeatured,
        summary: form.summary.trim(),
        googleMapUrl: form.googleMapUrl.trim(),
        reraId: form.reraId.trim(),
        highlights: form.highlightsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        permissibleUses: form.permissibleUsesText
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        keyFacts: form.keyFacts
          .map((f) => ({ label: f.label.trim(), value: f.value.trim() }))
          .filter((f) => f.label && f.value),
        images: form.images,
        allotmentDetails: parseOptionalJson(form.allotmentJson, 'Allotment Details'),
        farPotential: parseOptionalJson(form.farJson, 'FAR Potential'),
        pricingPlans: parseOptionalJson(form.pricingJson, 'Pricing Plans'),
      };
    } catch (err) {
      setFormError(err.message);
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await updateAdminProperty(editingId, payload);
        setFeedback(`Updated "${payload.title}".`);
      } else {
        await createAdminProperty(payload);
        setFeedback(`Created "${payload.title}".`);
      }
      closeForm();
      await loadProperties();
    } catch (err) {
      setFormError(err.message || 'Could not save property.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSold = async (doc) => {
    const nextStatus = doc.status === 'Sold' ? 'Available' : 'Sold';
    setFeedback('');
    try {
      await updateAdminProperty(doc._id, { status: nextStatus });
      setFeedback(`Marked "${doc.title}" as ${nextStatus}.`);
      await loadProperties();
    } catch (err) {
      setError(err.message || 'Could not update property status.');
    }
  };

  const handleToggleFeatured = async (doc) => {
    const nextFeatured = !doc.isFeatured;
    setFeedback('');
    try {
      await updateAdminProperty(doc._id, { isFeatured: nextFeatured });
      setFeedback(
        `${nextFeatured ? 'Added' : 'Removed'} "${doc.title}" ${
          nextFeatured ? 'to' : 'from'
        } Featured Projects.`
      );
      await loadProperties();
    } catch (err) {
      setError(err.message || 'Could not update featured state.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setFeedback('');
    setError('');
    try {
      await deleteAdminProperty(deleteTarget._id);
      setFeedback(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await loadProperties();
    } catch (err) {
      setError(err.message || 'Could not delete property.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout
      title="Properties"
      subtitle="Add, edit, upload & reorder Cloudinary photos, feature on Home, or mark listings Sold."
      newLeadsCount={newLeadsCount}
      actions={
        <button type="button" className="btn btn-gold" onClick={openAddForm}>
          + Add Property
        </button>
      }
    >
      {feedback ? (
        <div
          className="form-status form-status-success"
          role="status"
          style={{ marginBottom: 18 }}
        >
          {feedback}
        </div>
      ) : null}

      {error ? (
        <div
          className="form-status form-status-error"
          role="alert"
          style={{ marginBottom: 18 }}
        >
          {error}
        </div>
      ) : null}

      {deleteTarget ? (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-prop-title"
        >
          <div className="admin-modal">
            <h2 id="delete-prop-title">Delete Property?</h2>
            <p>
              Are you sure you want to permanently delete{' '}
              <strong>{deleteTarget.title}</strong>? All uploaded images will also
              be removed from Cloudinary.
            </p>
            <div className="admin-modal-actions">
              <button
                type="button"
                className="admin-btn-sm"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-btn-danger-solid"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {showForm ? (
        <section className="admin-card admin-form-card">
          <div className="admin-card-head">
            <h2>{editingId ? 'Edit Property' : 'Add New Property'}</h2>
            <button type="button" className="admin-btn-link" onClick={closeForm}>
              Cancel ✕
            </button>
          </div>

          <form onSubmit={handleSave} className="admin-form-grid">
            <div className="admin-field span-2">
              <label htmlFor="p-title">Property Title *</label>
              <input
                id="p-title"
                name="title"
                value={form.title}
                onChange={handleFieldChange}
                placeholder="e.g. The Sephyra"
                required
              />
            </div>

            <div className="admin-field">
              <label htmlFor="p-slug">Slug (optional — auto-generated)</label>
              <input
                id="p-slug"
                name="slug"
                value={form.slug}
                onChange={handleFieldChange}
                placeholder="e.g. the-sephyra"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="p-status">Status</label>
              <select
                id="p-status"
                name="status"
                value={form.status}
                onChange={handleFieldChange}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-field">
              <label htmlFor="p-category">Category</label>
              <select
                id="p-category"
                name="category"
                value={form.category}
                onChange={handleFieldChange}
              >
                {CATEGORY_TITLES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-field">
              <label htmlFor="p-location">Location</label>
              <select
                id="p-location"
                name="location"
                value={form.location}
                onChange={handleFieldChange}
              >
                {LOCATION_NAMES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-field">
              <label htmlFor="p-sector">Sector / Address</label>
              <input
                id="p-sector"
                name="sectorOrArea"
                value={form.sectorOrArea}
                onChange={handleFieldChange}
                placeholder="e.g. Sector 25, Yamuna Expressway"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="p-size">Size Summary</label>
              <input
                id="p-size"
                name="size"
                value={form.size}
                onChange={handleFieldChange}
                placeholder="e.g. 5,000.14 sq m"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="p-price">Price / Rent Label</label>
              <input
                id="p-price"
                name="priceLabel"
                value={form.priceLabel}
                onChange={handleFieldChange}
                placeholder="e.g. ₹32 Lakh / month"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="p-rera">RERA ID (optional)</label>
              <input
                id="p-rera"
                name="reraId"
                value={form.reraId}
                onChange={handleFieldChange}
                placeholder="e.g. UPRERAPRJ761382/10/2025"
              />
            </div>

            <div className="admin-field span-2">
              <label htmlFor="p-map">Google Maps URL (optional)</label>
              <input
                id="p-map"
                name="googleMapUrl"
                value={form.googleMapUrl}
                onChange={handleFieldChange}
                placeholder="https://maps.app.goo.gl/..."
              />
            </div>

            <div className="admin-field span-2">
              <label className="admin-checkbox-label">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={form.isFeatured}
                  onChange={handleFieldChange}
                />
                Show in Featured Projects on the Home page
              </label>
            </div>

            <div className="admin-field span-2">
              <label htmlFor="p-summary">Summary / Description</label>
              <textarea
                id="p-summary"
                name="summary"
                rows={4}
                value={form.summary}
                onChange={handleFieldChange}
              />
            </div>

            <div className="admin-field span-2">
              <label htmlFor="p-highlights">Highlights (one per line)</label>
              <textarea
                id="p-highlights"
                name="highlightsText"
                rows={4}
                value={form.highlightsText}
                onChange={handleFieldChange}
                placeholder="Stilt + 7-storey RCC building&#10;2 HYBON 13-passenger lifts"
              />
            </div>

            <div className="admin-field span-2">
              <label htmlFor="p-uses">
                Permissible Uses (comma-separated, optional)
              </label>
              <input
                id="p-uses"
                name="permissibleUsesText"
                value={form.permissibleUsesText}
                onChange={handleFieldChange}
                placeholder="School, Vocational Institute, Hostel, Coaching Centre"
              />
            </div>

            <div className="admin-field span-2">
              <label>Key Facts</label>
              <div className="admin-facts-list">
                {form.keyFacts.map((fact, idx) => (
                  <div className="admin-fact-row" key={idx}>
                    <input
                      placeholder="Label (e.g. Plot Area)"
                      value={fact.label}
                      onChange={(e) => handleFactChange(idx, 'label', e.target.value)}
                    />
                    <input
                      placeholder="Value (e.g. 5,000.14 sq m)"
                      value={fact.value}
                      onChange={(e) => handleFactChange(idx, 'value', e.target.value)}
                    />
                    <button
                      type="button"
                      className="admin-btn-danger-sm"
                      onClick={() => removeFactRow(idx)}
                      aria-label="Remove fact row"
                    >
                      ✕
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="admin-btn-sm"
                  onClick={addFactRow}
                  style={{ justifySelf: 'start' }}
                >
                  + Add Fact Row
                </button>
              </div>
            </div>

            <div className="admin-field span-2">
              <label htmlFor="p-images">
                Images (JPEG / PNG / WebP, max 5 MB each — first image is the cover photo)
              </label>
              <input
                id="p-images"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImageUpload}
                disabled={uploading}
              />
              {uploading ? (
                <small className="admin-muted">Uploading images to Cloudinary...</small>
              ) : null}
              {form.images.length > 0 ? (
                <div className="admin-image-grid">
                  {form.images.map((img, idx) => (
                    <div className="admin-image-tile" key={`${img.url}-${idx}`}>
                      <img src={img.url} alt={img.alt || 'Property'} />
                      {idx === 0 ? (
                        <span className="admin-cover-badge">Cover</span>
                      ) : null}
                      <div className="admin-image-controls">
                        <button
                          type="button"
                          onClick={() => moveImage(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move image left"
                          title="Move left"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImage(idx, 1)}
                          disabled={idx === form.images.length - 1}
                          aria-label="Move image right"
                          title="Move right"
                        >
                          →
                        </button>
                        <button
                          type="button"
                          onClick={() => removeImageFromForm(idx)}
                          aria-label="Remove image"
                          title="Remove"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="admin-field span-2">
              <details className="admin-advanced">
                <summary>
                  Optional Structured Data (FAR Potential, Pricing Plans, Allotment Details JSON)
                </summary>
                <div className="admin-advanced-body">
                  <label htmlFor="p-allotment">Allotment Details (JSON)</label>
                  <textarea
                    id="p-allotment"
                    name="allotmentJson"
                    rows={5}
                    value={form.allotmentJson}
                    onChange={handleFieldChange}
                  />
                  <label htmlFor="p-far">FAR Potential (JSON)</label>
                  <textarea
                    id="p-far"
                    name="farJson"
                    rows={5}
                    value={form.farJson}
                    onChange={handleFieldChange}
                  />
                  <label htmlFor="p-pricing">Pricing Plans (JSON)</label>
                  <textarea
                    id="p-pricing"
                    name="pricingJson"
                    rows={5}
                    value={form.pricingJson}
                    onChange={handleFieldChange}
                  />
                </div>
              </details>
            </div>

            {formError ? (
              <div
                className="admin-field span-2 form-status form-status-error"
                role="alert"
              >
                {formError}
              </div>
            ) : null}

            <div className="admin-field span-2 admin-form-actions">
              <button
                type="submit"
                className="btn btn-blue"
                disabled={saving || uploading}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Save Changes'
                    : 'Create Property'}
              </button>
              <button type="button" className="admin-btn-sm" onClick={closeForm}>
                Cancel
              </button>
            </div>
          </form>
        </section>
      ) : null}

      <div className="admin-toolbar">
        <input
          type="search"
          placeholder="Search title, area, or RERA..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="">All Categories</option>
          {CATEGORY_TITLES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="api-state-box" role="status">
          Loading properties...
        </div>
      ) : items.length === 0 ? (
        <div className="api-state-box">No properties match your filters.</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Property</th>
                <th>Category</th>
                <th>Location</th>
                <th>Price / Rent</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((doc) => {
                const thumb = doc.images?.[0]?.url || '';
                return (
                  <tr key={doc._id}>
                    <td>
                      <div className="admin-prop-cell">
                        {thumb ? (
                          <img src={thumb} alt="" className="admin-prop-thumb" />
                        ) : (
                          <div className="admin-prop-thumb is-empty">H11</div>
                        )}
                        <div>
                          <strong>{doc.title}</strong>
                          <div className="admin-subtext">
                            /{doc.slug}
                            {doc.status !== 'Draft' ? (
                              <>
                                {' '}·{' '}
                                <a
                                  href={`/projects/${doc.slug}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="admin-inline-link"
                                >
                                  View ↗
                                </a>
                              </>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{doc.category}</td>
                    <td>{doc.location}</td>
                    <td>{doc.priceLabel || '—'}</td>
                    <td>
                      <span
                        className={`status-badge status-${String(
                          doc.status || 'available'
                        ).toLowerCase()}`}
                      >
                        {doc.status}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className={`admin-btn-sm ${
                            doc.isFeatured ? 'is-featured-btn' : ''
                          }`.trim()}
                          onClick={() => handleToggleFeatured(doc)}
                          title="Toggle Featured on Home"
                        >
                          {doc.isFeatured ? '★ Featured' : '☆ Feature'}
                        </button>
                        <button
                          type="button"
                          className="admin-btn-sm"
                          onClick={() => handleToggleSold(doc)}
                        >
                          {doc.status === 'Sold' ? 'Mark Available' : 'Mark Sold'}
                        </button>
                        <button
                          type="button"
                          className="admin-btn-sm"
                          onClick={() => openEditForm(doc)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-btn-danger-sm"
                          onClick={() => setDeleteTarget(doc)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}
