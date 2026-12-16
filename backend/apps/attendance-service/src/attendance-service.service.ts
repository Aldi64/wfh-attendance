import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { PrismaService } from './prisma.service.js';

function jakartaDate(d = new Date()) {
  const ymd = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
  }).format(d);
  return new Date(`${ymd}T00:00:00.000Z`);
}

@Injectable()
export class AttendanceServiceService {
  constructor(private readonly prisma: PrismaService) {}

  async clockIn(d: { employeeId: number; photoPath: string; notes?: string }) {
    const now = new Date();
    const workDate = jakartaDate(now);
    const existing = await this.prisma.attendance.findUnique({
      where: { employeeId_workDate: { employeeId: d.employeeId, workDate } },
    });
    if (existing)
      throw new RpcException({
        statusCode: 409,
        message: 'Already clocked in today',
      });
    return this.prisma.attendance.create({
      data: {
        employeeId: d.employeeId,
        workDate,
        clockInAt: now,
        photoPath: d.photoPath,
        notes: d.notes,
      },
    });
  }

  async today(employeeId: number) {
    const attendance = await this.prisma.attendance.findUnique({
      where: { employeeId_workDate: { employeeId, workDate: jakartaDate() } },
    });
    return { clockedIn: !!attendance, attendance };
  }

  findByEmployee(employeeId: number) {
    return this.prisma.attendance.findMany({
      where: { employeeId },
      orderBy: { workDate: 'desc' },
    });
  }

  findAll(f: { date?: string; employeeId?: number }) {
    return this.prisma.attendance.findMany({
      where: {
        ...(f.date ? { workDate: new Date(`${f.date}T00:00:00.000Z`) } : {}),
        ...(f.employeeId ? { employeeId: f.employeeId } : {}),
      },
      orderBy: [{ workDate: 'desc' }, { clockInAt: 'desc' }],
    });
  }
}
