import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth, type Role } from '../../hooks/useAuth';
import { PageLoader } from '../../components/common/States';

/**
 * Only signed-in users with an allowed role reach the dashboard.
 * (UI guard only — the real enforcement is Supabase RLS on every table.)
 */
export function ProtectedRoute({ roles = ['admin'] }: { roles?: Exclude<Role, null>[] }) {
  const { session, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader label="Checking your session" />;
  if (!session) return <Navigate to="/admin/login" replace state={{ from: location.pathname + location.search }} />;
  if (!profile?.role || !roles.includes(profile.role)) return <Navigate to="/admin/login" replace state={{ denied: true }} />;
  return <Outlet />;
}
