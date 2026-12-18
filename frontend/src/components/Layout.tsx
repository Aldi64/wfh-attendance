import { NavLink, Outlet, useNavigate } from 'react-router';
import { useAuth } from '../lib/auth-context';
import { btnSecondary } from './ui';

const link = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'}`;

export function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const isAdmin = user?.role === 'HRD_ADMIN';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 py-3">
          <span className="mr-4 font-semibold">WFH Attendance</span>
          <nav className="flex flex-wrap gap-1">
            {isAdmin ? (
              <>
                <NavLink to="/admin/employees" className={link}>
                  Employees
                </NavLink>
                <NavLink to="/admin/attendance" className={link}>
                  Attendance
                </NavLink>
              </>
            ) : (
              <>
                <NavLink to="/clock-in" className={link}>
                  Clock in
                </NavLink>
                <NavLink to="/history" className={link}>
                  My history
                </NavLink>
              </>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-sm text-slate-600">{user?.name}</span>
            <button
              className={btnSecondary}
              onClick={() => {
                logout();
                nav('/login');
              }}
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
