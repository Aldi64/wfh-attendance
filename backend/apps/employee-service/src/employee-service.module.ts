import { Module } from '@nestjs/common';
import { EmployeeServiceController } from './employee-service.controller.js';
import { EmployeeServiceService } from './employee-service.service.js';
import { PrismaService } from './prisma.service.js';

@Module({
  controllers: [EmployeeServiceController],
  providers: [EmployeeServiceService, PrismaService],
})
export class EmployeeServiceModule {}
