import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBookDetail() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`${API_URL}/books/${id}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Book not found.');
          }
          throw new Error(`Failed to load book details (Status: ${response.status})`);
        }

        const data = await response.json();
        setBook(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load book details.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBookDetail();

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <div
        role="status"
        aria-label="Loading book details"
        style={{
          padding: '2rem',
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          backgroundColor: '#f8fafc',
        }}
      >
        <div
          style={{
            height: '28px',
            width: '45%',
            backgroundColor: '#e2e8f0',
            borderRadius: '4px',
            marginBottom: '1rem',
          }}
        />
        <div
          style={{
            height: '18px',
            width: '25%',
            backgroundColor: '#e2e8f0',
            borderRadius: '4px',
            marginBottom: '1.5rem',
          }}
        />
        <div
          style={{
            height: '90px',
            width: '100%',
            backgroundColor: '#e2e8f0',
            borderRadius: '4px',
          }}
        />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Link
          to="/"
          style={{
            display: 'inline-block',
            marginBottom: '1rem',
            color: '#2563eb',
            textDecoration: 'none',
          }}
        >
          &larr; Back to Catalog
        </Link>
        <div
          role="alert"
          style={{
            padding: '1.5rem',
            border: '1px solid #fecaca',
            backgroundColor: '#fef2f2',
            color: '#991b1b',
            borderRadius: '8px',
          }}
        >
          <p style={{ margin: 0, fontWeight: 600 }}>{error}</p>
        </div>
      </div>
    );
  }

  if (!book) return null;

  const authorName =
    typeof book.author === 'object' && book.author !== null
      ? book.author.name
      : book.author || 'Unknown Author';

  const genreName =
    typeof book.genre === 'object' && book.genre !== null
      ? book.genre.name
      : book.genre;

  const isAvailable =
    typeof book.availableCopies === 'number'
      ? book.availableCopies > 0
      : book.available !== false;

  return (
    <article>
      <Link
        to="/"
        style={{
          display: 'inline-block',
          marginBottom: '1.25rem',
          color: '#2563eb',
          textDecoration: 'none',
          fontWeight: 500,
        }}
      >
        &larr; Back to Catalog
      </Link>

      <div
        style={{
          padding: '2rem',
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          backgroundColor: '#ffffff',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1rem',
          }}
        >
          <div>
            <h1 style={{ margin: '0 0 0.4rem 0', fontSize: '1.75rem', color: '#0f172a' }}>
              {book.title}
            </h1>
            <p style={{ margin: 0, fontSize: '1.1rem', color: '#475569' }}>
              by {authorName}
            </p>
          </div>

          <span
            style={{
              padding: '0.35rem 0.75rem',
              borderRadius: '999px',
              fontSize: '0.875rem',
              fontWeight: 600,
              backgroundColor: isAvailable ? '#dcfce7' : '#fee2e2',
              color: isAvailable ? '#166534' : '#991b1b',
            }}
          >
            {isAvailable ? 'Available' : 'Checked Out'}
          </span>
        </div>

        <dl
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '1rem',
            padding: '1rem 0',
            borderTop: '1px solid #f1f5f9',
            borderBottom: '1px solid #f1f5f9',
            margin: '1.25rem 0',
            fontSize: '0.95rem',
          }}
        >
          {genreName && (
            <div>
              <dt style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: '0.2rem' }}>
                Genre
              </dt>
              <dd style={{ margin: 0, fontWeight: 500, color: '#0f172a' }}>{genreName}</dd>
            </div>
          )}

          {book.isbn && (
            <div>
              <dt style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: '0.2rem' }}>
                ISBN
              </dt>
              <dd style={{ margin: 0, fontWeight: 500, color: '#0f172a' }}>{book.isbn}</dd>
            </div>
          )}

          {book.publishedYear && (
            <div>
              <dt style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: '0.2rem' }}>
                Published
              </dt>
              <dd style={{ margin: 0, fontWeight: 500, color: '#0f172a' }}>
                {book.publishedYear}
              </dd>
            </div>
          )}

          {typeof book.availableCopies === 'number' && (
            <div>
              <dt style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: '0.2rem' }}>
                Copies Available
              </dt>
              <dd style={{ margin: 0, fontWeight: 500, color: '#0f172a' }}>
                {book.availableCopies}
                {typeof book.totalCopies === 'number' ? ` / ${book.totalCopies}` : ''}
              </dd>
            </div>
          )}
        </dl>

        {book.description && (
          <div>
            <h2 style={{ fontSize: '1.1rem', margin: '0 0 0.5rem 0', color: '#0f172a' }}>
              Description
            </h2>
            <p style={{ margin: 0, lineHeight: 1.6, color: '#334155' }}>
              {book.description}
            </p>
          </div>
        )}
      </div>
    </article>
  );
}
