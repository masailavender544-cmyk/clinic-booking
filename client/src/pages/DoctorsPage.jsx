import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGet } from '../lib/api';

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiGet('/doctors')
      .then(setDoctors)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="page">
      <h1>Find a doctor</h1>
      <p className="muted">Choose a doctor, pick a free time and book your appointment online.</p>
      {loading && <p>Loading doctors…</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {!loading && !error && doctors.length === 0 && <p>No doctors are available yet.</p>}
      <div className="grid">
        {doctors.map((d) => (
          <div className="card" key={d.id}>
            <h3>Dr {d.user.name}</h3>
            <p className="muted">{d.specialty}</p>
            {d.bio && <p>{d.bio}</p>}
            <p className="muted">Hours: {d.workStart} to {d.workEnd}</p>
            <Link className="btn" to={`/doctors/${d.id}`}>Book appointment</Link>
          </div>
        ))}
      </div>
    </main>
  );
}