import { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBookings() {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/bookings`, {
          signal: controller.signal,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) {
          throw new Error(`Failed to fetch bookings (Status: ${res.status})`);
        }
        const data = await res.json();
        setBookings(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load bookings.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBookings();
    return () => controller.abort();
  }, []);

  return (
    <section>
      <h1 style={{ margin: '0 0 0.35rem 0', fontSize: '1.65rem', color: '#0f172a' }}>
        Study Space Bookings
      </h1>
      <p style={{ margin: '0 0 1.5rem 0', color: '#64748b' }}>
        Overview of all reserved study rooms and time slots.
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
        <p style={{ color: '#64748b' }}>Loading bookings...</p>
      ) : bookings.length === 0 ? (
        <p style={{ color: '#64748b' }}>No space bookings found.</p>
      ) : (
        <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#ffffff' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                <th style={{ padding: '0.75rem' }}>ID</th>
                <th style={{ padding: '0.75rem' }}>Space</th>
                <th style={{ padding: '0.75rem' }}>Patron</th>
                <th style={{ padding: '0.75rem' }}>Date</th>
                <th style={{ padding: '0.75rem' }}>Time Slot</th>
                <th style={{ padding: '0.75rem' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '0.75rem' }}>#{booking.id}</td>
                  <td style={{ padding: '0.75rem', fontWeight: 500 }}>
                    {booking.space?.name || `Space #${booking.spaceId}`}
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    {booking.user?.name || booking.user?.email || booking.userId}
                  </td>
                  <td style={{ padding: '0.75rem' }}>{booking.date}</td>
                  <td style={{ padding: '0.75rem' }}>
                    {booking.startTime} – {booking.endTime}
                  </td>
                  <td style={{ padding: '0.75rem', fontWeight: 600 }}>{booking.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
