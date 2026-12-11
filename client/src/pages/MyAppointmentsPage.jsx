import { useEffect, useState } from 'react';
import { apiGet, apiPatch, getRole } from '../lib/api';

function format(iso) {
  return new Date(iso).toLocaleString('en-GB', {
    timeZone: 'Africa/Nairobi',
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function MyAppointmentsPage() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const role = getRole();

  async function load() {
    try {
      setItems(await apiGet('/appointments/mine'));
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

  async function act(id, action) {
    try {
      await apiPatch(`/appointments/${id}/${action}`, {});
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page">
      <h1>My appointments</h1>
      {loading && <p>Loading…</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {!loading && items.length === 0 && !error && <p>You have no appointments yet.</p>}
      {items.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>When (Nairobi)</th>
                <th>Doctor</th>
                <th>Patient</th>
                <th>Reason</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((a) => (
                <tr key={a.id}>
                  <td>{format(a.startTime)}</td>
                  <td>Dr {a.doctor.user.name}</td>
                  <td>{a.patient.name}</td>
                  <td>{a.reason}</td>
                  <td><span className={`badge ${a.status}`}>{a.status}</span></td>
                  <td>
                    {a.status === 'BOOKED' && (
                      <>
                        <button className="btn danger" onClick={() => act(a.id, 'cancel')}>Cancel</button>{' '}
                        {role === 'DOCTOR' && (
                          <button className="btn" onClick={() => act(a.id, 'complete')}>Complete</button>
                        )}
                      </>
                    )}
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