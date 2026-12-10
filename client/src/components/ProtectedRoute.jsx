import { Navigate, useLocation } from 'react-router-dom';
import { getToken } from '../lib/auth';
import { getRole } from '../lib/api';

export default function ProtectedRoute({ children, role }) {
  const location = useLocation();
  if (!getToken()) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (role && getRole() !== role) {
    return <Navigate to="/" replace />;
  }
  return children;
}