import { Module } from '@nestjs/common';
import { AttendanceServiceController } from './attendance-service.controller.js';
import { AttendanceServiceService } from './attendance-service.service.js';
import { PrismaService } from './prisma.service.js';

@Module({
  controllers: [AttendanceServiceController],
  providers: [AttendanceServiceService, PrismaService],
})
export class AttendanceServiceModule {}
