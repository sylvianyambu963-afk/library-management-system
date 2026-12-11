import { useState, useEffect, useCallback } from 'react';
import SearchBar from '../components/SearchBar.jsx';
import BookGrid from '../components/BookGrid.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    let isMounted = true;

    async function fetchGenres() {
      try {
        const response = await fetch(`${API_URL}/genres`);
        if (!response.ok) return;
        const data = await response.json();
        const list = Array.isArray(data) ? data : data.items || data.data || [];
        if (isMounted) setGenres(list);
      } catch {
        // Fallback silently if /genres endpoint is unavailable
      }
    }

    fetchGenres();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSearch = useCallback((query) => {
    setSearch(query);
  }, []);

  return (
    <main>
      <header style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ margin: '0 0 0.25rem 0', fontSize: '1.85rem', color: '#0f172a' }}>
          Library Catalog
        </h1>
        <p style={{ margin: 0, color: '#64748b' }}>
          Browse and search available titles across our collection.
        </p>
      </header>

      <section
        aria-label="Catalog filters"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: '1.75rem',
          alignItems: 'center',
        }}
      >
        <SearchBar onSearch={handleSearch} />

        <select
          value={genreId}
          onChange={(e) => setGenreId(e.target.value)}
          aria-label="Filter by genre"
          style={{
            padding: '0.65rem 0.9rem',
            fontSize: '1rem',
            border: '1px solid #cbd5e1',
            borderRadius: '6px',
            backgroundColor: '#ffffff',
            minWidth: '180px',
          }}
        >
          <option value="">All Genres</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort books"
          style={{
            padding: '0.65rem 0.9rem',
            fontSize: '1rem',
            border: '1px solid #cbd5e1',
            borderRadius: '6px',
            backgroundColor: '#ffffff',
            minWidth: '160px',
          }}
        >
          <option value="title">Sort: Title (A–Z)</option>
          <option value="author">Sort: Author (A–Z)</option>
        </select>
      </section>

      <BookGrid genreId={genreId} search={search} sortBy={sortBy} />
    </main>
  );
}
