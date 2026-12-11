import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const { addBook } = useReadingList();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetch(`${API_URL}/books/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error('Book not found');
        return r.json();
      })
      .then(setBook)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p>Loading book...</p>;
  if (error) return <p role="alert">{error}</p>;
  if (!book) return null;

  const authorName = typeof book.author === 'object' ? book.author?.name : book.author;

  return (
    <div>
      <Link to="/">&larr; Back</Link>
      <h1>{book.title}</h1>
      <p>Author: {authorName}</p>
      {book.description && <p>{book.description}</p>}
      <button type="button" onClick={() => addBook(book)}>Add to Reading List</button>
    </div>
  );
}
