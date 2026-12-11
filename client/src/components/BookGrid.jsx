import { useState, useEffect, useMemo } from 'react';
import BookCard from './BookCard.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function SkeletonCard() {
  return (
    <div
      aria-hidden="true"
      style={{
        padding: '1.25rem',
        border: '1px solid #e2e8f0',
        borderRadius: '8px',
        backgroundColor: '#f8fafc',
        height: '180px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div>
        <div
          style={{
            height: '20px',
            width: '75%',
            backgroundColor: '#e2e8f0',
            borderRadius: '4px',
            marginBottom: '0.75rem',
          }}
        />
        <div
          style={{
            height: '14px',
            width: '50%',
            backgroundColor: '#e2e8f0',
            borderRadius: '4px',
          }}
        />
      </div>
      <div
        style={{
          height: '16px',
          width: '40%',
          backgroundColor: '#e2e8f0',
          borderRadius: '4px',
        }}
      />
    </div>
  );
}

export default function BookGrid({ genreId = '', search = '', sortBy = 'title' }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBooks() {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        if (genreId) params.append('genreId', genreId);
        if (search) params.append('search', search);

        const queryString = params.toString();
        const url = `${API_URL}/books${queryString ? `?${queryString}` : ''}`;

        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Failed to fetch books (Status: ${response.status})`);
        }

        const data = await response.json();
        const list = Array.isArray(data) ? data : data.items || data.data || [];
        setBooks(list);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'An unexpected error occurred while loading books.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBooks();

    return () => controller.abort();
  }, [genreId, search]);

  const sortedBooks = useMemo(() => {
    const copy = [...books];
    copy.sort((a, b) => {
      if (sortBy === 'author') {
        const authorA =
          typeof a.author === 'object' && a.author !== null
            ? a.author.name || ''
            : a.author || '';
        const authorB =
          typeof b.author === 'object' && b.author !== null
            ? b.author.name || ''
            : b.author || '';
        return authorA.localeCompare(authorB);
      }
      return (a.title || '').localeCompare(b.title || '');
    });
    return copy;
  }, [books, sortBy]);

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '1.25rem',
  };

  if (loading) {
    return (
      <div style={gridStyle} role="status" aria-label="Loading books">
        {Array.from({ length: 8 }).map((_, idx) => (
          <SkeletonCard key={idx} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        style={{
          padding: '1.5rem',
          border: '1px solid #fecaca',
          backgroundColor: '#fef2f2',
          color: '#991b1b',
          borderRadius: '8px',
          textAlign: 'center',
        }}
      >
        <p style={{ margin: 0, fontWeight: 600 }}>Unable to load catalog</p>
        <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem' }}>{error}</p>
      </div>
    );
  }

  if (sortedBooks.length === 0) {
    return (
      <div
        style={{
          padding: '3rem 1.5rem',
          border: '1px dashed #cbd5e1',
          borderRadius: '8px',
          textAlign: 'center',
          color: '#64748b',
        }}
      >
        <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: 500 }}>No books found</p>
        <p style={{ margin: '0.4rem 0 0 0', fontSize: '0.9rem' }}>
          Try adjusting your search query or clearing the genre filter.
        </p>
      </div>
    );
  }

  return (
    <div style={gridStyle}>
      {sortedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}
