import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { extractToken, postJson, setToken } from '../lib/auth';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await postJson('/auth/register', form);
      const token = extractToken(data);
      if (!token) throw new Error('The server did not return a login token');
      setToken(token);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <h1>Create account</h1>
      <label>
        Name
        <input name="name" value={form.name} onChange={handleChange} required />
      </label>
      <label>
        Email
        <input type="email" name="email" value={form.email} onChange={handleChange} required />
      </label>
      <label>
        Password
        <input type="password" name="password" value={form.password} onChange={handleChange} minLength={6} required />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn" type="submit" disabled={loading}>{loading ? 'Creating account…' : 'Register'}</button>
      <p>Already registered? <Link to="/login">Log in</Link></p>
    </form>
  );
}