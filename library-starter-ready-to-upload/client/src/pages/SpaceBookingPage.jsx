import { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [spaceId, setSpaceId] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/spaces`)
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => {
        const list = Array.isArray(d) ? d : d.items || d.data || [];
        setSpaces(list);
        if (list[0]) setSpaceId(String(list[0].id));
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ spaceId: Number(spaceId) || spaceId, date, startTime, endTime }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Booking failed');
      setMessage('Space booked!');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: '420px', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <h1>Book a Space</h1>
      {error && <p role="alert" style={{ color: '#b91c1c' }}>{error}</p>}
      {message && <p style={{ color: '#15803d' }}>{message}</p>}
      <select value={spaceId} onChange={(e) => setSpaceId(e.target.value)} aria-label="Space">
        {spaces.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
      <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} aria-label="Date" />
      <input type="time" required value={startTime} onChange={(e) => setStartTime(e.target.value)} aria-label="Start Time" />
      <input type="time" required value={endTime} onChange={(e) => setEndTime(e.target.value)} aria-label="End Time" />
      <button type="submit">Submit Booking</button>
    </form>
  );
}
