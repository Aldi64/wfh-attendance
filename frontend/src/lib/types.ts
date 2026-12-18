export type Role = 'EMPLOYEE' | 'HRD_ADMIN';

export interface Employee {
  id: number;
  employeeCode: string;
  name: string;
  email: string;
  role: Role;
  position: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Attendance {
  id: number;
  employeeId: number;
  workDate: string;
  clockInAt: string;
  photoPath: string;
  notes: string | null;
  employee?: {
    id: number;
    employeeCode: string;
    name: string;
    position: string | null;
  } | null;
}
