import { Outlet } from 'react-router-dom';
import { FullPageLoader } from '../components/ui/FullPageLoader';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';

export function RequireAuth() {
  const { user, initializing } = useAuth();
  const location = useLocation();

  if (initializing) return <FullPageLoader label="Checking your session" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

export function PublicOnly() {
  const { user, initializing, isAdmin } = useAuth();

  if (initializing) return <FullPageLoader label="Checking your session" />;
  if (user) return <Navigate to={isAdmin ? '/admin' : '/'} replace />;
  return <Outlet />;
}

export function AdminOnly() {
  const { isAdmin } = useAuth();
  if (!isAdmin) return <Navigate to="/" replace />;
  return <Outlet />;
}

export function CustomerOnly() {
  const { isAdmin } = useAuth();
  if (isAdmin) return <Navigate to="/admin" replace />;
  return <Outlet />;
}
