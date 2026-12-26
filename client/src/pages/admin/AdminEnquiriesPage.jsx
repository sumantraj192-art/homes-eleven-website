import { useCallback, useEffect, useState } from 'react';
import { AdminLayout } from './AdminLayout.jsx';
import {
  deleteAdminEnquiry,
  fetchAdminEnquiries,
  updateAdminEnquiry,
} from '../../services/api.js';

const ENQUIRY_STATUSES = ['New', 'Contacted', 'Qualified', 'Closed'];

export function AdminEnquiriesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminEnquiries({
        status: statusFilter || undefined,
        search: search.trim() || undefined,
        limit: 50,
      });
      setItems(data.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load enquiries.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    document.title = 'Manage Enquiries | Homes Eleven Admin';
    loadEnquiries();
  }, [loadEnquiries]);

  const handleStatusChange = async (id, nextStatus) => {
    setFeedback('');
    setError('');
    try {
      await updateAdminEnquiry(id, nextStatus);
      setItems((prev) =>
        prev.map((item) => (item._id === id ? { ...item, status: nextStatus } : item))
      );
      setFeedback(`Updated enquiry status to ${nextStatus}.`);
    } catch (err) {
      setError(err.message || 'Could not update enquiry status.');
    }
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(`Delete enquiry from "${item.name}"?`);
    if (!confirmed) return;

    setFeedback('');
    setError('');
    try {
      await deleteAdminEnquiry(item._id);
      setItems((prev) => prev.filter((row) => row._id !== item._id));
      setFeedback(`Deleted enquiry from "${item.name}".`);
    } catch (err) {
      setError(err.message || 'Could not delete enquiry.');
    }
  };

  return (
    <AdminLayout
      title="Enquiries"
      subtitle="Track buyer leads and update their follow-up status."
    >
      {feedback ? (
        <div className="form-status form-status-success" role="status" style={{ marginBottom: 18 }}>
          {feedback}
        </div>
      ) : null}

      {error ? (
        <div className="form-status form-status-error" role="alert" style={{ marginBottom: 18 }}>
          {error}
        </div>
      ) : null}

      <div className="admin-toolbar">
        <input
          type="search"
          placeholder="Search name, phone, category, or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter enquiries by status"
        >
          <option value="">All Statuses</option>
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="api-state-box" role="status">
          Loading enquiries...
        </div>
      ) : items.length === 0 ? (
        <div className="api-state-box">No enquiries found.</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Lead</th>
                <th>Phone</th>
                <th>Category</th>
                <th>Location</th>
                <th>Budget</th>
                <th>Message</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const digits = String(item.phone || '').replace(/[^\d]/g, '');
                const waUrl = digits
                  ? `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`
                  : '';
                return (
                  <tr key={item._id}>
                    <td>
                      <strong>{item.name}</strong>
                      <div className="admin-subtext">
                        {new Date(item.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </div>
                    </td>
                    <td>
                      <a href={`tel:${item.phone}`} className="admin-inline-link">
                        {item.phone}
                      </a>
                      {waUrl ? (
                        <div className="admin-subtext">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="admin-inline-link"
                          >
                            WhatsApp ↗
                          </a>
                        </div>
                      ) : null}
                    </td>
                    <td>{item.propertyCategory}</td>
                    <td>{item.preferredLocation || '—'}</td>
                    <td>{item.budget || '—'}</td>
                    <td className="admin-message-cell">{item.message || '—'}</td>
                    <td>
                      <select
                        className={`admin-status-select status-${String(
                          item.status || 'new'
                        ).toLowerCase()}`}
                        value={item.status}
                        onChange={(e) => handleStatusChange(item._id, e.target.value)}
                        aria-label={`Status for ${item.name}`}
                      >
                        {ENQUIRY_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="admin-btn-danger-sm"
                        onClick={() => handleDelete(item)}
                      >
                        Delete
                      </button>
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
