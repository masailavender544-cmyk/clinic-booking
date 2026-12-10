import { useEffect, useState } from 'react';
import { apiGet, apiPatch } from '../lib/api';

const STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'BORROWED', 'RETURNED'];

export default function AdminBorrowRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setRequests(await apiGet('/borrow-requests'));
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function changeStatus(id, status) {
    try {
      await apiPatch(`/borrow-requests/${id}`, { status });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page">
      <h1>Borrow requests</h1>
      {loading && <p>Loading...</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && requests.length === 0 && !error && <p>No borrow requests yet.</p>}
      {requests.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th align="left">Member</th>
                <th align="left">Book</th>
                <th align="left">Requested</th>
                <th align="left">Due</th>
                <th align="left">Fine</th>
                <th align="left">Status</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id}>
                  <td>{r.user?.name} ({r.user?.email})</td>
                  <td>{r.book?.title}</td>
                  <td>{new Date(r.requestedAt).toLocaleDateString()}</td>
                  <td>{r.dueDate ? new Date(r.dueDate).toLocaleDateString() : '-'}</td>
                  <td>{r.fineAmount > 0 ? r.fineAmount : '-'}</td>
                  <td>
                    <select value={r.status} onChange={(e) => changeStatus(r.id, e.target.value)}>
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}