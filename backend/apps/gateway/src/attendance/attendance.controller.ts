import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Inject,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { unlink } from 'node:fs/promises';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { callService } from '../rpc.js';
import { AttendanceQueryDto, ClockInDto } from './attendance.dto.js';
import { photoUpload } from './photo-upload.js';

type AuthReq = { user: { sub: number } };

@ApiTags('attendance')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('attendance')
export class AttendanceController {
  constructor(
    @Inject('ATTENDANCE_SERVICE') private readonly attendance: ClientProxy,
    @Inject('EMPLOYEE_SERVICE') private readonly employees: ClientProxy,
  ) {}

  @Post('clock-in')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['photo'],
      properties: {
        photo: { type: 'string', format: 'binary' },
        notes: { type: 'string' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('photo', photoUpload))
  async clockIn(
    @Req() req: AuthReq,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() dto: ClockInDto,
  ) {
    if (!file) throw new BadRequestException('Photo is required');
    try {
      return await callService(this.attendance, 'attendance.clockIn', {
        employeeId: req.user.sub,
        photoPath: `/uploads/attendance/${file.filename}`,
        notes: dto.notes,
      });
    } catch (e) {
      await unlink(file.path).catch(() => {});
      throw e;
    }
  }

  @Get('me/today')
  today(@Req() req: AuthReq) {
    return callService(this.attendance, 'attendance.today', {
      employeeId: req.user.sub,
    });
  }

  @Get('me')
  mine(@Req() req: AuthReq) {
    return callService(this.attendance, 'attendance.findByEmployee', {
      employeeId: req.user.sub,
    });
  }

  @Get()
  @Roles('HRD_ADMIN')
  async findAll(@Query() q: AttendanceQueryDto) {
    const [rows, employees] = await Promise.all([
      callService<any[]>(this.attendance, 'attendance.findAll', q),
      callService<any[]>(this.employees, 'employee.findAll', {}),
    ]);
    const byId = new Map(employees.map((e) => [e.id, e]));
    return rows.map((r) => {
      const e = byId.get(r.employeeId);
      return {
        ...r,
        employee: e
          ? {
              id: e.id,
              employeeCode: e.employeeCode,
              name: e.name,
              position: e.position,
            }
          : null,
      };
    });
  }
}
