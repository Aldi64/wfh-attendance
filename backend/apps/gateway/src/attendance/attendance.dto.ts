import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class ClockInDto {
  @ApiPropertyOptional({ example: 'Working from home' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  notes?: string;
}

export class AttendanceQueryDto {
  @ApiPropertyOptional({ example: '2026-12-16' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'date must be YYYY-MM-DD' })
  date?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  employeeId?: number;
}
