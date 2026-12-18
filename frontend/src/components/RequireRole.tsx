import { Navigate, Outlet } from 'react-router';
import { homeFor, useAuth } from '../lib/auth-context';
import type { Role } from '../lib/types';

export function RequireRole({ role }: { role: Role }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-6 text-slate-500">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={homeFor(user.role)} replace />;
  return <Outlet />;
}
