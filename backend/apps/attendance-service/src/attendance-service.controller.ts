import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AttendanceServiceService } from './attendance-service.service.js';

@Controller()
export class AttendanceServiceController {
  constructor(private readonly service: AttendanceServiceService) {}

  @MessagePattern('attendance.clockIn')
  clockIn(
    @Payload() d: { employeeId: number; photoPath: string; notes?: string },
  ) {
    return this.service.clockIn(d);
  }

  @MessagePattern('attendance.today')
  today(@Payload() d: { employeeId: number }) {
    return this.service.today(d.employeeId);
  }

  @MessagePattern('attendance.findByEmployee')
  findByEmployee(@Payload() d: { employeeId: number }) {
    return this.service.findByEmployee(d.employeeId);
  }

  @MessagePattern('attendance.findAll')
  findAll(@Payload() d: { date?: string; employeeId?: number }) {
    return this.service.findAll(d);
  }
}
