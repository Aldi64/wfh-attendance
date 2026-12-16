import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AttendanceController } from './attendance/attendance.controller.js';
import { AuthController } from './auth/auth.controller.js';
import { EmployeesController } from './employees/employees.controller.js';
import { ServiceClientsModule } from './service-clients.module.js';

@Module({
  imports: [
    ServiceClientsModule,
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '8h' },
    }),
  ],
  controllers: [AuthController, EmployeesController, AttendanceController],
})
export class GatewayModule {}
