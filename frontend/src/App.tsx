import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { RequireRole } from './components/RequireRole';
import AttendanceMonitor from './pages/admin/AttendanceMonitor';
import Employees from './pages/admin/Employees';
import ClockIn from './pages/ClockIn';
import History from './pages/History';
import Login from './pages/Login';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<RequireRole role="EMPLOYEE" />}>
          <Route element={<Layout />}>
            <Route path="/clock-in" element={<ClockIn />} />
            <Route path="/history" element={<History />} />
          </Route>
        </Route>

        <Route element={<RequireRole role="HRD_ADMIN" />}>
          <Route element={<Layout />}>
            <Route path="/admin/employees" element={<Employees />} />
            <Route path="/admin/attendance" element={<AttendanceMonitor />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
