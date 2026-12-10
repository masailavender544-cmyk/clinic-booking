import { useState } from 'react';
import { getToken, postJson } from '../lib/auth';

// Replace with a GET /spaces fetch if your API exposes spaces
const SPACES = [
  { id: 1, name: 'Study Room A' },
  { id: 2, name: 'Study Room B' },
  { id: 3, name: 'Group Meeting Room' },
  { id: 4, name: 'Computer Lab' },
];

const initial = { spaceId: '', date: '', startTime: '', endTime: '' };

export default function SpaceBookingPage() {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (form.endTime <= form.startTime) {
      setError('End time must be after start time.');
      return;
    }
    setLoading(true);
    try {
      await postJson('/bookings', { ...form, spaceId: Number(form.spaceId) }, getToken());
      setSuccess('Space booked.');
      setForm(initial);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 360, margin: '2rem auto', display: 'grid', gap: '0.75rem' }}>
      <h1>Book a space</h1>
      <label>
        Space
        <select name="spaceId" value={form.spaceId} onChange={handleChange} required>
          <option value="">Select a space</option>
          {SPACES.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </label>
      <label>
        Date
        <input type="date" name="date" value={form.date} onChange={handleChange} required />
      </label>
      <label>
        Start time
        <input type="time" name="startTime" value={form.startTime} onChange={handleChange} required />
      </label>
      <label>
        End time
        <input type="time" name="endTime" value={form.endTime} onChange={handleChange} required />
      </label>
      {error && <p role="alert">{error}</p>}
      {success && <p role="status">{success}</p>}
      <button type="submit" disabled={loading}>{loading ? 'Booking…' : 'Book space'}</button>
    </form>
  );
}