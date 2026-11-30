import { Navigate, Outlet, useLocation } from 'react-router';
import { Loader } from '../components/Loader';
import { useAuth } from './AuthContext';

/** Protège les routes enfants : redirige vers /login si l'utilisateur n'est pas connecté. */
export function RequireAuth() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (isLoading) return <Loader label="Chargement de la session…" />;

  return <Outlet />;
}
