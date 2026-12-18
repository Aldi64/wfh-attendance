import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { btnSecondary } from '../../components/ui';
import { API_URL, api, errorMessage } from '../../lib/api';
import { fmtDate, fmtTime } from '../../lib/format';
import type { Attendance } from '../../lib/types';

export default function AttendanceMonitor() {
  const [date, setDate] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['attendance', 'all', date],
    queryFn: async () =>
      (
        await api.get<Attendance[]>('/attendance', {
          params: { date: date || undefined },
        })
      ).data,
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <h1 className="mr-auto text-xl font-semibold">Attendance</h1>
        <div>
          <label htmlFor="date" className="block text-sm text-slate-600">
            Filter by date
          </label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        {date && (
          <button className={btnSecondary} onClick={() => setDate('')}>
            Clear
          </button>
        )}
      </div>

      {isLoading && <p className="text-slate-500">Loading…</p>}
      {error && <p className="text-red-600">{errorMessage(error)}</p>}

      {data && (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Notes</th>
                <th className="px-4 py-3">Photo</th>
              </tr>
            </thead>
            <tbody>
              {data.map((a) => (
                <tr key={a.id} className="border-b last:border-0">
                  <td className="px-4 py-3">{fmtDate(a.workDate)}</td>
                  <td className="px-4 py-3">{fmtTime(a.clockInAt)}</td>
                  <td className="px-4 py-3">
                    {a.employee
                      ? `${a.employee.name} (${a.employee.employeeCode})`
                      : `#${a.employeeId}`}
                  </td>
                  <td className="px-4 py-3">{a.notes ?? '-'}</td>
                  <td className="px-4 py-3">
                    <a
                      href={`${API_URL}${a.photoPath}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <img
                        src={`${API_URL}${a.photoPath}`}
                        alt="Proof"
                        className="h-12 w-12 rounded object-cover"
                      />
                    </a>
                  </td>
                </tr>
              ))}
              {data.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-6 text-center text-slate-500"
                  >
                    No records.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
