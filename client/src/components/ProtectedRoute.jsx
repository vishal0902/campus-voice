import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Loader from './Loader.jsx';

export function StudentProtectedRoute({ children }) {
  const { isStudentVerified } = useAuth();
  const location = useLocation();

  if (!isStudentVerified) {
    return <Navigate to="/verify" state={{ from: location.pathname }} replace />;
  }

  return children;
}

export function AdminProtectedRoute({ children }) {
  const { isAdminAuthenticated, adminLoading } = useAuth();
  const location = useLocation();

  if (adminLoading) {
    return <Loader label="Checking admin session..." />;
  }

  if (!isAdminAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}
