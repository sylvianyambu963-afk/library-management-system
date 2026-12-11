import { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch(`${API_URL}/bookings`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setBookings(Array.isArray(d) ? d : []))
      .catch(() => {});
  }, []);

  return (
    <div>
      <h1>All Space Bookings</h1>
      {bookings.map((b) => (
        <div key={b.id} style={{ borderBottom: '1px solid #e2e8f0', padding: '0.75rem 0' }}>
          #{b.id} — {b.space?.name || b.spaceId} — {b.date} ({b.startTime}–{b.endTime}) — {b.status}
        </div>
      ))}
    </div>
  );
}
