import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { Transport, type MicroserviceOptions } from '@nestjs/microservices';
import { AttendanceServiceModule } from './attendance-service.module.js';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AttendanceServiceModule,
    { transport: Transport.TCP, options: { host: '127.0.0.1', port: 4002 } },
  );
  await app.listen();
}
bootstrap();
