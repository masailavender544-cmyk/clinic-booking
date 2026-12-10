import { useEffect, useMemo, useState } from 'react';
import BookCard from './BookCard.jsx';

const API_URL = import.meta.env.VITE_API_URL;

function SkeletonGrid() {
  return (
    <div className="book-grid" aria-busy="true" aria-label="Loading books">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="book-card skeleton">
          <div className="book-cover" />
          <div className="book-info">
            <div className="skeleton-line" />
            <div className="skeleton-line short" />
          </div>
        </div>
      ))}
    </div>
  );
}

function BookGrid({ search, genreId, sort }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBooks() {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        if (genreId) params.set('genreId', genreId);
        if (search) params.set('search', search);

        const res = await fetch(`${API_URL}/books?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`Server responded with ${res.status}`);

        const data = await res.json();
        setBooks(Array.isArray(data) ? data : data.data ?? data.items ?? []);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadBooks();
    return () => controller.abort();
  }, [search, genreId]);

  const sortedBooks = useMemo(() => {
    const field = sort === 'author' ? 'author' : 'title';
    return [...books].sort((a, b) =>
      (a[field] ?? '').localeCompare(b[field] ?? '')
    );
  }, [books, sort]);

  if (loading) return <SkeletonGrid />;

  if (error) {
    return (
      <p className="state-message error" role="alert">
        Could not load books: {error}. Check that the API is running and try again.
      </p>
    );
  }

  if (sortedBooks.length === 0) {
    return (
      <p className="state-message">
        No books found. Try a different search or genre.
      </p>
    );
  }

  return (
    <div className="book-grid">
      {sortedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}

export default BookGrid;