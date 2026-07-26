import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';
import LoadingScreen from './LoadingScreen.jsx';

/**
 * Guards nested routes behind authentication. Renders a loading
 * screen while the initial session check is in flight, so we never
 * flash a login redirect for an already-logged-in user on refresh.
 */
export default function ProtectedRoute({ adminOnly = false }) {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingScreen />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
