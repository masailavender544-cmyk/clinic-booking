import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';
import { clearToken, getToken } from '../lib/auth';
import { getRole } from '../lib/api';

export default function Navbar() {
  const { count } = useReadingList();
  const navigate = useNavigate();
  const [loggedIn, setLoggedIn] = useState(!!getToken());
  const [role, setRole] = useState(getRole());

  useEffect(() => {
    const sync = () => {
      setLoggedIn(!!getToken());
      setRole(getRole());
    };
    window.addEventListener('auth-changed', sync);
    return () => window.removeEventListener('auth-changed', sync);
  }, []);

  function handleLogout() {
    clearToken();
    navigate('/login');
  }

  return (
    <nav style={{ display: 'flex', gap: '1rem', padding: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
      <Link to="/">Books</Link>
      <Link to="/book-space">Book a space</Link>
      {role === 'ADMIN' && (
        <>
          <Link to="/admin/borrow-requests">Borrow requests</Link>
          <Link to="/admin/bookings">Bookings</Link>
        </>
      )}
      <Link to="/reading-list" aria-label="Reading list count">Reading list: {count}</Link>
      <span style={{ marginLeft: 'auto', display: 'flex', gap: '1rem' }}>
        {loggedIn ? (
          <button onClick={handleLogout}>Log out</button>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </span>
    </nav>
  );
}