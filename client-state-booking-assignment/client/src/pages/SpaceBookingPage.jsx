import { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [spaceId, setSpaceId] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  const [loadingSpaces, setLoadingSpaces] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchSpaces() {
      setLoadingSpaces(true);
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/spaces`, {
          signal: controller.signal,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        if (!response.ok) {
          throw new Error(`Failed to load spaces (Status: ${response.status})`);
        }

        const data = await response.json();
        const list = Array.isArray(data) ? data : data.items || data.data || [];
        setSpaces(list);
        if (list.length > 0) {
          setSpaceId(String(list[0].id));
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load available spaces.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingSpaces(false);
        }
      }
    }

    fetchSpaces();
    return () => controller.abort();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (startTime && endTime && startTime >= endTime) {
      setError('End time must be after start time.');
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          spaceId: Number.isNaN(Number(spaceId)) ? spaceId : Number(spaceId),
          date,
          startTime,
          endTime,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const msg = Array.isArray(data.message) ? data.message.join(', ') : data.message;
        throw new Error(msg || 'Failed to submit space booking.');
      }

      setSuccessMessage('Space booked successfully.');
      setDate('');
      setStartTime('');
      setEndTime('');
    } catch (err) {
      setError(err.message || 'Unable to complete booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '520px', margin: '1rem auto', padding: '2rem', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#ffffff' }}>
      <h1 style={{ margin: '0 0 0.35rem 0', fontSize: '1.6rem', color: '#0f172a' }}>
        Book a Study Space
      </h1>
      <p style={{ margin: '0 0 1.5rem 0', color: '#64748b', fontSize: '0.95rem' }}>
        Select a room and preferred time slot to reserve your space.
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
            fontSize: '0.9rem',
          }}
        >
          {error}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          style={{
            padding: '0.75rem',
            marginBottom: '1rem',
            borderRadius: '6px',
            backgroundColor: '#dcfce7',
            border: '1px solid #bbf7d0',
            color: '#166534',
            fontSize: '0.9rem',
          }}
        >
          {successMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label htmlFor="space-select" style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 500 }}>
            Space
          </label>
          <select
            id="space-select"
            required
            disabled={loadingSpaces}
            value={spaceId}
            onChange={(e) => setSpaceId(e.target.value)}
            style={{ width: '100%', padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', backgroundColor: '#ffffff', boxSizing: 'border-box' }}
          >
            {loadingSpaces ? (
              <option value="">Loading spaces...</option>
            ) : spaces.length === 0 ? (
              <option value="">No spaces available</option>
            ) : (
              spaces.map((space) => (
                <option key={space.id} value={space.id}>
                  {space.name}
                  {space.capacity ? ` (Capacity: ${space.capacity})` : ''}
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <label htmlFor="booking-date" style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 500 }}>
            Date
          </label>
          <input
            id="booking-date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{ width: '100%', padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div>
            <label htmlFor="start-time" style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 500 }}>
              Start Time
            </label>
            <input
              id="start-time"
              type="time"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              style={{ width: '100%', padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box' }}
            />
          </div>

          <div>
            <label htmlFor="end-time" style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 500 }}>
              End Time
            </label>
            <input
              id="end-time"
              type="time"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              style={{ width: '100%', padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box' }}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || loadingSpaces || !spaceId}
          style={{
            marginTop: '0.5rem',
            padding: '0.75rem',
            border: 'none',
            borderRadius: '6px',
            backgroundColor: '#2563eb',
            color: '#ffffff',
            fontWeight: 600,
            cursor: submitting ? 'not-allowed' : 'pointer',
          }}
        >
          {submitting ? 'Booking...' : 'Confirm Booking'}
        </button>
      </form>
    </div>
  );
}
