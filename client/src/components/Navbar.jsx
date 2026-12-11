import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearToken, getToken } from '../lib/auth';
import { getRole } from '../lib/api';

export default function Navbar() {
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
    <nav className="nav">
      <Link to="/" className="brand">CareSlot</Link>
      <Link to="/">Doctors</Link>
      {loggedIn && <Link to="/my-appointments">My appointments</Link>}
      <span className="spacer">
        {loggedIn ? (
          <>
            <span>{role}</span>
            <button className="btn secondary" onClick={handleLogout}>Log out</button>
          </>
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