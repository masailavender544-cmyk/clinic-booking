import { useEffect, useState } from 'react';
import SearchBar from '../components/SearchBar.jsx';
import BookGrid from '../components/BookGrid.jsx';

const API_URL = import.meta.env.VITE_API_URL;

function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [sort, setSort] = useState('title');
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/genres`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setGenres(Array.isArray(data) ? data : data.data ?? []))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return (
    <main className="page">
      <h1 className="page-title">Library Catalogue</h1>

      <div className="toolbar">
        <SearchBar onSearch={setSearch} />

        <select
          aria-label="Filter by genre"
          value={genreId}
          onChange={(e) => setGenreId(e.target.value)}
        >
          <option value="">All genres</option>
          {genres.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort books"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="title">Sort by title</option>
          <option value="author">Sort by author</option>
        </select>
      </div>

      <BookGrid search={search} genreId={genreId} sort={sort} />
    </main>
  );
}

export default HomePage;