import { useState, useEffect } from 'react';

export default function SearchBar({ onSearch, initialValue = '' }) {
  const [inputValue, setInputValue] = useState(initialValue);

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(inputValue.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [inputValue, onSearch]);

  return (
    <input
      type="search"
      value={inputValue}
      onChange={(e) => setInputValue(e.target.value)}
      placeholder="Search by title or author..."
      aria-label="Search books by title or author"
      style={{ flex: '1 1 280px', padding: '0.65rem 0.9rem', border: '1px solid #cbd5e1', borderRadius: '6px' }}
    />
  );
}
