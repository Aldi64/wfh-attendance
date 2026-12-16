import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { callService } from '../rpc.js';
import { CreateEmployeeDto, UpdateEmployeeDto } from './employee.dto.js';

@ApiTags('employees')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('HRD_ADMIN')
@Controller('employees')
export class EmployeesController {
  constructor(
    @Inject('EMPLOYEE_SERVICE') private readonly employees: ClientProxy,
  ) {}

  @Get()
  findAll() {
    return callService(this.employees, 'employee.findAll', {});
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return callService(this.employees, 'employee.findOne', { id });
  }

  @Post()
  create(@Body() dto: CreateEmployeeDto) {
    return callService(this.employees, 'employee.create', dto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEmployeeDto,
  ) {
    return callService(this.employees, 'employee.update', { id, data: dto });
  }
}
