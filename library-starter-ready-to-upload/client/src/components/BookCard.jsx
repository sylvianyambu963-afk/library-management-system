import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  const authorName = typeof book.author === 'object' && book.author ? book.author.name : book.author || 'Unknown Author';
  const genreName = typeof book.genre === 'object' && book.genre ? book.genre.name : book.genre;

  return (
    <Link to={`/books/${book.id}`} style={{ display: 'block', padding: '1.25rem', border: '1px solid #e2e8f0', borderRadius: '8px', textDecoration: 'none', color: 'inherit', backgroundColor: '#fff' }}>
      <h3 style={{ margin: '0 0 0.35rem 0' }}>{book.title}</h3>
      <p style={{ margin: '0 0 0.5rem 0', color: '#475569' }}>{authorName}</p>
      {genreName && <small style={{ color: '#334155' }}>{genreName}</small>}
    </Link>
  );
}
