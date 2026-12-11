import { useState, useEffect, useCallback } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function AdminBorrowRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/borrow-requests`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        throw new Error(`Failed to fetch borrow requests (Status: ${res.status})`);
      }
      const data = await res.json();
      setRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Unable to load borrow requests.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleStatusChange = async (id, status) => {
    setUpdatingId(id);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/borrow-requests/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update status.');
      }

      setRequests((prev) => prev.map((item) => (item.id === id ? data : item)));
    } catch (err) {
      setError(err.message || 'Error updating borrow request.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <section>
      <h1 style={{ margin: '0 0 0.35rem 0', fontSize: '1.65rem', color: '#0f172a' }}>
        Manage Borrow Requests
      </h1>
      <p style={{ margin: '0 0 1.5rem 0', color: '#64748b' }}>
        Approve, reject, or mark borrowed books as returned with automatic fine calculation.
      </p>

      {error && (
        <div
          role="alert"
          style={{
            padding: '0.75rem',
            marginBottom: '1rem',
            borderRadius: '6px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#991b1b',
          }}
        >
          {error}
        </div>
      )}

      {loading ? (
        <p style={{ color: '#64748b' }}>Loading borrow requests...</p>
      ) : requests.length === 0 ? (
        <p style={{ color: '#64748b' }}>No borrow requests found.</p>
      ) : (
        <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#ffffff' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                <th style={{ padding: '0.75rem' }}>ID</th>
                <th style={{ padding: '0.75rem' }}>Patron</th>
                <th style={{ padding: '0.75rem' }}>Book</th>
                <th style={{ padding: '0.75rem' }}>Status</th>
                <th style={{ padding: '0.75rem' }}>Due Date</th>
                <th style={{ padding: '0.75rem' }}>Fine</th>
                <th style={{ padding: '0.75rem' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '0.75rem' }}>#{req.id}</td>
                  <td style={{ padding: '0.75rem' }}>{req.user?.name || req.user?.email || req.userId}</td>
                  <td style={{ padding: '0.75rem', fontWeight: 500 }}>{req.book?.title || `Book #${req.bookId}`}</td>
                  <td style={{ padding: '0.75rem', fontWeight: 600 }}>{req.status}</td>
                  <td style={{ padding: '0.75rem' }}>
                    {req.dueDate ? new Date(req.dueDate).toLocaleDateString() : '—'}
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    ${Number(req.fineAmount || 0).toFixed(2)}
                  </td>
                  <td style={{ padding: '0.75rem', display: 'flex', gap: '0.5rem' }}>
                    {req.status === 'PENDING' && (
                      <>
                        <button
                          type="button"
                          disabled={updatingId === req.id}
                          onClick={() => handleStatusChange(req.id, 'APPROVED')}
                          style={{
                            padding: '0.35rem 0.65rem',
                            border: 'none',
                            borderRadius: '4px',
                            backgroundColor: '#16a34a',
                            color: '#ffffff',
                            cursor: 'pointer',
                          }}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === req.id}
                          onClick={() => handleStatusChange(req.id, 'REJECTED')}
                          style={{
                            padding: '0.35rem 0.65rem',
                            border: 'none',
                            borderRadius: '4px',
                            backgroundColor: '#dc2626',
                            color: '#ffffff',
                            cursor: 'pointer',
                          }}
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {req.status === 'APPROVED' && (
                      <button
                        type="button"
                        disabled={updatingId === req.id}
                        onClick={() => handleStatusChange(req.id, 'RETURNED')}
                        style={{
                          padding: '0.35rem 0.65rem',
                          border: 'none',
                          borderRadius: '4px',
                          backgroundColor: '#2563eb',
                          color: '#ffffff',
                          cursor: 'pointer',
                        }}
                      >
                        Mark Returned
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
