import { useState, useEffect, useMemo } from 'react';
import BookCard from './BookCard.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookGrid({ genreId = '', search = '', sortBy = 'title' }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (genreId) params.append('genreId', genreId);
        if (search) params.append('search', search);
        const qs = params.toString();
        const res = await fetch(`${API_URL}/books${qs ? `?${qs}` : ''}`, { signal: controller.signal });
        if (!res.ok) throw new Error(`Failed to fetch books (${res.status})`);
        const data = await res.json();
        setBooks(Array.isArray(data) ? data : data.items || data.data || []);
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [genreId, search]);

  const sortedBooks = useMemo(() => {
    const copy = [...books];
    copy.sort((a, b) => {
      if (sortBy === 'author') {
        const aAuthor = typeof a.author === 'object' ? a.author?.name || '' : a.author || '';
        const bAuthor = typeof b.author === 'object' ? b.author?.name || '' : b.author || '';
        return aAuthor.localeCompare(bAuthor);
      }
      return (a.title || '').localeCompare(b.title || '');
    });
    return copy;
  }, [books, sortBy]);

  if (loading) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }} aria-label="Loading books">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} style={{ height: '130px', borderRadius: '8px', backgroundColor: '#e2e8f0' }} />
        ))}
      </div>
    );
  }
  if (error) return <p role="alert" style={{ color: '#b91c1c' }}>{error}</p>;
  if (sortedBooks.length === 0) return <p>No books found.</p>;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }}>
      {sortedBooks.map((book) => <BookCard key={book.id} book={book} />)}
    </div>
  );
}
