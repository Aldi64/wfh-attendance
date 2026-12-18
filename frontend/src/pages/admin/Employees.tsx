import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FormField } from '../../components/FormField';
import { Modal } from '../../components/Modal';
import { btnPrimary, btnSecondary } from '../../components/ui';
import { api, errorMessage } from '../../lib/api';
import { useAuth } from '../../lib/auth-context';
import type { Employee, Role } from '../../lib/types';

function EmployeeForm({
  employee,
  onDone,
}: {
  employee?: Employee;
  onDone: () => void;
}) {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    employeeCode: employee?.employeeCode ?? '',
    name: employee?.name ?? '',
    email: employee?.email ?? '',
    password: '',
    position: employee?.position ?? '',
    role: (employee?.role ?? 'EMPLOYEE') as Role,
  });
  const set =
    (k: keyof typeof form) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = useMutation({
    mutationFn: async () => {
      const payload: Record<string, unknown> = {
        name: form.name,
        email: form.email,
        role: form.role,
        position: form.position || undefined,
      };
      if (form.password) payload.password = form.password;
      if (employee) return api.patch(`/employees/${employee.id}`, payload);
      return api.post('/employees', {
        ...payload,
        employeeCode: form.employeeCode,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employees'] });
      onDone();
    },
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    save.mutate();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <FormField
        label="Employee code"
        name="employeeCode"
        required
        maxLength={20}
        disabled={!!employee}
        value={form.employeeCode}
        onChange={set('employeeCode')}
      />
      <FormField
        label="Name"
        name="name"
        required
        maxLength={100}
        value={form.name}
        onChange={set('name')}
      />
      <FormField
        label="Email"
        name="email"
        type="email"
        required
        value={form.email}
        onChange={set('email')}
      />
      <FormField
        label={employee ? 'New password (leave empty to keep)' : 'Password'}
        name="password"
        type="password"
        required={!employee}
        minLength={8}
        value={form.password}
        onChange={set('password')}
      />
      <FormField
        label="Position"
        name="position"
        maxLength={100}
        value={form.position}
        onChange={set('position')}
      />
      <div className="space-y-1">
        <label
          htmlFor="role"
          className="block text-sm font-medium text-slate-700"
        >
          Role
        </label>
        <select
          id="role"
          value={form.role}
          onChange={set('role')}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="EMPLOYEE">Employee</option>
          <option value="HRD_ADMIN">HRD Admin</option>
        </select>
      </div>
      {save.isError && (
        <p className="text-sm text-red-600">{errorMessage(save.error)}</p>
      )}
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className={btnSecondary} onClick={onDone}>
          Cancel
        </button>
        <button type="submit" className={btnPrimary} disabled={save.isPending}>
          {save.isPending ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  );
}

export default function Employees() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Employee | 'new' | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ['employees'],
    queryFn: async () => (await api.get<Employee[]>('/employees')).data,
  });

  const toggle = useMutation({
    mutationFn: (e: Employee) =>
      api.patch(`/employees/${e.id}`, { isActive: !e.isActive }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['employees'] }),
  });

  if (isLoading) return <p className="text-slate-500">Loading…</p>;
  if (error) return <p className="text-red-600">{errorMessage(error)}</p>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Employees</h1>
        <button className={btnPrimary} onClick={() => setEditing('new')}>
          Add employee
        </button>
      </div>

      {toggle.isError && (
        <p className="text-sm text-red-600">{errorMessage(toggle.error)}</p>
      )}

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Position</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {data?.map((e) => (
              <tr key={e.id} className="border-b last:border-0">
                <td className="px-4 py-3">{e.employeeCode}</td>
                <td className="px-4 py-3">{e.name}</td>
                <td className="px-4 py-3">{e.email}</td>
                <td className="px-4 py-3">
                  {e.role === 'HRD_ADMIN' ? 'HRD Admin' : 'Employee'}
                </td>
                <td className="px-4 py-3">{e.position ?? '-'}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${e.isActive ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-600'}`}
                  >
                    {e.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="flex gap-2 px-4 py-3">
                  <button
                    className={btnSecondary}
                    onClick={() => setEditing(e)}
                  >
                    Edit
                  </button>
                  <button
                    className={btnSecondary}
                    disabled={e.id === user?.id || toggle.isPending}
                    onClick={() => {
                      if (
                        window.confirm(
                          `${e.isActive ? 'Deactivate' : 'Activate'} ${e.name}?`,
                        )
                      )
                        toggle.mutate(e);
                    }}
                  >
                    {e.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <Modal
          title={editing === 'new' ? 'Add employee' : 'Edit employee'}
          onClose={() => setEditing(null)}
        >
          <EmployeeForm
            employee={editing === 'new' ? undefined : editing}
            onDone={() => setEditing(null)}
          />
        </Modal>
      )}
    </div>
  );
}
