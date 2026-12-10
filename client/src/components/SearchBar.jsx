import { useEffect, useState } from 'react';

const DEBOUNCE_MS = 400;

function SearchBar({ onSearch }) {
  const [value, setValue] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(value.trim());
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [value, onSearch]);

  return (
    <input
      type="search"
      className="search-input"
      placeholder="Search by title or author..."
      aria-label="Search by title or author"
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
  );
}

export default SearchBar;