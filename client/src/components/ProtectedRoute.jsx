import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectAuth } from '@/features/auth/authSlice';

export function ProtectedRoute() {
  const { isAuthenticated } = useSelector(selectAuth);
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return <Outlet />;
}

export function RoleRoute({ roles = [] }) {
  const { isAuthenticated, user } = useSelector(selectAuth);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!user || !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}
