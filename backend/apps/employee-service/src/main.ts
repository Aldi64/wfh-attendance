import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { Transport, type MicroserviceOptions } from '@nestjs/microservices';
import { EmployeeServiceModule } from './employee-service.module.js';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    EmployeeServiceModule,
    { transport: Transport.TCP, options: { host: '127.0.0.1', port: 4001 } },
  );
  await app.listen();
}
bootstrap();
