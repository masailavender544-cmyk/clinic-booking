import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';
import { getToken, postJson } from '../lib/auth';

export default function ReadingListPage() {
  const { books, removeBook, clearList } = useReadingList();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRequest() {
    setError('');
    setSuccess('');
    if (!getToken()) {
      navigate('/login', { state: { from: { pathname: '/reading-list' } } });
      return;
    }
    setLoading(true);
    try {
      await postJson('/borrow-requests', { bookIds: books.map((b) => b.id) }, getToken());
      clearList();
      setSuccess('Borrow request sent. A librarian will review it.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <h1>My reading list</h1>
      {success && <p role="status">{success}</p>}
      {error && <p role="alert">{error}</p>}

      {books.length === 0 ? (
        <p>
          Your reading list is empty. <Link to="/">Browse the catalogue</Link>
        </p>
      ) : (
        <>
          <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: '0.5rem' }}>
            {books.map((b) => (
              <li key={b.id} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <Link to={`/books/${b.id}`}>{b.title}</Link>
                <span>by {b.author}</span>
                <button type="button" onClick={() => removeBook(b.id)}>Remove</button>
              </li>
            ))}
          </ul>
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
            <button type="button" onClick={handleRequest} disabled={loading}>
              {loading ? 'Sending…' : 'Request to borrow'}
            </button>
            <button type="button" onClick={clearList}>Clear list</button>
          </div>
        </>
      )}
    </main>
  );
}