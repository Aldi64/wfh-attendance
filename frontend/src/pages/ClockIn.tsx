import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { API_URL, api, errorMessage } from '../lib/api';
import { fmtTime } from '../lib/format';
import type { Attendance } from '../lib/types';
import { btnPrimary } from '../components/ui';

function useNow() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

export default function ClockIn() {
  const qc = useQueryClient();
  const now = useNow();
  const [file, setFile] = useState<File | null>(null);
  const [notes, setNotes] = useState('');

  const preview = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file],
  );
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const today = useQuery({
    queryKey: ['attendance', 'today'],
    queryFn: async () =>
      (
        await api.get<{ clockedIn: boolean; attendance: Attendance | null }>(
          '/attendance/me/today',
        )
      ).data,
  });

  const submit = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      fd.append('photo', file!);
      if (notes) fd.append('notes', notes);
      return (await api.post<Attendance>('/attendance/clock-in', fd)).data;
    },
    onSuccess: () => {
      setFile(null);
      setNotes('');
      qc.invalidateQueries({ queryKey: ['attendance'] });
    },
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (file) submit.mutate();
  }

  const done = today.data?.attendance;

  return (
    <div className="mx-auto max-w-md space-y-4">
      <div className="rounded-xl bg-white p-6 text-center shadow-sm">
        <p className="text-sm text-slate-500">
          {now.toLocaleDateString('en-GB', {
            timeZone: 'Asia/Jakarta',
            dateStyle: 'full',
          })}
        </p>
        <p className="text-4xl font-semibold tabular-nums">
          {fmtTime(now.toISOString())}
        </p>
      </div>

      {today.isLoading ? (
        <p className="text-slate-500">Loading…</p>
      ) : done ? (
        <div className="space-y-3 rounded-xl bg-green-50 p-6">
          <p className="font-medium text-green-800">
            You clocked in today at {fmtTime(done.clockInAt)}.
          </p>
          <img
            src={`${API_URL}${done.photoPath}`}
            alt="Clock-in proof"
            className="w-full rounded-lg"
          />
          {done.notes && (
            <p className="text-sm text-slate-700">Notes: {done.notes}</p>
          )}
        </div>
      ) : (
        <form
          onSubmit={onSubmit}
          className="space-y-4 rounded-xl bg-white p-6 shadow-sm"
        >
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Photo proof (working from home)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="user"
              required
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block w-full text-sm"
            />
            {preview && (
              <img
                src={preview}
                alt="Preview"
                className="mt-3 max-h-64 rounded-lg"
              />
            )}
          </div>
          <div>
            <label
              htmlFor="notes"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Notes (optional)
            </label>
            <textarea
              id="notes"
              value={notes}
              maxLength={255}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              rows={2}
            />
          </div>
          {submit.isError && (
            <p className="text-sm text-red-600">{errorMessage(submit.error)}</p>
          )}
          <button
            type="submit"
            disabled={!file || submit.isPending}
            className={`${btnPrimary} w-full`}
          >
            {submit.isPending ? 'Submitting…' : 'Clock in'}
          </button>
          <p className="text-xs text-slate-500">
            The date and time are recorded by the server when you submit.
          </p>
        </form>
      )}
    </div>
  );
}
