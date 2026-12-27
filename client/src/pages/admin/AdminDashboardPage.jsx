import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminLayout } from './AdminLayout.jsx';
import { fetchAdminStats } from '../../services/api.js';

export function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminStats();
      setStats(data);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard stats.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Dashboard | Homes Eleven Admin';
    loadStats();
  }, [loadStats]);

  const maxCategoryCount = Math.max(
    1,
    ...(stats?.properties?.byCategory?.map((c) => c.count) || [1])
  );

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Live snapshot of your properties, categories, and incoming buyer enquiries."
      newLeadsCount={stats?.enquiries?.newCount || 0}
      actions={
        <div className="admin-row-actions">
          <Link to="/admin/properties" className="btn btn-gold">
            + Manage Properties
          </Link>
          <Link to="/admin/enquiries" className="btn btn-blue">
            View Enquiries ↗
          </Link>
        </div>
      }
    >
      {error ? (
        <div className="form-status form-status-error" role="alert" style={{ marginBottom: 18 }}>
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="api-state-box" role="status">
          Loading dashboard...
        </div>
      ) : stats ? (
        <>
          <section className="admin-kpi-grid" aria-label="Key metrics">
            <article className="admin-kpi-card">
              <span>Total Properties</span>
              <strong>{stats.properties.total}</strong>
              <small>{stats.properties.featured} featured on Home</small>
            </article>
            <article className="admin-kpi-card is-success">
              <span>Available</span>
              <strong>{stats.properties.byStatus.Available}</strong>
              <small>{stats.properties.byStatus.Reserved} reserved</small>
            </article>
            <article className="admin-kpi-card is-muted">
              <span>Sold / Draft</span>
              <strong>{stats.properties.byStatus.Sold}</strong>
              <small>{stats.properties.byStatus.Draft} draft listings</small>
            </article>
            <article className="admin-kpi-card is-gold">
              <span>Total Enquiries</span>
              <strong>{stats.enquiries.total}</strong>
              <small>{stats.enquiries.newCount} new awaiting follow-up</small>
            </article>
          </section>

          <div className="admin-dash-grid">
            <section className="admin-card">
              <div className="admin-card-head">
                <h2>Recent Enquiries</h2>
                <Link to="/admin/enquiries" className="admin-inline-link">
                  View all →
                </Link>
              </div>
              {stats.enquiries.recent.length === 0 ? (
                <p className="admin-muted">No enquiries submitted yet.</p>
              ) : (
                <div className="admin-table-wrap">
                  <table className="admin-table admin-table-compact">
                    <thead>
                      <tr>
                        <th>Buyer</th>
                        <th>Category</th>
                        <th>Status</th>
                        <th>Quick Reply</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.enquiries.recent.map((lead) => {
                        const digits = String(lead.phone || '').replace(/[^\d]/g, '');
                        const wa = digits
                          ? `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}?text=${encodeURIComponent(
                              `Hello ${lead.name}, thank you for contacting Homes Eleven regarding ${lead.propertyCategory}.`
                            )}`
                          : '';
                        return (
                          <tr key={lead._id}>
                            <td>
                              <strong>{lead.name}</strong>
                              <div className="admin-subtext">
                                {new Date(lead.createdAt).toLocaleDateString('en-IN', {
                                  day: '2-digit',
                                  month: 'short',
                                })}
                                {lead.preferredLocation ? ` · ${lead.preferredLocation}` : ''}
                              </div>
                            </td>
                            <td>{lead.propertyCategory}</td>
                            <td>
                              <span
                                className={`status-badge status-${String(
                                  lead.status || 'new'
                                ).toLowerCase()}`}
                              >
                                {lead.status}
                              </span>
                            </td>
                            <td>
                              <div className="admin-row-actions">
                                <a href={`tel:${lead.phone}`} className="admin-btn-sm">
                                  Call
                                </a>
                                {wa ? (
                                  <a
                                    href={wa}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="admin-btn-sm"
                                  >
                                    WhatsApp ↗
                                  </a>
                                ) : null}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="admin-card">
              <div className="admin-card-head">
                <h2>Listings by Category</h2>
                <Link to="/admin/properties" className="admin-inline-link">
                  Edit →
                </Link>
              </div>
              <div className="admin-bar-list">
                {stats.properties.byCategory.map((item) => (
                  <div className="admin-bar-row" key={item.category}>
                    <div className="admin-bar-label">
                      <span>{item.category}</span>
                      <strong>{item.count}</strong>
                    </div>
                    <div className="admin-bar-track">
                      <div
                        className="admin-bar-fill"
                        style={{
                          width: `${Math.round((item.count / maxCategoryCount) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </>
      ) : null}
    </AdminLayout>
  );
}
