import { useQuery } from '@tanstack/react-query';
import { API_URL, api, errorMessage } from '../lib/api';
import { fmtDate, fmtTime } from '../lib/format';
import type { Attendance } from '../lib/types';

export default function History() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['attendance', 'mine'],
    queryFn: async () => (await api.get<Attendance[]>('/attendance/me')).data,
  });

  if (isLoading) return <p className="text-slate-500">Loading…</p>;
  if (error) return <p className="text-red-600">{errorMessage(error)}</p>;

  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Clock-in time</th>
            <th className="px-4 py-3">Notes</th>
            <th className="px-4 py-3">Photo</th>
          </tr>
        </thead>
        <tbody>
          {data?.map((a) => (
            <tr key={a.id} className="border-b last:border-0">
              <td className="px-4 py-3">{fmtDate(a.workDate)}</td>
              <td className="px-4 py-3">{fmtTime(a.clockInAt)}</td>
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
          {data?.length === 0 && (
            <tr>
              <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                No attendance yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
