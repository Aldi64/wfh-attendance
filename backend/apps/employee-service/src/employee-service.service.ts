import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import bcrypt from 'bcrypt';
import { PrismaService } from './prisma.service.js';

const publicSelect = {
  id: true,
  employeeCode: true,
  name: true,
  email: true,
  role: true,
  position: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class EmployeeServiceService {
  constructor(private readonly prisma: PrismaService) {}

  async validate(email: string, password: string) {
    const e = await this.prisma.employee.findUnique({ where: { email } });
    if (
      !e ||
      !e.isActive ||
      !(await bcrypt.compare(password, e.passwordHash))
    ) {
      throw new RpcException({
        statusCode: 401,
        message: 'Invalid email or password',
      });
    }
    const { passwordHash, ...user } = e;
    return user;
  }

  findAll() {
    return this.prisma.employee.findMany({
      select: publicSelect,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const e = await this.prisma.employee.findUnique({
      where: { id },
      select: publicSelect,
    });
    if (!e)
      throw new RpcException({
        statusCode: 404,
        message: 'Employee not found',
      });
    return e;
  }

  async create(d: {
    employeeCode: string;
    name: string;
    email: string;
    password: string;
    role?: 'EMPLOYEE' | 'HRD_ADMIN';
    position?: string;
  }) {
    const exists = await this.prisma.employee.findFirst({
      where: { OR: [{ email: d.email }, { employeeCode: d.employeeCode }] },
    });
    if (exists)
      throw new RpcException({
        statusCode: 409,
        message: 'Email or employee code already used',
      });
    return this.prisma.employee.create({
      data: {
        employeeCode: d.employeeCode,
        name: d.name,
        email: d.email,
        passwordHash: await bcrypt.hash(d.password, 10),
        role: d.role ?? 'EMPLOYEE',
        position: d.position,
      },
      select: publicSelect,
    });
  }

  async update(
    id: number,
    d: {
      name?: string;
      email?: string;
      password?: string;
      role?: 'EMPLOYEE' | 'HRD_ADMIN';
      position?: string;
      isActive?: boolean;
    },
  ) {
    await this.findOne(id);
    const { password, ...rest } = d;
    return this.prisma.employee.update({
      where: { id },
      data: {
        ...rest,
        ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
      },
      select: publicSelect,
    });
  }
}
