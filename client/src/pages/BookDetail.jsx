import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AddToReadingListButton from '../components/AddToReadingListButton';

const API_URL = import.meta.env.VITE_API_URL;

function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBook() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`${API_URL}/books/${id}`, {
          signal: controller.signal,
        });
        if (res.status === 404) throw new Error('This book does not exist.');
        if (!res.ok) throw new Error(`Server responded with ${res.status}`);
        setBook(await res.json());
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadBook();
    return () => controller.abort();
  }, [id]);

  return (
    <main className="page">
      <Link to="/" className="back-link">
        Back to catalogue
      </Link>

      {loading && <p className="state-message">Loading book...</p>}

      {error && (
        <p className="state-message error" role="alert">
          {error}
        </p>
      )}

      {book && !loading && !error && (
        <article className="detail">
          <h1>{book.title}</h1>
          <p className="detail-author">by {book.author}</p>
          <AddToReadingListButton book={book} />
          <dl className="detail-meta">
            {book.genre?.name && (
              <>
                <dt>Genre</dt>
                <dd>{book.genre.name}</dd>
              </>
            )}
            {book.publishedAt && (
              <>
                <dt>Published</dt>
                <dd>{new Date(book.publishedAt).toLocaleDateString()}</dd>
              </>
            )}
            {book.isbn && (
              <>
                <dt>ISBN</dt>
                <dd>{book.isbn}</dd>
              </>
            )}
            {book.totalCopies != null && (
              <>
                <dt>Copies</dt>
                <dd>{book.totalCopies}</dd>
              </>
            )}
          </dl>
          {book.description && <p>{book.description}</p>}
        </article>
      )}
    </main>
  );
}

export default BookDetail;