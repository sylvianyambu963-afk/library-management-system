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
    <div style={{ flex: '1 1 280px' }}>
      <input
        type="search"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder="Search by title or author..."
        aria-label="Search books by title or author"
        style={{
          width: '100%',
          padding: '0.65rem 0.9rem',
          fontSize: '1rem',
          border: '1px solid #cbd5e1',
          borderRadius: '6px',
          boxSizing: 'border-box',
        }}
      />
    </div>
  );
}
