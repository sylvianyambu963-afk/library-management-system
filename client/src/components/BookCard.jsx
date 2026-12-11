import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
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
    <Link
      to={`/books/${book.id}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '1.25rem',
        border: '1px solid #e2e8f0',
        borderRadius: '8px',
        textDecoration: 'none',
        color: 'inherit',
        backgroundColor: '#ffffff',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
      }}
    >
      <div>
        {book.coverUrl && (
          <img
            src={book.coverUrl}
            alt={book.title}
            style={{
              width: '100%',
              height: '200px',
              objectFit: 'cover',
              borderRadius: '4px',
              marginBottom: '0.75rem',
            }}
          />
        )}
        <h3 style={{ margin: '0 0 0.35rem 0', fontSize: '1.1rem', color: '#0f172a' }}>
          {book.title}
        </h3>
        <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.9rem', color: '#475569' }}>
          {authorName}
        </p>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 'auto',
          paddingTop: '0.75rem',
          borderTop: '1px solid #f1f5f9',
          fontSize: '0.8rem',
        }}
      >
        {genreName ? (
          <span
            style={{
              backgroundColor: '#f1f5f9',
              color: '#334155',
              padding: '0.2rem 0.5rem',
              borderRadius: '4px',
            }}
          >
            {genreName}
          </span>
        ) : (
          <span />
        )}

        <span
          style={{
            fontWeight: 600,
            color: isAvailable ? '#15803d' : '#b91c1c',
          }}
        >
          {isAvailable ? 'Available' : 'Checked Out'}
        </span>
      </div>
    </Link>
  );
}
