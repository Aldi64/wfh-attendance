import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../src/generated/prisma/client.js';

const url = new URL(process.env.EMPLOYEE_DATABASE_URL!);
const adapter = new PrismaMariaDb({
  host: url.hostname,
  port: Number(url.port || 3306),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.slice(1),
  connectionLimit: 5,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.employee.upsert({
    where: { email: 'hrd@company.test' },
    update: {},
    create: {
      employeeCode: 'HRD001',
      name: 'HRD Admin',
      email: 'hrd@company.test',
      passwordHash: await bcrypt.hash('Admin123!', 10),
      role: 'HRD_ADMIN',
      position: 'HRD',
    },
  });
}

main().finally(() => prisma.$disconnect());
