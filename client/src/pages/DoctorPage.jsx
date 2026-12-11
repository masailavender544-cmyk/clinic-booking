import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiGet } from '../lib/api';
import { getToken, postJson } from '../lib/auth';

// Today's date in Nairobi time (UTC+3), as YYYY-MM-DD
function today() {
  return new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export default function DoctorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [date, setDate] = useState(today());
  const [slots, setSlots] = useState([]);
  const [selected, setSelected] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiGet(`/doctors/${id}`)
      .then(setDoctor)
      .catch((err) => setError(err.message));
  }, [id]);

  const loadSlots = useCallback(async () => {
    try {
      const data = await apiGet(`/doctors/${id}/slots?date=${date}`);
      setSlots(data.slots);
    } catch (err) {
      setError(err.message);
    }
  }, [id, date]);

  useEffect(() => {
    setSelected('');
    setError('');
    setSuccess('');
    loadSlots();
  }, [loadSlots]);

  async function handleBook(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!getToken()) {
      navigate('/login', { state: { from: { pathname: `/doctors/${id}` } } });
      return;
    }
    setLoading(true);
    try {
      await postJson(
        '/appointments',
        { doctorId: Number(id), date, startTime: selected, reason },
        getToken(),
      );
      setSuccess('Appointment booked. You can see it under My appointments.');
      setReason('');
      setSelected('');
      await loadSlots();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <Link to="/">Back to doctors</Link>
      {doctor && (
        <>
          <h1>Dr {doctor.user.name}</h1>
          <p className="muted">{doctor.specialty} · {doctor.workStart} to {doctor.workEnd}</p>
          {doctor.bio && <p>{doctor.bio}</p>}
        </>
      )}

      <div className="card">
        <h3>Pick a time</h3>
        <label>
          Date{' '}
          <input
            className="field"
            style={{ maxWidth: 220 }}
            type="date"
            value={date}
            min={today()}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <div className="slots">
          {slots.map((s) => (
            <button
              type="button"
              key={s.time}
              className={`slot${selected === s.time ? ' selected' : ''}`}
              disabled={!s.available}
              onClick={() => setSelected(s.time)}
            >
              {s.time}
            </button>
          ))}
          {slots.length === 0 && <p className="muted">No slots for this day.</p>}
        </div>

        <form onSubmit={handleBook} className="form" style={{ margin: 0, padding: 0, border: 0 }}>
          <label>
            Reason for visit
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              minLength={3}
              maxLength={200}
              required
            />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          {success && <p className="success" role="status">{success}</p>}
          <button className="btn" type="submit" disabled={!selected || loading}>
            {loading ? 'Booking…' : selected ? `Book ${selected} on ${date}` : 'Choose a time first'}
          </button>
        </form>
      </div>
    </main>
  );
}