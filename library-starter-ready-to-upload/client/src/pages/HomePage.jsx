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
    fetch(`${API_URL}/genres`)
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setGenres(Array.isArray(d) ? d : d.items || d.data || []))
      .catch(() => {});
  }, []);

  const handleSearch = useCallback((q) => setSearch(q), []);

  return (
    <main>
      <h1>Library Catalog</h1>
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <SearchBar onSearch={handleSearch} />
        <select value={genreId} onChange={(e) => setGenreId(e.target.value)} aria-label="Genre filter">
          <option value="">All Genres</option>
          {genres.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort books">
          <option value="title">Title (A–Z)</option>
          <option value="author">Author (A–Z)</option>
        </select>
      </div>
      <BookGrid genreId={genreId} search={search} sortBy={sortBy} />
    </main>
  );
}
