import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { EmployeeServiceService } from './employee-service.service.js';

@Controller()
export class EmployeeServiceController {
  constructor(private readonly service: EmployeeServiceService) {}

  @MessagePattern('employee.validate')
  validate(@Payload() d: { email: string; password: string }) {
    return this.service.validate(d.email, d.password);
  }

  @MessagePattern('employee.findAll')
  findAll() {
    return this.service.findAll();
  }

  @MessagePattern('employee.findOne')
  findOne(@Payload() d: { id: number }) {
    return this.service.findOne(d.id);
  }

  @MessagePattern('employee.create')
  create(@Payload() d: Parameters<EmployeeServiceService['create']>[0]) {
    return this.service.create(d);
  }

  @MessagePattern('employee.update')
  update(
    @Payload()
    d: {
      id: number;
      data: Parameters<EmployeeServiceService['update']>[1];
    },
  ) {
    return this.service.update(d.id, d.data);
  }
}
