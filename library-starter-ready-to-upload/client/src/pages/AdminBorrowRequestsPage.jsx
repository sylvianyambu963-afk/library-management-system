import { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function AdminBorrowRequestsPage() {
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch(`${API_URL}/borrow-requests`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setRequests(Array.isArray(d) ? d : []))
      .catch(() => {});
  }, []);

  const updateStatus = async (id, status) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}/borrow-requests/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const updated = await res.json();
      setRequests((prev) => prev.map((r) => (r.id === id ? updated : r)));
    }
  };

  return (
    <div>
      <h1>Borrow Requests</h1>
      {requests.map((r) => (
        <div key={r.id} style={{ borderBottom: '1px solid #e2e8f0', padding: '0.75rem 0' }}>
          <span>#{r.id} — {r.book?.title || r.bookId} — {r.status} — Fine: ${r.fineAmount ?? 0}</span>
          <button type="button" onClick={() => updateStatus(r.id, 'APPROVED')} style={{ marginLeft: '0.5rem' }}>Approve</button>
          <button type="button" onClick={() => updateStatus(r.id, 'RETURNED')} style={{ marginLeft: '0.5rem' }}>Return</button>
        </div>
      ))}
    </div>
  );
}
