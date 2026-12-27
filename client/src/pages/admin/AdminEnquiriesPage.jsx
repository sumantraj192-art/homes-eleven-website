import { useCallback, useEffect, useState } from 'react';
import { AdminLayout } from './AdminLayout.jsx';
import {
  deleteAdminEnquiry,
  fetchAdminEnquiries,
  updateAdminEnquiry,
} from '../../services/api.js';

const ENQUIRY_STATUSES = ['New', 'Contacted', 'Qualified', 'Closed'];

// Prevent Excel/Sheets formula injection when exporting user-submitted CSV values
function escapeCsvCell(value = '') {
  let str = String(value ?? '').replace(/\r?\n/g, ' ');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function AdminEnquiriesPage() {
  const [items, setItems] = useState([]);
  const [allCounts, setAllCounts] = useState({
    All: 0,
    New: 0,
    Contacted: 0,
    Qualified: 0,
    Closed: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [editingNotesId, setEditingNotesId] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [filteredData, allData] = await Promise.all([
        fetchAdminEnquiries({
          status: statusFilter || undefined,
          search: search.trim() || undefined,
          limit: 50,
        }),
        fetchAdminEnquiries({ limit: 50 }),
      ]);
      setItems(filteredData.items || []);

      const nextCounts = { All: 0, New: 0, Contacted: 0, Qualified: 0, Closed: 0 };
      for (const row of allData.items || []) {
        nextCounts.All += 1;
        if (row.status in nextCounts) nextCounts[row.status] += 1;
      }
      setAllCounts(nextCounts);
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
      await updateAdminEnquiry(id, { status: nextStatus });
      setFeedback(`Updated enquiry status to ${nextStatus}.`);
      await loadEnquiries();
    } catch (err) {
      setError(err.message || 'Could not update enquiry status.');
    }
  };

  const openNotes = (item) => {
    setEditingNotesId(item._id);
    setNotesDraft(item.notes || '');
  };

  const saveNotes = async (id) => {
    setSavingNotes(true);
    setFeedback('');
    setError('');
    try {
      await updateAdminEnquiry(id, { notes: notesDraft.trim() });
      setItems((prev) =>
        prev.map((row) =>
          row._id === id ? { ...row, notes: notesDraft.trim() } : row
        )
      );
      setEditingNotesId(null);
      setFeedback('Saved follow-up note.');
    } catch (err) {
      setError(err.message || 'Could not save note.');
    } finally {
      setSavingNotes(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setFeedback('');
    setError('');
    try {
      await deleteAdminEnquiry(deleteTarget._id);
      setDeleteTarget(null);
      setFeedback(`Deleted enquiry from "${deleteTarget.name}".`);
      await loadEnquiries();
    } catch (err) {
      setError(err.message || 'Could not delete enquiry.');
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Date',
      'Name',
      'Phone',
      'Email',
      'Category',
      'Preferred Location',
      'Budget',
      'Message',
      'Status',
      'Admin Notes',
    ];
    const rows = items.map((row) =>
      [
        new Date(row.createdAt).toLocaleDateString('en-IN'),
        row.name,
        row.phone,
        row.email || '',
        row.propertyCategory,
        row.preferredLocation || '',
        row.budget || '',
        row.message || '',
        row.status,
        row.notes || '',
      ]
        .map(escapeCsvCell)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `homes-eleven-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout
      title="Enquiries"
      subtitle="Track buyer leads, add follow-up notes, export CSV, and update status."
      newLeadsCount={allCounts.New}
      actions={
        <button
          type="button"
          className="btn btn-gold"
          onClick={handleExportCsv}
          disabled={items.length === 0}
        >
          Export CSV ↓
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
          aria-labelledby="delete-enq-title"
        >
          <div className="admin-modal">
            <h2 id="delete-enq-title">Delete Enquiry?</h2>
            <p>
              Permanently remove the enquiry from{' '}
              <strong>{deleteTarget.name}</strong> ({deleteTarget.phone})?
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
                {deleting ? 'Deleting...' : 'Delete Enquiry'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="admin-status-pills" role="group" aria-label="Status filters">
        <button
          type="button"
          className={`admin-pill ${statusFilter === '' ? 'is-active' : ''}`}
          onClick={() => setStatusFilter('')}
        >
          All ({allCounts.All})
        </button>
        {ENQUIRY_STATUSES.map((s) => (
          <button
            type="button"
            key={s}
            className={`admin-pill ${statusFilter === s ? 'is-active' : ''}`}
            onClick={() => setStatusFilter(s)}
          >
            {s} ({allCounts[s]})
          </button>
        ))}
      </div>

      <div className="admin-toolbar">
        <input
          type="search"
          placeholder="Search name, phone, category, or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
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
                <th>Message &amp; Notes</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const digits = String(item.phone || '').replace(/[^\d]/g, '');
                const waUrl = digits
                  ? `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}?text=${encodeURIComponent(
                      `Hello ${item.name}, thank you for contacting Homes Eleven regarding ${item.propertyCategory}.`
                    )}`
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
                    <td className="admin-message-cell">
                      <div>{item.message || '—'}</div>
                      {editingNotesId === item._id ? (
                        <div className="admin-notes-editor">
                          <textarea
                            rows={2}
                            value={notesDraft}
                            onChange={(e) => setNotesDraft(e.target.value)}
                            placeholder="Internal follow-up note..."
                          />
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="admin-btn-sm"
                              onClick={() => saveNotes(item._id)}
                              disabled={savingNotes}
                            >
                              {savingNotes ? 'Saving...' : 'Save Note'}
                            </button>
                            <button
                              type="button"
                              className="admin-btn-sm"
                              onClick={() => setEditingNotesId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="admin-notes-preview">
                          {item.notes ? (
                            <span className="admin-note-tag">Note: {item.notes}</span>
                          ) : null}
                          <button
                            type="button"
                            className="admin-btn-link"
                            onClick={() => openNotes(item)}
                          >
                            {item.notes ? 'Edit note' : '+ Add note'}
                          </button>
                        </div>
                      )}
                    </td>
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
                        onClick={() => setDeleteTarget(item)}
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
