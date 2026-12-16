import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx apps/employee-service/prisma/seed.ts',
  },
  datasource: {
    url: env('EMPLOYEE_DATABASE_URL'),
  },
});
